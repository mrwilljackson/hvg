# Moving the content to Sanity

Date: 2026-11-26. Status: approved for planning.

## Why

The site is built with Keystatic, which saves every edit as a Git commit. On Vercel's Hobby plan, commits by anyone other than the project owner don't deploy, so Hannah's edits would never go live while the project sits in Will's account. Sanity stores content in its own cloud and triggers a rebuild through a Vercel deploy hook, with no commit involved. Will keeps developing on Hobby, Hannah edits content, and the project moves to a paid Vercel plan at launch.

## Goals

- Hannah edits every page, FAQ, testimonial, post, fabric and setting, in English and French, in Sanity Studio, with no GitHub or Vercel account.
- Publishing in Sanity rebuilds the Vercel site within a few minutes.
- The site looks and behaves exactly as it does today: same addresses, same HTML structure, same CSS, same French behaviour (fallback Calendly links, "translated" notes, post twins, hreflang).
- All current content moves across with nothing lost.

## Non-goals

- Live preview of unpublished changes inside the Studio.
- Moving the GitHub, Vercel or Sanity accounts to Hannah.
- Any visual change to the site.
- Server rendering. The site stays fully static.

## Anti-goals

- Hannah typing tags or code to add a quote, FAQ, book-a-call box or image.
- A period where the working Keystatic site is gone and the Sanity one isn't ready.
- Secrets (the Sanity write token, the deploy hook URL) in the repo.

## Approaches considered

1. **Studio on Sanity's free hosting, and the site fetches content when it builds** (chosen). The site stays static, the Studio is a separate small app deployed with `sanity deploy`, and the rebuild runs through a webhook.
2. **Studio built into the site at `/admin`.** This needs server rendering on Vercel, which is more to configure and more that can break, for no gain to Hannah.
3. **Keep Markdoc as text inside Sanity.** This is the least rewriting, but Hannah would type tags by hand (an anti-goal).

## Decisions

**Branching.** The work happens on a new `sanity` branch cut from `build/site`. Sanity is added alongside Keystatic, the content is migrated, the site is switched to read from Sanity and compared page by page with the Keystatic build, and only then is Keystatic removed, in its own commit. `build/site` stays a working Keystatic site throughout. The branch merges into `build/site` when Will is happy.

**Where things live.** The Studio is its own package in `site/studio/` with its own `package.json`, so the site's Vercel build never installs Sanity Studio. The site reads content with `@sanity/client` when it builds. The project ID and dataset go in environment variables (`PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`). The dataset is public (the content is public anyway), so the build needs no token. The write token is used only by the migration script, from a local `.env` that is git-ignored.

**Content model.**
- Each page is its own document type, with the same fields as its Keystatic singleton, and has one document per language with fixed IDs `page-<key>-en` and `page-<key>-fr` (for example `page-home-fr`). IDs use hyphens, never dots, because Sanity treats dotted IDs as private.
- Settings: one `settings` document for everything that isn't words (Calendly links, default fabric, OG image, company details), and one `settingsFr` document holding the French words, French Calendly links and French OG alt text. These mirror the two Keystatic settings files.
- FAQs, testimonials and posts are document types with a read-only `language` field (`en` or `fr`). FAQs and testimonials keep a `slug`, and a French FAQ or testimonial still pairs with its English twin by slug. A French testimonial keeps its `translated` tick box.
- A French post points at its English twin with a `translationOf` reference, limited to English posts.
- Fabrics have no language, as today.
- Each document's language is set by where Hannah creates it, never typed.

**Studio menu.** Five groups, as today: English pages, English content, French pages, French content, Settings. Each content group lists only that language's documents, and new documents created there get that language.

**Rich text.** Page text, FAQ answers and post bodies use Sanity's Portable Text, with four custom blocks:
- **Quote:** a reference to a testimonial in the same language.
- **FAQ:** a reference to an FAQ in the same language. Not allowed inside an FAQ answer.
- **Book a call:** text, an optional button label and a booking option (none, coaching, discovery, facilitation or consulting).
- **Image:** an image with alt text and an optional title.

Text styles, lists and links stay limited to what the Keystatic toolbar allows today. One renderer, in `src/lib/rich-text.ts`, turns Portable Text into the same HTML the site outputs now (the `rt-quote`, `rt-cta` and `rt-faq` markup and their French behaviour), for pages and posts alike. Astro's Markdoc integration is no longer needed. A missing reference still stops the build with a message naming the document.

**Images.** Every image Hannah picks in the admin moves to Sanity's image hosting: page photos, inline images, post covers, fabric tiles and the sharing (OG) image. Images that belong to the code, such as the logo, stay in `src/assets` as they are. Sizes stay as they are today: each component keeps its current `srcset` widths (for example `Photo.astro`'s 400, 760 and 1140), now built with `@sanity/image-url` in an automatic format. Fabric tiles are served at 1200 px and quality 75, as now. SVGs (the work map) are served as uploaded.

Sanity's hotspot replaces the current focus setting and becomes `object-position: <x>% <y>%`. The migration sets explicit hotspots that match the old keywords exactly: centre is 50% 50%, top is 50% 0%, bottom is 50% 100%, left is 0% 50% and right is 100% 50%. A photo with no hotspot gets 50% 50%, which is what centre gave before, so nothing moves.

The work-map generator (`npm run map`) writes its SVGs to `scripts/map/out/` instead of `src/assets`. A regenerated map is uploaded by hand in the Studio.

**Addresses.** Each post's `slug` is migrated from its current file name, so every address stays the same. Slugs stay editable, with a note that changing one breaks existing links, as the Keystatic note says today. FAQ and testimonial slugs are migrated the same way.

**Drafts.** Sanity's own draft and publish replaces the posts' `draft` tick box. The build fetches only published documents. The one English draft post today is migrated as an unpublished draft.

**Deploys.** A Sanity webhook, filtered to published changes, calls a Vercel deploy hook. Both are set up by hand in their dashboards. The plan writes down the steps.

**Setup.** Will creates the Sanity account, the project, the `production` dataset (public) and a write token by hand before work starts, and puts the project ID and token in the git-ignored `.env`. Everything after that is code.

**Fetching.** The build fetches all content in one query, once per build, and every page reads from that cached result.

**Migration.** A one-off script reads the current content with the Keystatic reader, converts Markdoc to Portable Text, uploads every image once, and writes every document with fixed IDs using `createOrReplace`, so it can safely run again. A comparison script builds both versions of the site and diffs every page's HTML. It ignores only the values of `src`, `srcset`, `width` and `height` on images, the fabric tile URL in `--fabric`, and the `og:image` URL, since those necessarily change. Keystatic is removed only once that diff is clean.

**Translation checker.** `npm run check:translations` keeps its job and its wording, reading from Sanity instead of files.

**Tests.** Unit tests run against a saved snapshot of the content (a JSON file in `test/fixtures/`), so they need no network. Build tests run against the real dataset, as the build does. Tests that read Keystatic files or the Keystatic config are rewritten to use the snapshot or the Studio schemas. The Studio package has its own small test suite for its schemas and menu.

## Left to the builder

- Package versions and query shapes.
- How the snapshot is refreshed (a script is expected).
- The Studio's title and its icons.
