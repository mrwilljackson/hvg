import type { APIRoute } from 'astro';
import { Resend } from 'resend';

// Ensure this route is not prerendered (needs to run on server)
export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    // Check if API key is configured
    const apiKey = import.meta.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error('RESEND_API_KEY is not configured');
      return new Response(JSON.stringify({
        error: 'Email service not configured. Please contact the administrator.'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Initialize Resend with API key
    const resend = new Resend(apiKey);

    // Parse the form data from the request
    const body = await request.json();
    const { name, email, attendance, guestCount, dietary, message } = body;

    console.log('Processing RSVP submission:', { name, email, attendance });

    // Determine if this is a VIP guest based on attendance value
    const isVIP = attendance?.startsWith('vip-');
    
    // Format attendance text
    let attendanceText = '';
    if (attendance === 'yes') {
      attendanceText = 'Yes, I\'ll be there!';
    } else if (attendance === 'no') {
      attendanceText = 'Unfortunately, I can\'t make it';
    } else if (attendance === 'vip-yes-wedding') {
      attendanceText = 'Yes, I\'ll attend the wedding only';
    } else if (attendance === 'vip-yes-party') {
      attendanceText = 'Yes, I\'ll attend the garden party only';
    } else if (attendance === 'vip-yes-both') {
      attendanceText = 'Yes, I\'ll attend both the wedding and the garden party!';
    } else if (attendance === 'vip-no') {
      attendanceText = 'Unfortunately, I can\'t make it';
    }

    // Build the email HTML content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: 'Times New Roman', Times, serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #d4af37 0%, #f4e4c1 100%);
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .header h1 {
              margin: 0;
              color: #fff;
              font-size: 28px;
            }
            .content {
              background: #fff;
              padding: 30px;
              border: 2px solid #d4af37;
              border-top: none;
              border-radius: 0 0 10px 10px;
            }
            .field {
              margin-bottom: 20px;
              padding-bottom: 15px;
              border-bottom: 1px solid #eee;
            }
            .field:last-child {
              border-bottom: none;
            }
            .label {
              font-weight: bold;
              color: #d4af37;
              margin-bottom: 5px;
            }
            .value {
              color: #333;
            }
            .badge {
              display: inline-block;
              background: #d4af37;
              color: #fff;
              padding: 5px 15px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: bold;
              margin-bottom: 10px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🎉 Wedding RSVP Received</h1>
          </div>
          <div class="content">
            ${isVIP ? '<span class="badge">VIP GUEST</span>' : ''}
            
            <div class="field">
              <div class="label">Guest Name:</div>
              <div class="value">${name}</div>
            </div>
            
            <div class="field">
              <div class="label">Email Address:</div>
              <div class="value">${email}</div>
            </div>
            
            <div class="field">
              <div class="label">Attendance:</div>
              <div class="value">${attendanceText}</div>
            </div>
            
            ${guestCount ? `
            <div class="field">
              <div class="label">Number of Guests:</div>
              <div class="value">${guestCount}</div>
            </div>
            ` : ''}
            
            ${dietary ? `
            <div class="field">
              <div class="label">Dietary Requirements:</div>
              <div class="value">${dietary}</div>
            </div>
            ` : ''}
            
            ${message ? `
            <div class="field">
              <div class="label">Message / Questions:</div>
              <div class="value">${message}</div>
            </div>
            ` : ''}
            
            <div class="field">
              <div class="label">Submitted:</div>
              <div class="value">${new Date().toLocaleString('en-GB', { 
                dateStyle: 'full', 
                timeStyle: 'short' 
              })}</div>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send email using Resend
    // NOTE: With Resend's free tier, you can only send to the email you signed up with
    // To send to other emails, verify a domain at resend.com/domains
    const { data, error } = await resend.emails.send({
      from: 'Wedding RSVP <onboarding@resend.dev>',
      to: ['hannahgibbin@gmail.com'], // Resend account email - required for free tier
      subject: `Wedding RSVP from ${name}${isVIP ? ' (VIP Guest)' : ''}`,
      html: emailHtml,
    });

    if (error) {
      console.error('Resend error:', error);
      return new Response(JSON.stringify({ error: 'Failed to send email' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error processing RSVP:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

