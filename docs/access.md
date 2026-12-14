# Access: the site and its dashboards

This file lists every address used to edit and check the site. The live site, https://www.hannahgibbin.com, is built from the `master` branch. The `sanity` branch builds a preview copy for trying changes before they go live.

**Never commit real passwords to this file.** The repository is on GitHub, and anything committed stays in its history even after it's deleted. Keep real credentials in a password manager, and fill in the placeholders only in a copy that's never committed. The fields marked `<…>` are placeholders.

For what each piece of content does, see [content-guide.md](content-guide.md). For setup steps, see [sanity.md](sanity.md).

## Edit the content: Sanity Studio

| | |
|---|---|
| Address | https://hannahgibbin.sanity.studio |
| Signs in through | Sanity account (email, Google or GitHub) |
| Hannah's login | `<Hannah's Sanity sign-in email>` |
| Hannah's password | `<stored in password manager: entry name>` |
| Will's login | `<Will's Sanity sign-in email>` |
| Will's password | `<stored in password manager: entry name>` |

The Studio redirects to Sanity's sign-in page, then opens the editor. An editor has to be invited to the project before they can sign in (see Sanity management below).

To run the Studio on your own computer instead, from `site/studio/`:

```bash
npm run dev
```

It opens at http://localhost:3333 and edits the same live content.

## View the site: Vercel

| | |
|---|---|
| Live site | https://www.hannahgibbin.com (built from `master`) |
| Preview | https://hvg-git-sanity-mrwilljackson-com.vercel.app (built from `sanity`) |
| Access | Both public, with no sign-in. Vercel Authentication is turned off for previews. |

`hannahgibbin.com`, `http://` and the Vercel project address all redirect to `https://www.hannahgibbin.com`.

A change published in the Studio shows on the live site within a few minutes: the Sanity webhook calls the `master` branch's deploy hook, and Vercel rebuilds the site. The preview only rebuilds when code is pushed to `sanity`. If a change doesn't appear, see Monitoring and troubleshooting below.

### Releasing code changes

Code changes are tried on `sanity` first, then pushed to `master` to go live. A push to `master` redeploys the live site straight away. Keep the two branches identical after each release.

If a release looks wrong, open Vercel → Deployments, find the previous production deployment and use **Instant Rollback**. The live site goes back to it at once, without a new build.

## Dashboards

### Sanity management

| | |
|---|---|
| Address | https://www.sanity.io/manage |
| Project | `<project name>` (project ID `<project ID>`) |
| Dataset | `production` |
| Login | `<Sanity account email>` |
| Password | `<stored in password manager: entry name>` |

Use it for:

- **Members.** Invite editors, with the Editor role for Hannah.
- **API → CORS origins.** Add the Studio address and `http://localhost:3333`, each with credentials allowed.
- **API → Webhooks.** The webhook that triggers a Vercel rebuild on publish. It points at the `master` branch's deploy hook, so publishing updates the live site.
- **API → Tokens.** Revoke the migration's write token, which is no longer needed.

### Vercel

| | |
|---|---|
| Address | https://vercel.com/mrwilljackson-com/hvg |
| Login | `<Vercel account email>` |
| Password / sign-in method | `<stored in password manager: entry name>` |

Use it for:

- **Deployments.** Build status, logs, the Redeploy button and Instant Rollback.
- **Settings → Git.** The Production Branch, which is `master`.
- **Settings → Git → Deploy Hooks.** The `master` hook URL that the Sanity webhook calls. The hook URL is a secret: keep it only in the two dashboards, never in this file.
- **Settings → Environment Variables.** `PUBLIC_SANITY_PROJECT_ID` and `PUBLIC_SANITY_DATASET`, ticked for Production and Preview. `PUBLIC_BOOKING_MOCK` must never be set for Production: it replaces the booking calendar with a fake one.
- **Settings → Domains.** `hannahgibbin.com` and `www.hannahgibbin.com`.
- **Settings → Deployment Protection.** Public access to previews.

### GitHub

| | |
|---|---|
| Repository | https://github.com/mrwilljackson/hvg |
| Live branch | https://github.com/mrwilljackson/hvg/tree/master |
| Preview branch | https://github.com/mrwilljackson/hvg/tree/sanity |
| Login | `<GitHub username>` |
| Password / sign-in method | `<stored in password manager: entry name>` |

Vercel's Hobby plan only deploys commits authored by the project owner. Commit to this repository as the owner.

## Monitoring and troubleshooting

The site is static. Sanity stores the content and Vercel builds the pages from it, so most problems show up in Vercel rather than in Sanity. No single dashboard covers everything.

### Where to look

| Place | What it shows | Where |
|---|---|---|
| Document history | Every revision of a document: who changed it, when, and what changed. You can restore an earlier version. The free plan keeps only a short window. | Studio → open the document → history (clock) icon |
| Webhook attempts log | Each delivery of the rebuild webhook, with its time and response status. A failed or missing delivery means Vercel was never asked to rebuild. | sanity.io/manage → project → API → Webhooks → open the webhook |
| Usage | API requests, bandwidth, document count and asset storage against the plan's limits | sanity.io/manage → project → Usage |
| Build logs | Why a build failed. When content breaks a rule the site depends on, the log names the document and the field. | Vercel → Deployments → open a deployment |
| Failed-deploy notifications | An email when a deployment fails | Vercel → account settings → Notifications |

A failed build leaves the site on its last good build, so a failure stays quiet unless someone looks. Turn on Vercel's failed-deploy emails. That's the one alert most worth having.

Sanity's audit logs and request logs are paid-plan features, mostly Enterprise, and this project doesn't have them. Vercel's runtime logs exist, but a static site does almost nothing at runtime, so they stay mostly empty.

### When something goes wrong

1. **A published edit isn't on the site.** Check the webhook attempts log first. If the delivery succeeded, check the latest build in Vercel, and that it was a Production build of `master`. If there was no delivery, start a redeploy by hand in Vercel.
2. **A release broke the live site.** Use Instant Rollback in Vercel → Deployments, then fix the code on `sanity`.
3. **The build failed.** Read the Vercel build log, which names the document and the field. Fix the content in the Studio and publish again. A common cause is a page that still points at a deleted FAQ or testimonial.
4. **Content looks wrong.** Open the document's history in the Studio to see what changed and when, and restore the earlier version if needed.

## Local environment files

The site and Studio read their Sanity settings from two git-ignored files. Never commit either one.

| File | Holds |
|---|---|
| `site/.env` | `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` |
| `site/studio/.env` | `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET` |

`site/.env.example` shows the format.
