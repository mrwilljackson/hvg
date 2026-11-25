# English and French Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every page, FAQ, testimonial and blog post exists in English and French. There is an "EN | FR" switch to the same page, French content is edited in its own admin group, and a first French translation of everything is included.

**Architecture:**
- One language type and one route table, in `src/lib/i18n.ts`, drive addresses, the switch, `hreflang` and fixed wording.
- Each page's markup moves from `src/pages/*.astro` into a view, `src/views/*.astro`, that takes `lang`. Thin route files render it at the English address and at the French one.
- Keystatic registers every singleton and collection twice from one schema. The French keys end in `Fr` and are stored under `src/content/fr/`.
- `src/lib/content.ts` reads either tree by `lang`.

**Tech Stack:** Astro 7 (static), Keystatic 0.6 (local mode), Markdoc, Vitest. Map generator: d3-geo, topojson-client, world-atlas, opentype.js.

**Spec:** `docs/superpowers/specs/2026-11-25-bilingual-site-design.md`

## Global Constraints

- English addresses and English content files don't move. Every existing English test keeps passing at every commit.
- French addresses are exactly the spec's table:
  `/fr`, `/fr/mon-parcours`, `/fr/accompagnement`, `/fr/faq`, `/fr/temoignages`, `/fr/conseil`, `/fr/facilitation`, `/fr/blog`, `/fr/blog/<slug>`, `/fr/prendre-rendez-vous`, `/fr/confidentialite`, `/fr/conditions`.
- The switch is the text "EN | FR". There are no flags. The current language is marked with `aria-current="true"` and is not a link.
- Shared settings, stored once in `src/content/settings.yaml`: contact email, default fabric and the social sharing image. English Calendly links stay there too.
- French Calendly links are optional, one per option, in the French settings. An empty French link falls back to the English link, and the booking box then shows "Le calendrier ci-dessous est en anglais."
- French testimonials have the checkbox `translated`, labelled "Translated from English (not yet checked with the client)". While it's ticked, the quote shows "Traduit de l'anglais".
- FAQs and testimonials use the same slug in both languages. A French post links to its English twin through `translationOf`.
- The French side is public straight away: it has the switch, appears in the sitemap and is indexed.
- French text uses formal "vous" and follows Hannah's voice, not a word-for-word rendering.
- The 404 page shows both languages.
- A missing French twin is reported by `npm run check:translations`, never as a build or test failure.
- Commits have no `Co-Authored-By` trailer. It blocks Will's Vercel Hobby deploys.

## Review Focus

1. **A post with no French twin, or a twin that's still a draft.** On that post, the switch must go to `/fr/blog`, never to a 404, and no `hreflang` for the missing twin is printed.
2. **A French quote or FAQ block naming a slug that exists only in English.** The build must fail with the same clear Keystatic-pointing error English uses, naming the French file. It must not silently show the English quote.
3. **Hannah renaming a French FAQ or testimonial in the admin.** The slug must not follow the new name, or every French block referring to it breaks. The French slug fields say so, and a test pins it.
4. **The booking box on `/fr/prendre-rendez-vous?type=X`.** For each option X, it must open the French link when one is set, and the English link plus the note when it's empty. Preselection must work exactly as in English.
5. **Writing in a mixed language.** A French page must contain no English fixed wording. A build test scans each French page's header, footer and buttons for the English dictionary strings.

---

### Task 1: Language core (`i18n.ts`, menu, booking links, dates)

**Files:**
- Create: `src/lib/i18n.ts`
- Modify: `src/lib/nav.ts`, `src/lib/booking.ts`, `src/lib/posts.ts`
- Test: `test/unit/i18n.test.ts`, `test/unit/booking.test.ts`, `test/unit/posts.test.ts`, `test/unit/menu.test.ts`

**Interfaces:**
- Produces:
  - `type Lang = 'en' | 'fr'`
  - `LANGS: readonly Lang[]`
  - `type RouteKey = 'home' | 'story' | 'coaching' | 'faq' | 'reviews' | 'consulting' | 'facilitation' | 'blog' | 'bookACall' | 'privacy' | 'terms'`
  - `ROUTES: Record<RouteKey, Record<Lang, string>>`
  - `pathFor(key: RouteKey, lang: Lang): string`
  - `postPath(slug: string, lang: Lang): string` (`/blog/x` or `/fr/blog/x`)
  - `langFromPath(pathname: string): Lang` (`fr` when the path is `/fr` or starts with `/fr/`)
  - `otherLang(lang: Lang): Lang`
  - `t(lang: Lang): Dictionary`, where `Dictionary` holds every fixed phrase:
    - `skipLink`, `menu`, `bookACall`, `blog`, `contentTba`
    - `notFound: { title, message, home }`
    - `bookingFailed: { message, link }`
    - `englishCalendarNote`, `translatedNote`, `rssDescription`
    - `footer: { privacy, terms }`
  - `NAV` entries gain `labels: Record<Lang, string>` and `route: RouteKey`; `href` is removed
  - `navItems(lang: Lang): { key: NavKey; label: string; href: string }[]`
  - `bookingHref(option, lang: Lang = 'en')`
  - `formatDate(date: Date, lang: Lang = 'en')`

- [ ] **Step 1: Write failing tests**
  - `test/unit/i18n.test.ts`:
    - `pathFor('coaching','fr') === '/fr/accompagnement'`
    - `pathFor('home','fr') === '/fr'`
    - every `ROUTES` English value equals today's address
    - every French value starts with `/fr`
    - `langFromPath('/fr/conseil') === 'fr'`, `langFromPath('/fresh') === 'en'`, `langFromPath('/') === 'en'`
    - every key in `t('en')` has a non-empty value in `t('fr')`, and the French values differ from the English ones except where the word is the same in both (`faq`, `blog`)
  - `booking.test.ts`: `bookingHref('coaching','fr') === '/fr/prendre-rendez-vous?type=coaching'` and `bookingHref('none','fr') === '/fr/prendre-rendez-vous'`
  - `posts.test.ts`: `formatDate(new Date('2026-11-25'),'fr') === '25 novembre 2026'`
  - `menu.test.ts`: `navItems('fr').map(i => i.label)` equals
    `['mon parcours','accompagnement','faq','témoignages','conseil','facilitation','blog','prendre rendez-vous']`
    and every href equals `pathFor(route,'fr')`

- [ ] **Step 2: Run to see them fail.** Run `npx vitest run test/unit`. Expected: FAIL, because `i18n.ts` doesn't exist.

- [ ] **Step 3: Implement.** Update existing callers of `NAV[].href` (only `Header.astro`) to use `navItems('en')` so English output is unchanged. Use `toLocaleDateString('fr-FR', …)` for French dates. The French dictionary values are:
  - `skipLink`: "Aller au contenu"
  - `menu`: "Menu"
  - `bookACall`: "prendre rendez-vous"
  - `contentTba`: "Contenu à venir"
  - `notFound.title`: "Page introuvable"
  - `notFound.message`: "Désolée, cette page n'existe pas ou a été déplacée."
  - `notFound.home`: "Aller à la page d'accueil"
  - `bookingFailed.message`: "Le calendrier de réservation ne s'est pas chargé."
  - `bookingFailed.link`: "L'ouvrir sur Calendly"
  - `englishCalendarNote`: "Le calendrier ci-dessous est en anglais."
  - `translatedNote`: "Traduit de l'anglais"
  - `footer.privacy`: "politique de confidentialité"
  - `footer.terms`: "conditions d'utilisation"
  - `rssDescription`: "Actualités et réflexions de Hannah Gibbin, coach et mentor pour les leaders humanitaires."

  The English values are today's strings, verbatim. The blog's call-to-action box isn't in the dictionary: Task 2 makes it editable in settings.

- [ ] **Step 4: Run** `npm test`. Expected: all pass, with English HTML unchanged.

- [ ] **Step 5: Commit.** Message: `i18n: language, routes and fixed wording for English and French`.

### Task 2: French content in Keystatic and the content loader

**Files:**
- Modify: `keystatic.config.ts`, `src/content.config.ts`, `src/lib/content.ts`, `src/lib/images.ts` (no change expected; the glob already covers `src/assets/**`)
- Create: `scripts/seed-fr.mjs`; the `src/content/fr/**` copies it writes
- Test: `test/unit/keystatic-config.test.ts`, `test/unit/content.test.ts`

**Interfaces:**
- Consumes: `Lang` (Task 1).
- Produces:
  - Keystatic keys `homeFr`, `coachingFr`, `bookACallFr`, `storyFr`, `faqFr`, `reviewsFr`, `consultingFr`, `facilitationFr`, `privacyFr`, `termsFr`, `settingsFr`, `faqsFr`, `testimonialsFr` and `postsFr`. Every French relationship field (quote, FAQ, FAQ page questions) points at `testimonialsFr` or `faqsFr`. `fabric` stays `fabrics`.
  - Astro collection `postsFr` (glob `src/content/fr/posts`), with the `posts` schema plus `translationOf: z.string().nullish()`.
  - `getPage(key, lang = 'en')`, `getTestimonials(lang = 'en')`, `getFaqs(lang = 'en')`
  - `getSettings()` (shared and English, unchanged)
  - `getTextSettings(lang)`, returning `{ bookingFallback, footer, seo, calendly }`. For `'fr'` it reads `settingsFr`, and `calendly` is the French link for each option, or the English one with `fallback: true`.
  - `pageSource(key, lang)` gives `fr/pages/x.yaml` for French.
  - `type BookingLink = { url: string | null; fallback: boolean }`, with `calendly: Record<BookingOption, BookingLink>`.

- [ ] **Step 1: Write failing tests**
  - The config has every `…Fr` key.
  - `testimonialsFr` has a checkbox `translated`.
  - `postsFr` has a relationship `translationOf` to `posts`.
  - In `homeFr`, the quote block's `testimonial` relationship collection is `testimonialsFr`.
  - The French FAQ and testimonial slug fields carry a description saying the file name must not change, so blocks keep working.
  - `getPage('coaching','fr')` reads `src/content/fr/pages/coaching.yaml`.
  - `getTextSettings('fr').calendly.coaching` has `{ url: <English coaching URL>, fallback: true }` when the French link is empty, and `{ url: 'https://calendly.com/x-fr', fallback: false }` when a French link is set. Use a temporary content fixture or pure-function test of `mergeCalendly(en, fr)`, exported.

- [ ] **Step 2: Run to see them fail.** Run `npx vitest run test/unit`. Expected: FAIL.

- [ ] **Step 3: Implement**
  - Refactor `keystatic.config.ts` so each page, `richText`, `insertBlocks` and `photoDir` takes `lang`. French photo folders are `src/assets/content/fr/pages/<folder>`, and French post images go in `src/assets/content/fr/blog` with publicPath `../../../assets/content/fr/blog/`.
  - `settingsFr` holds:
    - `bookingFallback`, `footer` (same fields) and `seo`
    - `blogCta: { text, buttonLabel }`
    - `calendly` (four optional URLs, described as "Leave empty to use the English calendar")
  - Add `blogCta` to the English `settings` too, defaulting to today's wording, so the post call-to-action becomes editable in both languages.
  - Navigation:
    - `English pages`, `English content`: the existing keys
    - `French pages`, `French content`: the `…Fr` keys
    - `Settings`: `settings`, `settingsFr`, `fabrics`
  - `scripts/seed-fr.mjs` copies every English page, `settings` text fields, FAQ, testimonial and post into `src/content/fr/`, unchanged except:
    - testimonials gain `translated: true`
    - posts gain `translationOf: <English slug>`
    - post cover and inline image paths are rebased one folder deeper (`../../` becomes `../../../`)

    Run it once, then commit its output. The script stays for reference.

- [ ] **Step 4: Run** `npm test` and `npm run check`. Expected: pass. The English site is unchanged, and no French routes exist yet.

- [ ] **Step 5: Commit.** Message: `content: French group in Keystatic, seeded with copies of the English content`.

### Task 3: Language-aware layout: header switch, footer, SEO, blocks, booking box

**Files:**
- Modify:
  - `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/Seo.astro`
  - `src/components/TestimonialPanel.astro`, `src/scripts/random-testimonial.ts`
  - `src/components/BookingBox.astro`, `src/scripts/book-a-call.ts`
  - `src/components/Button.astro`, `src/components/Placeholder.astro`
  - `src/lib/rich-text.ts`, `src/lib/rich-text-context.ts`
  - `src/components/blocks/*.astro`
- Test: `test/unit/blocks.test.ts`, `test/unit/rich-text.test.ts`, `test/unit/book-a-call.test.ts`, `test/unit/testimonials.test.ts`

**Interfaces:**
- Consumes: Tasks 1–2.
- Produces:
  - `BaseLayout` props `lang: Lang = 'en'` and `alternates: Partial<Record<Lang, string>>`. A language present in `alternates` gets an `hreflang` link. The switch points at `alternates[other] ?? pathFor('home', other)`. Callers that pass `route: RouteKey` get `alternates` from `ROUTES`.
  - `Header` props `lang`, `current` and `switchHref`.
  - `RichTextContext` gains `lang?: Lang`.
  - `richTextContext(texts, lang = 'en')`
  - `bookCallTag({...}, lang)`
  - `quoteTag(t, lang)` adds `<span class="rt-quote__note">Traduit de l'anglais</span>` when `t.translated`
  - `TestimonialPanel` prop `lang`; its pool JSON carries `translated`
  - `BookingBox` prop `lang` and `calendly: Record<BookingOption, BookingLink>`; each option's button carries `data-fallback="true"` when it falls back, and the script shows the note element for those options
  - Markdoc blocks read `langFromPath(Astro.url.pathname)`

- [ ] **Step 1: Write failing tests**
  - `bookCallTag({ booking: 'coaching' }, 'fr')` links to `/fr/prendre-rendez-vous?type=coaching`.
  - `quoteTag({ …, translated: true }, 'fr')` contains `Traduit de l'anglais`.
  - The same call with `translated: false` doesn't contain the note.
  - `renderRichText` with `lang: 'fr'` and a quote slug missing from the French testimonials throws an error naming `fr/testimonials`.
  - `initBookACall` with an option whose `data-fallback="true"` reveals `[data-english-note]`, and with a French link keeps it hidden. Use the existing jsdom setup in `test/unit/book-a-call.test.ts`.
  - `initRandomTestimonial` with a pool entry `translated: true` shows the note, and with `false` hides it.

- [ ] **Step 2: Run to see them fail.** Run `npx vitest run test/unit`. Expected: FAIL.

- [ ] **Step 3: Implement**
  - `<html lang={lang}>`
  - Skip link, menu label and RSS link (`/fr/rss.xml`) all by `lang`.
  - Header switch markup: `<p class="lang-switch">`, then `<span aria-current="true">EN</span> | <a href={switchHref} lang="fr" hreflang="fr">FR</a>`, mirrored for French.
    - Desktop: placed before the "book a call" item.
    - Phone menu: shown under the list.
    - Style: 0.875rem, matching the menu links. The current language is bold, teal and not a link.
  - Seo:
    - canonical stays the current address
    - `<link rel="alternate" hreflang>` for each entry in `alternates`, plus `x-default` set to the English entry when present
    - `og:locale` is `en_GB` or `fr_FR`
    - the title suffix stays "Hannah Gibbin"
  - Footer: labels from `getTextSettings(lang).footer`; links from `pathFor('privacy'|'terms', lang)`.

- [ ] **Step 4: Run** `npm test`. Expected: pass, with English HTML unchanged except the new switch and `hreflang` lines. Update the shell test's exact-menu assertion to ignore the switch.

- [ ] **Step 5: Commit.** Message: `i18n: EN | FR switch, hreflang, French-aware blocks, testimonials and booking box`.

### Task 4: Page views and French routes

**Files:**
- Create:
  - `src/views/{Home,Coaching,BookACall,Faq,Reviews,Placeholder,BlogIndex,BlogPost,NotFound}.astro`. `Placeholder` replaces `src/layouts/PlaceholderPage.astro`; `BlogPost` takes `post`, `lang` and `twin`.
  - French routes: `src/pages/fr/index.astro`, `fr/mon-parcours.astro`, `fr/accompagnement.astro`, `fr/faq.astro`, `fr/temoignages.astro`, `fr/conseil.astro`, `fr/facilitation.astro`, `fr/prendre-rendez-vous.astro`, `fr/confidentialite.astro`, `fr/conditions.astro`, `fr/blog/index.astro`, `fr/blog/[slug].astro`, `fr/rss.xml.ts`
  - `src/lib/post-twins.ts`
- Modify: every English route file (each becomes `<View lang="en" />`), `src/pages/404.astro`, `astro.config.mjs` (sitemap `serialize` adds `links` alternates from `ROUTES` and the post twins)
- Test: `test/build/i18n.test.ts`, `test/unit/post-twins.test.ts`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: `twinOf(post, lang, enPosts, frPosts): string | null`, the path of the published twin or `null`.
  - An English post's twin is the published French post whose `translationOf` equals its id.
  - A French post's twin is the published English post named by its `translationOf`.

- [ ] **Step 1: Write failing tests**
  - `post-twins.test.ts`: a twin found, the twin missing, the twin a draft, and the twin dated in the future. The last three give `null`.
  - `test/build/i18n.test.ts`:
    - For each `RouteKey`, `page(pathFor(k,'fr'))` has `<html lang="fr"`.
    - Its switch link equals `pathFor(k,'en')`, and its `hreflang="en"` link points there.
    - The English page links back the same way.
    - No French page contains any value of `t('en')` that differs from `t('fr')` (Review Focus 5).
    - Every switch `href` in `dist`, English and French, resolves to an existing `dist` file (Review Focus 1).
    - `/fr/blog` lists only published French posts, and `/fr/rss.xml` has the same items.
    - Each French post's switch goes to its twin, or to `/blog` when the twin is `null`, with no `hreflang` for the missing twin.
    - `404.html` contains both `t('en').notFound.title` and `t('fr').notFound.title`, with links to `/` and `/fr`.
    - `sitemap-0.xml` contains `/fr/accompagnement` with an `xhtml:link` alternate to `/coaching`.

- [ ] **Step 2: Run to see them fail.** Run `npm run test:build`. Expected: FAIL.

- [ ] **Step 3: Implement.** Move each page's markup into its view unchanged, then thread `lang` through:
  - every `getPage`, `getTestimonials`, `getFaqs`, `richTextContext` and `TestimonialPanel` call
  - the "Content TBA" placeholder
  - the post call-to-action, which comes from `getTextSettings(lang).blogCta`
  - the blog list's box, which also comes from `blogCta`
  - the post meta's blog link, which uses `pathFor('blog', lang)`
  - dates, which use `formatDate(date, lang)`

  Page-specific `<style>` blocks move with their markup. `current` menu keys are unchanged.

- [ ] **Step 4: Run** `npm test` and `npm run check`. Expected: all pass, with the English build tests unchanged.

- [ ] **Step 5: Check by eye.** In the dev server, check that `/fr/accompagnement` and `/coaching` look identical apart from the words, at 375px and 1280px.

- [ ] **Step 6: Commit.** Message: `i18n: French routes for every page, blog and RSS; bilingual 404; sitemap alternates`.

### Task 5: Map generator in the project, and the French map

**Files:**
- Create:
  - `scripts/map/make-map.mjs`, copied from `/private/tmp/claude-501/-Users-willjackson--claude-spares-spare-qH1tDV/e75b6fa8-4cdb-4aa3-a278-d2e299f39da5/scratchpad/map/make-map.mjs`. If that path is gone, rebuild it from the English SVG's structure and the spec's description.
  - `src/assets/content/fr/pages/story/work-map.svg`
- Modify: `package.json` (devDependencies `d3-geo@3.1.1`, `topojson-client@3.1.0`, `world-atlas@2.0.2`, `opentype.js@1.3.4`; script `"map": "node scripts/map/make-map.mjs"`), `src/content/fr/pages/story.yaml`
- Test: `test/unit/map.test.ts`

**Interfaces:**
- Produces: `node scripts/map/make-map.mjs <lang> <out.svg> [--phone]`
  - The font path is resolved from `node_modules/@fontsource/poppins`, not an absolute path.
  - The English output is byte-identical to the committed English map.

- [ ] **Step 1: Write the failing test.** `test/unit/map.test.ts` checks:
  - the French SVG exists
  - it has a `<title>` that starts with "Carte"
  - it has no `<text>` elements
  - it has `.desk` and `.phone` label groups
  - the French story text references `/src/assets/content/fr/pages/story/work-map.svg`

- [ ] **Step 2: Run to see it fail.** Run `npx vitest run test/unit/map.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.**
  - Labels as `{ en, fr }`. French names: Bolivie, Équateur, Espagne, Royaume-Uni (phone: "R.-U."), RD Congo, Sierra Leone, Cameroun, Sénégal.
  - French title: "Carte des pays où Hannah a travaillé : de la Bolivie à l'Équateur, de l'Espagne au Royaume-Uni, de la RD Congo à la Sierra Leone, et du Cameroun au Sénégal".
  - Render `--phone` previews and tune the French offsets until no label leaves the frame or covers another.

- [ ] **Step 4: Run** `npm test`. Expected: pass. `npm run map` regenerates the English file with no diff.

- [ ] **Step 5: Commit.** Message: `map: generator in the project; French map on the French story page`.

### Task 6: Translate settings and the ten pages

**Files:**
- Modify: `src/content/fr/settings.yaml`, `src/content/fr/pages/*.yaml`
- Test: `test/unit/translations.test.ts`

- [ ] **Step 1: Write the failing test.** `translations.test.ts` checks that for every French page and settings file, no text field equals its English twin's value, except where the value is the same in both languages (proper names, URLs, image paths, booking option values, `faq`).

- [ ] **Step 2: Run to see it fail.** Run `npx vitest run test/unit/translations.test.ts`. Expected: FAIL, because the seeded copies are English.

- [ ] **Step 3: Translate.** Translate every text field, including SEO titles and descriptions, image descriptions, button labels and book-a-call block text, following the Global Constraints on voice and "vous". Keep Markdoc tags and their attribute names. Translate only the `text` and `buttonLabel` attribute values. Internal links in rich text (`/coaching`) become their French addresses (`/fr/accompagnement`).

- [ ] **Step 4: Run** `npm test`. Expected: pass.

- [ ] **Step 5: Commit.** Message: `content: French translation of settings and pages (draft for Hannah to review)`.

### Task 7: Translate the FAQs and testimonials

**Files:**
- Modify: `src/content/fr/faqs/*.yaml`, `src/content/fr/testimonials/*.yaml`
- Test: extend `test/unit/translations.test.ts`

- [ ] **Step 1: Write the failing test.** Extend the test to cover the FAQs (question and answer) and testimonials (`quote` and `role`). Every French testimonial must have `translated: true`.

- [ ] **Step 2: Run to see it fail.** Expected: FAIL.

- [ ] **Step 3: Translate.** Names stay as they are. Organisation types use the forms francophone humanitarian workers use (for example "ONG internationale"). The file names, which are the slugs, don't change.

- [ ] **Step 4: Run** `npm test`. Expected: pass.

- [ ] **Step 5: Commit.** Message: `content: French translation of FAQs and testimonials (testimonials marked as translated)`.

### Task 8: Translate the blog posts, and the missing-translation report

**Files:**
- Modify: `src/content/fr/posts/*.mdoc` (renamed to French slugs)
- Create: `scripts/check-translations.mjs`
- Modify: `package.json` (script `"check:translations"`)
- Test: extend `test/unit/translations.test.ts`; `test/unit/check-translations.test.ts`

**Interfaces:**
- Produces: `missingTranslations(root: string): string[]`, exported from the script. It returns one line for each English page, FAQ, testimonial or published post with no French twin, in the form `posts/x.mdoc has no French version`. The CLI prints them and always exits 0.

- [ ] **Step 1: Write failing tests**
  - Every French post's title and body differ from its twin.
  - Every French post's `translationOf` names an existing English post.
  - The French post file names are French slugs derived from the French titles.
  - `missingTranslations` on a temporary fixture directory with one untwinned English post returns exactly that line.
  - `missingTranslations` on the real content returns `[]`.

- [ ] **Step 2: Run to see them fail.** Expected: FAIL.

- [ ] **Step 3: Translate and implement.**
  - Translate the title, summary, body and image descriptions. Keep `draft` as it is in English.
  - Rename each file to the slug of its French title.
  - Write the report script.

- [ ] **Step 4: Run** `npm test`, `npm run check` and `npm run check:translations`. Expected: all pass, and the report prints nothing.

- [ ] **Step 5: Commit.** Message: `content: French blog posts; missing-translation report`.
