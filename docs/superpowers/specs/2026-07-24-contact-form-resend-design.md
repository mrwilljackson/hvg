# Contact form → Resend email — Design

**Date:** 2026-07-24
**Status:** Approved (design)
**Component:** `web/` (Astro holding page)

## Goal

Wire the existing contact/enquiry form on the Hannah Gibbin holding page to send
email via Resend, so submissions arrive in Hannah's inbox. Replicates the proven
pattern from the `hvg/wedding` branch (`src/pages/api/send-rsvp.ts`).

## Requirements

- Submitting the form sends a formatted email to Hannah.
- No secrets in the client bundle or in git; the Resend API key lives only in
  environment variables.
- Enquirer never sees the recipient address; Hannah can reply directly to the
  enquirer.
- Graceful success/error UX with no full-page reload.
- Basic bot mitigation without a captcha.

## Sending configuration

- **Resend account:** the existing account (same API key as the wedding site).
- **Verified domain:** `hannahgibbin.com`.
- **from:** `Hannah Gibbin <enquiries@hannahgibbin.com>`
- **to:** `hannah@hannahgibbin.com`
- **reply_to:** the enquirer's submitted email address.
- **Env var:** `RESEND_API_KEY`.

## Architecture

- Keep Astro's default **`static`** output (holding page stays prerendered).
- Add the **`@astrojs/vercel`** adapter so on-demand (server) routes can run on
  Vercel.
- Only the API route opts into server rendering via `export const prerender = false`.
- New dependencies: `@astrojs/vercel`, `resend`.

### astro.config.mjs

```js
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  adapter: vercel(),
});
```

(Output stays default `static`; the adapter enables the single server endpoint.)

## API endpoint — `src/pages/api/contact.ts`

An Astro `APIRoute` handling `POST`, modelled on `send-rsvp.ts`.

- `export const prerender = false;`
- Read `import.meta.env.RESEND_API_KEY`; if missing → `500` with a clear message.
- Parse JSON body: `{ name, email, interest, message, company }`.
  - `company` is the honeypot (see Spam).
- **Validation** (→ `400` on failure):
  - `name`, `email`, `message` are non-empty after trim.
  - `email` matches a basic email regex.
- **Honeypot:** if `company` is non-empty, return `200 { success: true }` WITHOUT
  sending (silently drop the bot).
- Map `interest` value → readable label:
  - `coaching` → "1:1 Executive Coaching"
  - `facilitation` → "Team Facilitation"
  - `consulting` → "Consulting"
  - `not-sure` → "Not sure yet — let's talk"
- Send via Resend:
  ```js
  const { data, error } = await resend.emails.send({
    from: 'Hannah Gibbin <enquiries@hannahgibbin.com>',
    to: ['hannah@hannahgibbin.com'],
    replyTo: email,
    subject: `New enquiry from ${name} — ${interestLabel}`,
    html: emailHtml,
  });
  ```
- On Resend `error` → `500 { error: 'Failed to send' }` (logged server-side).
- On success → `200 { success: true }`.
- Wrap in try/catch → `500 { error: 'Internal server error' }`.

### Email HTML

Self-contained HTML (inline styles) in the site's warm palette
(`#fef9f4` background, `#f75125` accent, Georgia/serif headings as email-safe
fallback for Fraunces). Fields shown: Name, Email, Interest, Message, and a
submitted timestamp (`en-GB`, `Europe/London`). Message text is escaped to avoid
HTML injection.

## Form wiring & UX — `src/pages/index.astro`

Current form is plain HTML with `method="post"` and no action. Changes:

- Add the honeypot field: a visually hidden `company` input
  (`aria-hidden`, off-screen, `tabindex="-1"`, `autocomplete="off"`).
- Add a small inline `<script>` that:
  1. Intercepts `submit`, prevents default.
  2. Serialises fields to JSON, POSTs to `/api/contact`.
  3. Sets the submit button to a "Sending…" disabled state.
  4. On success: replace the form with an inline confirmation —
     "Thanks — I'll reply within two working days."
  5. On error: show an inline error message with a `mailto:hannah@hannahgibbin.com`
     fallback, and re-enable the button.
- No new client dependencies.

## Error handling summary

| Case | Status | User sees |
|------|--------|-----------|
| Missing/invalid fields | 400 | Inline validation error |
| Honeypot filled (bot) | 200 | Success (email not sent) |
| API key missing | 500 | Inline error + mailto fallback |
| Resend failure | 500 | Inline error + mailto fallback |
| Network error (client) | — | Inline error + mailto fallback |

## Secrets & environment

- `RESEND_API_KEY` set in:
  - Local `.env` (already gitignored) for `astro dev`.
  - Vercel project → Environment Variables for production.
- The key is pasted by the user into those locations, never into source or chat.

## Testing

- **Local, no key:** POST to `/api/contact` → expect `500` "not configured".
- **Local, validation:** POST missing fields → `400`; honeypot filled → `200`
  with no send.
- **Local, live (key in `.env`):** one real submission → confirm the email
  arrives at `hannah@hannahgibbin.com` and reply-to is the enquirer.
- **Post-deploy:** submit the live form once to confirm end-to-end on Vercel.

## Out of scope (YAGNI)

- Auto-reply/confirmation email to the enquirer.
- Storing submissions in a database.
- Rate limiting beyond the honeypot.
- Captcha.

## Assumptions

- `hannahgibbin.com` is verified in Resend and `enquiries@` is a valid sender.
- The coaching site's Vercel project (currently the `hvg` /
  `holding-page-consulting` deployment) is where `RESEND_API_KEY` will be set.
