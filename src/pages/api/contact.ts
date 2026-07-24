import type { APIRoute } from 'astro';
import { Resend } from 'resend';

// Needs to run on the server (not prerendered) so it can read the API key
// and call Resend at request time.
export const prerender = false;

const INTEREST_LABELS: Record<string, string> = {
  coaching: '1:1 Executive Coaching',
  facilitation: 'Team Facilitation',
  consulting: 'Consulting',
  'not-sure': "Not sure yet — let's talk",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Escape user-supplied text before interpolating into the email HTML. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const apiKey = import.meta.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error('RESEND_API_KEY is not configured');
      return json(
        { error: 'Email service not configured. Please contact the administrator.' },
        500,
      );
    }

    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const interest = typeof body.interest === 'string' ? body.interest : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const company = typeof body.company === 'string' ? body.company.trim() : '';

    // Honeypot: real users never see or fill `company`. Silently accept
    // (so the bot thinks it succeeded) without sending anything.
    if (company) {
      return json({ success: true }, 200);
    }

    // Validation
    if (!name || !email || !message) {
      return json({ error: 'Please fill in your name, email and message.' }, 400);
    }
    if (!EMAIL_RE.test(email)) {
      return json({ error: 'Please enter a valid email address.' }, 400);
    }

    const interestLabel = INTEREST_LABELS[interest] ?? 'General enquiry';
    const submittedAt = new Date().toLocaleString('en-GB', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'Europe/London',
    });

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: Georgia, 'Times New Roman', serif;
              line-height: 1.6;
              color: #2a2622;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background: #fef9f4;
            }
            .header {
              background: linear-gradient(135deg, #f75125 0%, #f7a072 100%);
              padding: 28px 30px;
              border-radius: 12px 12px 0 0;
            }
            .header h1 {
              margin: 0;
              color: #fff;
              font-size: 22px;
            }
            .content {
              background: #fff;
              padding: 28px 30px;
              border: 1px solid #f0e3d6;
              border-top: none;
              border-radius: 0 0 12px 12px;
            }
            .field {
              margin-bottom: 18px;
              padding-bottom: 14px;
              border-bottom: 1px solid #f2ece5;
            }
            .field:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
            .label {
              font-weight: bold;
              color: #f75125;
              font-size: 12px;
              letter-spacing: 0.08em;
              text-transform: uppercase;
              margin-bottom: 4px;
            }
            .value { color: #2a2622; white-space: pre-wrap; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>New enquiry via hannahgibbin.com</h1>
          </div>
          <div class="content">
            <div class="field">
              <div class="label">Name</div>
              <div class="value">${escapeHtml(name)}</div>
            </div>
            <div class="field">
              <div class="label">Email</div>
              <div class="value">${escapeHtml(email)}</div>
            </div>
            <div class="field">
              <div class="label">Interested in</div>
              <div class="value">${escapeHtml(interestLabel)}</div>
            </div>
            <div class="field">
              <div class="label">Message</div>
              <div class="value">${escapeHtml(message)}</div>
            </div>
            <div class="field">
              <div class="label">Submitted</div>
              <div class="value">${escapeHtml(submittedAt)}</div>
            </div>
          </div>
        </body>
      </html>
    `;

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: 'Hannah Gibbin <enquiries@hannahgibbin.com>',
      to: ['hannah@hannahgibbin.com'],
      replyTo: email,
      subject: `New enquiry from ${name} — ${interestLabel}`,
      html: emailHtml,
    });

    if (error) {
      console.error('Resend error:', error);
      return json({ error: 'Failed to send' }, 500);
    }

    return json({ success: true, data }, 200);
  } catch (err) {
    console.error('Error processing contact submission:', err);
    return json({ error: 'Internal server error' }, 500);
  }
};
