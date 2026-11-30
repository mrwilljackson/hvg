# Access: development site and dashboards

This file lists every address used to edit and check the development version of the site, which is built from the `sanity` branch.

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

## View the development site: Vercel

| | |
|---|---|
| Latest `sanity` build | https://hvg-git-sanity-mrwilljackson-com.vercel.app |
| Custom development address | `<e.g. https://dev.hannahgibbin.com, if added>` |
| Access | Public, with no sign-in. Vercel Authentication is turned off for previews. |

The branch address always shows the most recent successful build of `sanity`. A change published in the Studio shows here once Vercel has rebuilt the site. That needs the Sanity webhook to point at the `sanity` branch's deploy hook. Without it, start a redeploy by hand in Vercel.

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
- **API → Webhooks.** The webhook that triggers a Vercel rebuild on publish.
- **API → Tokens.** Revoke the migration's write token, which is no longer needed.

### Vercel

| | |
|---|---|
| Address | https://vercel.com/mrwilljackson-com/hvg |
| Login | `<Vercel account email>` |
| Password / sign-in method | `<stored in password manager: entry name>` |

Use it for:

- **Deployments.** Build status, logs, and the Redeploy button.
- **Settings → Git → Deploy Hooks.** The hook URL that the Sanity webhook calls. The hook URL is a secret: keep it only in the two dashboards, never in this file.
- **Settings → Environment Variables.** `PUBLIC_SANITY_PROJECT_ID` and `PUBLIC_SANITY_DATASET`.
- **Settings → Domains.** A custom development address.
- **Settings → Deployment Protection.** Public access to previews.

### GitHub

| | |
|---|---|
| Repository | https://github.com/mrwilljackson/hvg |
| Development branch | https://github.com/mrwilljackson/hvg/tree/sanity |
| Login | `<GitHub username>` |
| Password / sign-in method | `<stored in password manager: entry name>` |

Vercel's Hobby plan only deploys commits authored by the project owner. Commit to this repository as the owner.

## Local environment files

The site and Studio read their Sanity settings from two git-ignored files. Never commit either one.

| File | Holds |
|---|---|
| `site/.env` | `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` |
| `site/studio/.env` | `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET` |

`site/.env.example` shows the format.
