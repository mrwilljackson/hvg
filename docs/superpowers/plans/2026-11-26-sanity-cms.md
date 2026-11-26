# Sanity CMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Keystatic with Sanity so Hannah edits content in a hosted Sanity Studio and each publish rebuilds the static Vercel site, with the site's output unchanged.

**Architecture:** A separate Studio package (`site/studio/`) defines the schemas and menu, mirroring `keystatic.config.ts` field for field. The Astro site fetches all published content in one GROQ query per build (`src/lib/sanity.ts`), and `src/lib/content.ts` keeps its exported API, so the views barely change. A one-off migration script moves the current files, converting Markdoc to Portable Text, and a compare script proves every page's HTML is unchanged before Keystatic is removed.

**Tech Stack:** Astro 7 (static), Sanity Studio v3 (`sanity`, `@sanity/vision` optional), `@sanity/client`, `@sanity/image-url`, `@portabletext/to-html`, Vitest, happy-dom.

**Spec:** `docs/superpowers/specs/2026-11-26-sanity-cms-design.md`

## Global Constraints

- All work on branch `sanity`, cut from `build/site`. Keystatic stays working until Task 11.
- Commits: sole author, no `Co-Authored-By` trailer (it blocks the user's Vercel Hobby deploys).
- Document IDs use hyphens, never dots: `page-<key>-<lang>`, `settings`, `settingsFr`, `faq-<lang>-<slug>`, `testimonial-<lang>-<slug>`, `post-<lang>-<slug>`, `fabric-<slug>`.
- Sanity field names equal the Keystatic field names, so `content.ts` returns the same shapes.
- Env vars: `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` (default `production`). `SANITY_WRITE_TOKEN` only in the git-ignored `.env`, used only by the migration script.
- The build reads only published documents (`perspective: 'published'`), with no token.
- No visual change: same addresses, same HTML apart from image `src`, `srcset`, `width`, `height` and the `--fabric` URL.
- Each component keeps its current `srcset` widths. Fabric tiles: 1200 px wide, quality 75.
- Focus to hotspot: center 0.5/0.5, top 0.5/0, bottom 0.5/1, left 0/0.5, right 1/0.5. No hotspot renders as `50% 50%`.
- Studio menu groups, in order: English pages, English content, French pages, French content, Settings.

## Review Focus

1. **Fields that are unset.** GROQ omits unset fields, where the Keystatic reader returned `''`, `null` or a default. Every optional field read by a view (button `href`, `heroLine2`, `role`, `summary`, `cover`, `booking`) must behave as today when it is missing. The test lives in Task 5.
2. **A published document pointing at an unpublished one.** For example, a page whose quote block picks a testimonial that is still a draft. The build must stop with a message naming both documents, not render "undefined". The test lives in Task 6.
3. **Markdoc the converter doesn't expect:** a nested list, a link inside bold, a soft line break, a heading with marks, an empty paragraph. Each must convert or fail loudly, never drop text silently. The test lives in Task 3.
4. **A French document missing entirely,** such as `page-faq-fr` never published. The build must fail naming the document ID. The test lives in Task 5.
5. **Running the migration twice.** The second run must not duplicate image assets or documents. The test lives in Task 4.

---

### Task 0: Set up the branch and Sanity project (manual, Will)

- [ ] **Step 1:** `git switch -c sanity build/site`
- [ ] **Step 2 (Will):** At sanity.io/manage, create a project called "Hannah Gibbin" with a public dataset named `production`. Create an API token with Editor rights. Add `PUBLIC_SANITY_PROJECT_ID=…`, `PUBLIC_SANITY_DATASET=production` and `SANITY_WRITE_TOKEN=…` to `site/.env`.
- [ ] **Step 3:** Confirm `.env` is in `.gitignore`. Add `.env.example` with the two public names, plus `SANITY_WRITE_TOKEN=` left empty, and commit it.

Expected: `git status` shows only `.env.example` and the `.gitignore` change.

### Task 1: Studio package and schemas

**Files:**
- Create: `studio/package.json`, `studio/sanity.config.ts`, `studio/sanity.cli.ts`, `studio/tsconfig.json`, `studio/vitest.config.ts`
- Create: `studio/schemas/fields.ts`: `photo()`, `button()`, `seo()`, `fabricRef()`, `showTestimonial(default)`, `card()`, `blogCta()`, `language()`, and `richText({ faqBlock })`
- Create: `studio/schemas/pages.ts` (one document type per page key), `studio/schemas/content.ts` (`faq`, `testimonial`, `post`, `fabric`), `studio/schemas/settings.ts` (`settings`, `settingsFr`), `studio/schemas/index.ts` (`schemaTypes`)
- Create: `studio/shared/booking.ts`, which re-exports the booking options and labels used by `BOOKING_SELECT_OPTIONS`
- Test: `studio/test/schemas.test.ts`, `test/unit/schema-parity.test.ts` (in the site, while Keystatic still exists)

**Interfaces:**
- Produces: `schemaTypes: SchemaTypeDefinition[]`, plus `PAGE_TYPES`, which maps each `PageKey` to its Sanity type name (`page.home`, …). It is exported from `studio/schemas/pages.ts`, and Tasks 2, 4 and 5 rely on it.
- Rich text field shape: an array of `block` (styles `normal`, `h2`, `h3`, `blockquote`; lists `bullet`, `number`; marks `strong`, `em`, `link{href}`) plus the objects `divider`, `inlineImage{asset, alt, title?}`, `quoteBlock{testimonial→ref}`, `bookCallBlock{text, buttonLabel, booking}`, and `faqBlock{faq→ref}` when `faqBlock` is true.
- A reference inside rich text, and `translationOf`, filter by `language == $lang`, with `$lang` taken from the edited document's `language`.

- [ ] **Step 1: Write the failing tests**
  - `studio/test/schemas.test.ts`:
    - Every page key has a type in `PAGE_TYPES`.
    - The FAQ `answer` rich text has no `faqBlock`.
    - `post.translationOf` is a reference to `post` with a filter function. Calling it with `{ document: { language: 'en' } }` gives `{ filter: 'language == $lang', params: { lang: 'en' } }`.
    - `testimonial` has a `translated` boolean that is hidden unless `language == 'fr'`.
    - Every `photo()` has `options.hotspot === true`.
  - `test/unit/schema-parity.test.ts`:
    - For each Keystatic singleton and collection, the Sanity type has the same top-level field names, recursively through objects and arrays.
    - Exceptions are written out in the test: `draft` is dropped; `language` and `slug` are added; Keystatic's `fields.slug` `name` and `slug` become two fields, `question` and `slug`.
- [ ] **Step 2:** Run `cd studio && npx vitest run` and `npx vitest run test/unit/schema-parity.test.ts`. Expected: FAIL, because the modules don't exist.
- [ ] **Step 3:** Implement the schemas. Copy labels and descriptions from `keystatic.config.ts`, so Hannah sees the same wording. For slug descriptions, reuse `SLUG_NOTE`'s English and French text.
- [ ] **Step 4:** Run both. Expected: PASS. Then run `cd studio && npx sanity build`. Expected: the Studio builds.
- [ ] **Step 5:** Commit: "Studio: schemas mirroring the Keystatic content".

### Task 2: Studio menu and language templates

**Files:**
- Create: `studio/structure.ts`, which exports `MENU`, a plain data list of groups and their items, and `structure(S)`, built from `MENU`
- Create: `studio/templates.ts`: for each of `faq`, `testimonial` and `post`, an `-en` and an `-fr` template with `language` preset
- Modify: `studio/sanity.config.ts`, to use `structureTool({ structure })`, the templates, and `document.newDocumentOptions` (offering only language templates)
- Test: `studio/test/structure.test.ts`

- [ ] **Step 1: Write the failing test.**
  - `MENU.map(g => g.title)` equals `['English pages', 'English content', 'French pages', 'French content', 'Settings']`.
  - English pages lists the ten page keys with IDs `page-<key>-en`, and French pages with IDs `page-<key>-fr`.
  - English content holds FAQs, Testimonials and Blog posts, each with filter `_type == $t && language == "en"` and template `<type>-en`. Fabrics appear only under Settings.
  - Settings holds `settings`, `settingsFr` and Fabrics.
- [ ] **Step 2:** Run `cd studio && npx vitest run test/structure.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `MENU` and `structure`. Pages and settings are `S.document().documentId(id)` singletons; the lists are `S.documentList().filter().initialValueTemplates()`.
- [ ] **Step 4:** Run the tests. Expected: PASS. Run `npx sanity dev` and open each group by hand. Expected: no errors in the console.
- [ ] **Step 5:** Commit: "Studio: menu by language".

### Task 3: Markdoc to Portable Text converter

**Files:**
- Create: `scripts/sanity/markdoc-to-pt.ts`, which exports `toPortableText(node, refs: { image(path): string /* asset _id */, testimonial(slug): string, faq(slug): string }): PortableTextBlock[]`
- Test: `test/unit/markdoc-to-pt.test.ts`

The converter takes the parsed Markdoc node the Keystatic reader returns (`entry.body.node`, or the post's content). `_key`s come from a counter seeded per call, so the output is deterministic.

- [ ] **Step 1: Write the failing tests,** one `it` each:
  - A paragraph with a bold, an italic and a link becomes one block whose `markDefs` contain the link.
  - `##` and `###` become styles `h2` and `h3`.
  - A bullet list and a numbered list, each two items deep, become `listItem` and `level` 1 and 2.
  - A `>` quote becomes style `blockquote`.
  - `---` becomes `{ _type: 'divider' }`.
  - An image becomes `inlineImage` with `asset._ref` from `refs.image` and its alt.
  - `{% quote testimonial="anne" /%}` becomes `quoteBlock` with `testimonial._ref === refs.testimonial('anne')`. The same goes for `faq` and `bookCall`, keeping `text`, `buttonLabel` and `booking`.
  - Review Focus 3:
    - A link inside bold keeps both marks.
    - A soft line break becomes `\n` in the span.
    - A heading with italic keeps the mark.
    - An empty paragraph is dropped.
    - An unknown tag throws `Unsupported Markdoc tag "x"`.
  - A round trip: for every rich-text field in `src/content`, the plain text of the output equals the plain text of the Markdoc (whitespace collapsed).
- [ ] **Step 2:** Run `npx vitest run test/unit/markdoc-to-pt.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement it by walking the Markdoc AST (`paragraph`, `heading`, `list`/`item`, `blockquote`, `hr`, `image`, `tag`, `inline`, `text`, `strong`, `em`, `link`, `softbreak`).
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit: "Migration: Markdoc to Portable Text".

### Task 4: Migration script and content snapshot

**Files:**
- Create: `scripts/sanity/build-documents.ts`, which exports `buildDocuments(read: KeystaticContent, upload: (path) => Promise<string>): Promise<SanityDocument[]>`
- Create: `scripts/sanity/migrate.ts`, the CLI. It reads with `createReader`, uploads each image once (caching path → asset ID, and looking up existing assets by `originalFilename` + `sha1hash` first), then runs one transaction of `createOrReplace`. The English draft post goes in as `drafts.post-en-<slug>`.
- Create: `scripts/sanity/snapshot.ts`, which writes `test/fixtures/content.json` using the same query as Task 5.
- Modify: `package.json` scripts: `"sanity:migrate": "tsx scripts/sanity/migrate.ts"` and `"sanity:snapshot": "tsx scripts/sanity/snapshot.ts"`. Add devDependency `tsx`.
- Test: `test/unit/build-documents.test.ts`

**Interfaces:**
- Consumes: `toPortableText` from Task 3, and `PAGE_TYPES` from Task 1.
- Produces: the documents with the IDs in Global Constraints, and `test/fixtures/content.json`, which Tasks 5 to 8 rely on.

- [ ] **Step 1: Write the failing tests,** using a fake reader and an uploader that returns `image-<basename>`:
  - Each page yields `page-<key>-en` and `page-<key>-fr` with `_type` from `PAGE_TYPES`.
  - A photo's `focus: 'top'` becomes `hotspot { x: 0.5, y: 0 }`, and `center` becomes 0.5/0.5. The same goes for bottom, left and right.
  - A French testimonial keeps `translated: true`.
  - A French post's `translationOf: 'hello'` becomes `{ _ref: 'post-en-hello' }`.
  - `settings.defaultFabric: 'kente'` becomes `{ _ref: 'fabric-kente' }`.
  - A draft post's `_id` starts with `drafts.`.
  - No document has a `draft` field.
  - Review Focus 5: running `buildDocuments` twice with the same uploader gives identical documents, and the uploader is called once per distinct path.
- [ ] **Step 2:** Run `npx vitest run test/unit/build-documents.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `buildDocuments`, then the CLI.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Run `npm run sanity:migrate`, then `npm run sanity:migrate` a second time.
  - Expected: both runs succeed, and the second reports 0 new assets.
  - In the Studio, every group shows its documents, and the English draft post shows as a draft.
- [ ] **Step 6:** Run `npm run sanity:snapshot`. Expected: `test/fixtures/content.json` exists and holds no drafts.
- [ ] **Step 7:** Commit: "Migration script and content snapshot". Commit the snapshot, never `.env`.

### Task 5: Site reads content from Sanity

**Files:**
- Create: `src/lib/sanity.ts`:
  - `client` (from the public env vars, `useCdn: false`, `perspective: 'published'`, `apiVersion: '2025-01-01'`)
  - `CONTENT_QUERY`, which fetches every document of the site's types, with references left as `_ref`
  - `loadContent(): Promise<ContentStore>`, cached in a module-level promise, which reads `test/fixtures/content.json` when `process.env.CONTENT_SNAPSHOT` is set
  - `ContentStore = { byId: Map<string, Doc>, ofType(type, lang?) }`
- Modify: `src/lib/content.ts`, keeping every export and type name (`getPage`, `getSettings`, `getTextSettings`, `getTestimonials`, `getFaqs`, `getFabric`, `mergeCalendly`, `pageSource`, which now returns the document ID). It now reads from `loadContent()`. It resolves `fabric` and `defaultFabric` references to slugs, and FAQ page `questions` references to slugs, and fills missing optional fields with the values the Keystatic reader gave (`''`, `null`, or the select's default). Define types by hand in `src/lib/content-types.ts`, since the Keystatic `Entry` types go away.
- Create: `src/lib/posts.ts`: `getPosts(lang): Promise<Post[]>`, where `Post = { slug, data: { title, date: Date, summary, cover, translationOf: string | null }, body: PortableTextBlock[] }`. `publishedPosts` drops its `draft` check, because drafts are never fetched.
- Modify: `src/lib/post-twins.ts`, `src/lib/rss.ts`, `src/views/BlogIndex.astro`, `src/pages/blog/[slug].astro`, `src/pages/fr/blog/[slug].astro`, to use `getPosts` in place of `getCollection`.
- Delete: `src/content.config.ts`.
- Modify: `vitest.config.ts`, to set `CONTENT_SNAPSHOT=1` for unit tests.
- Test: rewrite `test/unit/content.test.ts`, `content-fr.test.ts`, `posts.test.ts`, `post-twins.test.ts`, `testimonials.test.ts` and `translations.test.ts` so they read through `content.ts` and `getPosts`, not files. `translations.test.ts` keeps its rules and reads French posts via `getPosts('fr')`. Delete `seed.test.ts`.

**Interfaces:**
- Consumes: the snapshot from Task 4.
- Produces: `getPosts(lang)` and the `Post` type, which Task 6 relies on. Image fields are now Sanity image objects (`{ asset: { _ref }, hotspot? }`), which Task 7 relies on. Rich text fields are `PortableTextBlock[]` in place of `{ node }`, which Task 6 relies on.

- [ ] **Step 1: Write the failing tests** (in `content.test.ts`):
  - `getPage('home', 'fr').heroLine1` equals the snapshot's value.
  - `getFabric()` returns the default fabric's slug.
  - `getPage('faq').questions` is a list of slugs.
  - Review Focus 1: a page with no button `href` gives `href: null`, and a testimonial with no `role` gives `role: null`, matching the current fixtures' expectations.
  - Review Focus 4: with `page-faq-fr` removed from a store, `getPage('faq', 'fr')` rejects with `Missing content: page-faq-fr`.
  - `getPosts('en')` excludes future-dated posts, newest first.
  - The other rewritten tests keep their current assertions.
- [ ] **Step 2:** Run `npm run test:unit`. Expected: the new tests FAIL. The old tests that rely on Markdoc or images may also fail until Tasks 6 and 7; list them in the ledger.
- [ ] **Step 3:** Implement it.
- [ ] **Step 4:** Run the content, posts, twins, testimonials and translations tests. Expected: PASS.
- [ ] **Step 5:** Commit: "Site reads content from Sanity".

### Task 6: Portable Text renderer

**Files:**
- Modify: `src/lib/rich-text.ts`:
  - `renderRichText(blocks: PortableTextBlock[], ctx)` and `renderFaqAnswer(blocks, ctx)` now use `@portabletext/to-html`.
  - `quoteTag`, `bookCallTag`, `faqTag` and `tagHtml` become `quoteHtml(t, lang)`, `bookCallHtml(attrs, lang)` and `faqHtml(f, ctx)`, returning strings with exactly today's markup and classes.
  - `blockReferences(blocks)` and `imageSources(blocks)` return asset IDs.
  - `RichTextContext.testimonials` and `.faqs` are keyed by document ID.
- Modify: `src/lib/rich-text-context.ts`, `src/lib/rich-text-images.ts` (images come from Task 7's `imageSet`).
- Modify: `src/views/BlogPost.astro`, which renders `post.body` with `renderRichText` via `set:html` in place of `<Content />`.
- Delete: `markdoc.config.mjs` and `src/components/blocks/*Block.astro`. Remove `markdoc()` from `astro.config.mjs`.
- Test: update `test/unit/rich-text.test.ts`, `blocks.test.ts` and `french-blocks.test.ts` to build Portable Text inputs. Their expected HTML strings stay unchanged.

**Interfaces:**
- Consumes: Task 5's data shapes, and Task 7's `imageSet` (do Task 7 first if the image tests block; record that as a ruling).

- [ ] **Step 1: Write the failing tests.**
  - The existing expected HTML for headings, lists, links, a blockquote, a divider (`<hr>`), a quote block, a French translated quote, a book-a-call box with sentence lines and its French fallback label, and an FAQ block, all from Portable Text input.
  - Review Focus 2: a `quoteBlock` whose `_ref` is missing from the store throws a message containing both the page ID and the testimonial ID.
  - An FAQ answer containing a `faqBlock` throws.
- [ ] **Step 2:** Run `npx vitest run test/unit/rich-text.test.ts test/unit/blocks.test.ts test/unit/french-blocks.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement it.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit: "Render Portable Text with today's markup".

### Task 7: Images from Sanity

**Files:**
- Modify: `src/lib/images.ts`, which exports:
  - `imageUrl(img)`, a configured `@sanity/image-url` builder
  - `imageSet(img, widths: number[], opts?: { quality?: number }): { src, srcset, width, height }`, with `auto('format')`, `src` at the largest width, and width and height from the asset ID's `-WxH-` part. An SVG asset gives `{ src: url, width, height }` with no `srcset`.
  - `focusPosition(img): string`, giving `${x*100}% ${y*100}%`, or `50% 50%`
- Modify: `src/components/Photo.astro` (same widths as today; `object-position` from `focusPosition`), `src/lib/fabric.ts` (`imageSet(tile, [1200], { quality: 75 }).src`), `src/components/Seo.astro` (OG image from settings), and every other `resolveImage` caller.
- Move: the `npm run map` output to `scripts/map/out/en.svg` and `scripts/map/out/fr.svg`, and update `package.json`.
- Test: rewrite `test/unit/images.test.ts`; update `test/unit/map.test.ts` for the new output path.

- [ ] **Step 1: Write the failing tests.**
  - An asset `image-abc-1600x1200-jpg` with widths `[400, 760, 1140]` gives a `srcset` with three entries containing `w=400`, `w=760` and `w=1140`, plus `width: 1140` and `height: 855`.
  - `focusPosition` maps hotspot 0.5/0 to `50% 0%`, and no hotspot to `50% 50%`.
  - An SVG asset gives no `srcset`.
  - Fabric gives `w=1200` and `q=75`.
- [ ] **Step 2:** Run `npx vitest run test/unit/images.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement it.
- [ ] **Step 4:** Run `npm run test:unit`. Expected: everything passes.
- [ ] **Step 5:** Commit: "Images from Sanity's image hosting".

### Task 8: Translation checker on Sanity data

**Files:**
- Modify: `scripts/check-translations.mjs`, which becomes `scripts/check-translations.ts`. It exports `missingTranslations(store: ContentStore): string[]`, keeping today's wording but naming documents by English title (for example `FAQ "How do I book?" has no French version`), and skips nothing but drafts.
- Modify: `package.json` (`"check:translations": "tsx scripts/check-translations.ts"`).
- Test: rewrite `test/unit/check-translations.test.ts` with an in-memory store fixture. Keep the "real content has nothing missing" case, using the snapshot.

- [ ] **Step 1:** Write the failing tests. Expected lines: an FAQ with no French twin, and a published post with no French post pointing at it. An English post with a French twin is not listed.
- [ ] **Step 2:** Run the test. Expected: FAIL.
- [ ] **Step 3:** Implement it.
- [ ] **Step 4:** Run the test, then `npm run check:translations`. Expected: PASS, and the command prints the all-translated message.
- [ ] **Step 5:** Commit: "Translation checker reads Sanity".

### Task 9: Prove the pages match

**Files:**
- Create: `scripts/sanity/compare-builds.ts`. Given two `dist` folders, it lists every HTML file present in one but not the other, and every file whose normalised HTML differs. Normalising replaces the values of `src`, `srcset`, `width` and `height` on `img` and `source`, and the URL inside `--fabric: url(...)`, with `X`, and collapses whitespace between tags. Exit code 1 on any difference.
- Test: `test/unit/compare-builds.test.ts`

- [ ] **Step 1: Write the failing tests.**
  - Two pages that differ only in `srcset` count as the same.
  - A change in text is reported, with the file name.
  - A page missing on one side is reported.
- [ ] **Step 2:** Run the test. Expected: FAIL.
- [ ] **Step 3:** Implement it.
- [ ] **Step 4:** Run the test. Expected: PASS.
- [ ] **Step 5:** Build both versions and compare:
  - `git worktree add ../site-keystatic build/site`
  - In `../site-keystatic`: `npm ci && npx astro build`
  - Here: `npx astro build`
  - Then: `npx tsx scripts/sanity/compare-builds.ts ../site-keystatic/dist dist`

  Expected: exit 0. Fix every difference in the code (never in the normaliser) and rerun until clean.
- [ ] **Step 6:** Run `npm test` and `npx astro check`. Expected: all pass, 0 errors.
- [ ] **Step 7:** Commit: "Compare script: Sanity build matches Keystatic". Then run `git worktree remove ../site-keystatic`.

### Task 10: Deploy wiring and handover notes

**Files:**
- Create: `docs/sanity.md`, covering:
  - `cd studio && npx sanity deploy`, which chooses the `*.sanity.studio` address
  - CORS origins (the Studio address and `http://localhost:3333`)
  - Vercel env vars (`PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`)
  - creating a Vercel deploy hook for the deploy branch
  - a Sanity webhook at sanity.io/manage → API → Webhooks: on create, update and delete, filter `!(_id in path("drafts.**"))`, POST to the deploy hook, with the hook URL kept only in the dashboards
  - inviting Hannah as an Editor
  - refreshing the snapshot (`npm run sanity:snapshot`)
- Modify: `README.md`, to link to `docs/sanity.md`.

- [ ] **Step 1:** Write the doc.
- [ ] **Step 2 (Will):** Follow it on the real accounts. Expected: publishing a test edit in the Studio starts a Vercel deployment within a minute, and the change is live once it finishes.
- [ ] **Step 3:** Commit: "Docs: Sanity deploys and editors".

### Task 11: Remove Keystatic

**Files:**
- Delete: `keystatic.config.ts`, `src/content/`, `src/assets/content/`, `scripts/seed-fr.mjs`, `scripts/sanity/migrate.ts`, `scripts/sanity/build-documents.ts`, `scripts/sanity/markdoc-to-pt.ts` and their tests, `test/unit/keystatic-config.test.ts` and `test/unit/schema-parity.test.ts`. All of these stay in Git history.
- Modify: `astro.config.mjs`, to remove `keystatic()`, and `react()` if nothing else uses React (check with `grep -r "react" src`).
- Modify: `package.json`, to remove `@keystatic/core`, `@keystatic/astro`, `@astrojs/markdoc`, `@markdoc/markdoc`, and `@astrojs/react`, `react`, `react-dom` and `@types/react` if unused.
- Modify: `test/build/*.test.ts`, removing anything that reads `src/content` and reading expectations from the snapshot.

- [ ] **Step 1:** Run `grep -rn "keystatic\|src/content\|markdoc" --exclude-dir=node_modules --exclude-dir=docs .`. Expected: only lines this task removes.
- [ ] **Step 2:** Delete and edit as listed. Run `npm install`.
- [ ] **Step 3:** Run `npm test` and `npx astro check`. Expected: all pass, 0 errors. Run the grep again. Expected: no matches.
- [ ] **Step 4:** Commit: "Remove Keystatic".
