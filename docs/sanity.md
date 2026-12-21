# Sanity: deploys and editors

Hannah edits the site in a hosted Sanity Studio. When she publishes, Sanity tells Vercel, and Vercel rebuilds the live site at https://www.hannahgibbin.com from the `master` branch. No commit is involved. That matters because on Vercel's Hobby plan, only commits by the project owner deploy.

Will does the setup below once. Hannah only needs the last section. [content-guide.md](content-guide.md) describes every editable field, and [access.md](access.md) lists the addresses and sign-ins.

## Where things live

- The Studio is its own package in `studio/`. The site's Vercel build never installs it.
- The site reads content from Sanity when it builds. The dataset is public, so the build needs no token.

## Environment variables

| Variable | Where | Used by |
|---|---|---|
| `PUBLIC_SANITY_PROJECT_ID` | `site/.env` and Vercel | the site build, `sanity:snapshot` |
| `PUBLIC_SANITY_DATASET` | `site/.env` and Vercel (default `production`) | the site build, `sanity:snapshot` |
| `SANITY_STUDIO_PROJECT_ID` | `studio/.env` | the Studio (`studio/sanity.config.ts`, `studio/sanity.cli.ts`) |
| `SANITY_STUDIO_DATASET` | `studio/.env` | the Studio (default `production`) |
| `PUBLIC_UMAMI_WEBSITE_ID` | Vercel (Production) | visit counting with Umami; left out when unset |
| `PUBLIC_GOOGLE_SITE_VERIFICATION` | Vercel (Production) | the Google Search Console ownership tag; left out when unset |

Both `.env` files are git-ignored. `site/.env.example` shows the site's variables.

The write token the migration used is no longer needed. Will can revoke it in the Sanity project's API settings.

## Set up the Studio

1. Create `studio/.env` with `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET`.
2. Run the Studio locally. It opens at `http://localhost:3333`.

   ```bash
   cd studio
   npm install
   npm run dev
   ```

3. Deploy the hosted Studio. The command asks Will to choose a `*.sanity.studio` address.

   ```bash
   cd studio
   npm run deploy
   ```

4. Add CORS origins. In the project at sanity.io/manage, open the API settings and add two origins: the hosted Studio address and `http://localhost:3333`. Tick the option to allow credentials for each.

## Set up Vercel

1. In the Vercel project's settings, add `PUBLIC_SANITY_PROJECT_ID` and `PUBLIC_SANITY_DATASET` as environment variables, ticked for Production and Preview. Never set `PUBLIC_BOOKING_MOCK` for Production.
2. In Settings, then Git, set the Production Branch to `master`.
3. In the same place, create a Deploy Hook for `master`. Copy its URL.

The `sanity` branch builds a preview at https://hvg-git-sanity-mrwilljackson-com.vercel.app. It needs no deploy hook: it rebuilds whenever code is pushed to it.

The hook URL is a secret. Keep it only in the two dashboards. Never put it in the repo, a doc or a chat.

## Set up the webhook

Will creates the webhook at sanity.io/manage, under API, then Webhooks:

1. Trigger on create, update and delete.
2. Set the filter to:

   ```
   !(_id in path("drafts.**")) && !(_id in path("versions.**")) && !(_type match "sanity.*") && !(_id in path("_.**"))
   ```

   Only published documents rebuild the site. Drafts (`drafts.`), release versions (`versions.`), uploaded images and files (`sanity.*` types) and Sanity's own records, such as releases (`_.`), are ignored.
3. Set the URL to the `master` deploy hook URL, with the method POST.

## Get told when a build fails

In Vercel, under your account's Settings, then Notifications, turn on notifications for failed deployments. A build stops when content is broken, for example a page that points at an FAQ that was never published. The build log names the document and field that stopped it.

## Invite Hannah

Will invites Hannah by email in the project's members settings at sanity.io/manage, with the Editor role. She does not need a GitHub or Vercel account.

## Check it works

1. Hannah (or Will) publishes a small edit in the Studio.
2. A Production deployment of `master` starts in Vercel within a minute.
3. The change shows on https://www.hannahgibbin.com when the deployment finishes.

Before Hannah starts, open each document type in the Studio and look for documents marked as having unpublished changes. A draft left over from the migration would overwrite the live content if anyone published it. Discard any such draft.

## Commands

Run these from the `site/` folder.

```bash
npm run sanity:snapshot     # refreshes test/fixtures/content.json
npm run check:translations  # lists English content with no French version
npm run map                 # regenerates the work map SVGs
npm run docs:pdf            # builds docs/content-guide.pdf
```

**Content guide PDF.** `npm run docs:pdf` writes `docs/content-guide.pdf` from `docs/content-guide.md`, with a title page and a footer on each page naming the commit and the date it was built. It needs pandoc (`brew install pandoc`) and Google Chrome. Commit any edits to the guide first, so the commit in the footer matches the text. The script warns if the guide has uncommitted edits. The template files are in `scripts/docs-pdf/`.

**Snapshot.** Unit tests, and the blog and French blog build tests for their expectations, read `test/fixtures/content.json` (through `CONTENT_SNAPSHOT=1`), not the network. Run `npm run sanity:snapshot` after content changes that tests depend on, then commit the file. If the build tests fail after Hannah edits content, run `npm run sanity:snapshot` and commit.

**Work map.** `npm run map` writes `scripts/map/out/en.svg` and `scripts/map/out/fr.svg`. Will uploads each by hand in the Studio: open the Story page in English or French, find the map in the Text field (a Photo block) and replace its image. Sanity serves SVGs as uploaded.

## How Hannah edits and publishes

This part is for Hannah.

1. Open the Studio address Will sent you and sign in.
2. Pick a page or content type from the menu. English and French each have their own group.
3. Make your edit. Sanity saves a draft as you type.
4. Click Publish. The site rebuilds and your change is live within a few minutes.

Drafts never reach the site. Only published documents do. If your change isn't live after 10 minutes, tell Will. To see what English content still needs a French version, ask Will to run the translation check.

## Visits and search (Umami and Google Search Console)

Both are free and need no cookie banner. Hannah signs up for each with her own account; Will adds the two values to Vercel.

**Umami (who visits).**
1. Hannah signs up at https://cloud.umami.is on the free plan and adds a website: name *Hannah Gibbin*, domain `www.hannahgibbin.com`.
2. She copies the website's ID (Settings, then the website, then *Website ID*) and sends it to Will.
3. Will adds it in Vercel as `PUBLIC_UMAMI_WEBSITE_ID` for Production, then redeploys. Only visits to `www.hannahgibbin.com` are counted, never previews or `localhost`.

**Google Search Console (how Google finds the site).**
1. Hannah signs in at https://search.google.com/search-console with her Google account and adds a *URL prefix* property for `https://www.hannahgibbin.com/`.
2. She picks *HTML tag* and sends Will the `content="…"` value from the tag it shows (the value alone).
3. Will adds it in Vercel as `PUBLIC_GOOGLE_SITE_VERIFICATION` for Production and redeploys. Hannah then clicks *Verify*.
4. Under *Sitemaps*, she submits `sitemap-index.xml`.

A domain-wide alternative is a DNS TXT record at the domain registrar, which needs no variable at all.

Hannah checks Umami for visits and Search Console's *Performance* report for the searches that show her site. Once a month is plenty.
