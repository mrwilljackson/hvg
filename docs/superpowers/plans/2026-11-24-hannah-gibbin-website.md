# Hannah Gibbin Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the new Hannah Gibbin site as a static Astro site in `coaching-website/site/`, with all content editable through Keystatic running locally.

**Architecture:** Content lives in YAML/Markdoc files under `site/src/content/`, edited by Keystatic (local mode, dev server only). Pages read singletons, testimonials, fabrics and settings at build time through the Keystatic reader (one schema, defined once in `keystatic.config.ts`). Blog posts are an Astro content collection so Markdoc bodies and images get Astro rendering and optimisation. Components hold design only and take content as props; small client scripts handle the mobile menu, random testimonial and booking preselect.

**Tech Stack:** Astro 7.4 (static output), `@keystatic/core` 0.6 + `@keystatic/astro` 6 + `@astrojs/react` (React 19, dev only), `@astrojs/markdoc`, `@astrojs/sitemap`, `@astrojs/rss`, `@fontsource/poppins`, Vitest 5 + happy-dom.

**Spec:** `site/docs/superpowers/specs/2026-11-24-hannah-gibbin-website-design.md`

## Global Constraints

- Project root: `coaching-website/site/`. Do not modify `coaching-website/web/`.
- Node `>=22.23.4` (Astro 7.4 engines). Pin in `site/.node-version` as `22.23.4`.
- Keystatic `storage: { kind: 'local' }`. Keystatic and React integrations load only under `astro dev` (`process.argv.includes('dev')`); `astro build` produces a fully static site with no `/keystatic` route.
- No content hard-coded in `src/components/`, `src/layouts/` or `src/pages/`: every visible word, price, link, photo and fabric comes from `src/content/` (the only exceptions are aria labels and the fallback strings named in this plan).
- Content formats: YAML for singletons/collections, `.mdoc` for blog posts.
- Photos: `src/assets/content/pages/`, `src/assets/content/blog/`. Fabrics: `src/assets/fabrics/`. Every image field has required alt text; page photos also have `focus`: `center | top | bottom | left | right` mapped to CSS `object-position`.
- Design tokens (from `source/sketch/hannah sketch 1.2.sketch`): font Poppins 300/400/500/600/700 + 300 italic, self-hosted via `@fontsource/poppins`; `--ink #121425`, `--navy #303879`, `--teal #01b5b8`, `--orange #fb7923`, `--nav-link #85b4c8`, `--card-bg #fafafb`, `--rule #d7d7d7`, `--bg #ffffff`.
- Grid: container max 960px, 12 columns, 24px gutters, centred; below 1000px viewport the container is fluid with 20px side margins. One 8px spacing scale. Section gap and card padding identical everywhere.
- Mobile: single column below 768px, photo above text, full-width buttons, tap targets ≥44px, body text ≥16px.
- Fabric sizes: header/footer bands 48px tall (32px below 768px); card bottom strip 12px; testimonial left strip 16px; hero wash = fabric under `color-mix(in srgb, var(--bg) 88%, transparent)`. Fabric tile shown at 600×600 CSS px (`background-size: 600px`).
- Booking options: `coaching | discovery | facilitation | consulting`. Default when absent or unknown: `discovery`. Button href: `/book-a-call?type=<option>` or `/book-a-call` for none.
- Nav order: story, coaching, faq, reviews, consulting, blog, book a call (button). Wordmark "hannah gibbin" links `/`. Header is `position: sticky; top: 0`.
- Site URL: `https://www.hannahgibbin.com`.
- Git: local repository only, no remote. Commit messages have **no** `Co-Authored-By` trailer (it blocks Will's Vercel Hobby deploys).

## Review Focus

1. **Testimonial pools empty or tiny** (no quote ticked for home; every quote ticked for home): the panel must be hidden, not render an empty box or throw. → tests in Task 6.
2. **Booking `type` param junk** (`?type=COACHING`, `?type=foo`, `?type=`): lowercase match only known options, otherwise Discovery call; never a blank calendar. → tests in Task 9.
3. **Calendly URL not set yet** for an option: show the fallback message instead of an empty iframe. → tests in Task 9.
4. **Photo or fabric path in content that doesn't exist** (Hannah deletes a file): build fails with a message naming the YAML file and path, not a cryptic Vite error. → test in Task 2.
5. **Draft blog posts and future-dated posts** leaking into `/blog`, RSS or sitemap. → tests in Task 11.

---

## File Structure

```
site/
  .node-version  package.json  astro.config.mjs  tsconfig.json  vitest.config.ts
  keystatic.config.ts                  all Keystatic fields (single source of truth)
  src/
    content.config.ts                  Astro collection: posts only
    content/
      settings.yaml  pages/*.yaml  testimonials/*.yaml  fabrics/*.yaml  posts/*.mdoc
    assets/content/pages/  assets/content/blog/  assets/fabrics/  assets/logo/
    lib/
      content.ts        reader wrappers: getSettings(), getPage(slug), getTestimonials(), getFabric(slug)
      images.ts         resolveImage(path, source): ImageMetadata
      booking.ts        BookingOption, BOOKING_OPTIONS, bookingHref(), parseBookingType()
      testimonials.ts   testimonialPools(), pickRandom()
      fabric.ts         fabricStyle(fabric): Promise<string>  (CSS custom properties)
      posts.ts          publishedPosts()
    scripts/
      menu.ts  random-testimonial.ts  book-a-call.ts     (client scripts, take a root element)
    styles/ tokens.css  global.css  grid.css
    layouts/ BaseLayout.astro
    components/ Header, Footer, FabricBand, Hero, PhotoText, Card, Button,
                TestimonialPanel, Seo, Placeholder, BookingBox (.astro)
    pages/ index, coaching, book-a-call, story, faq, reviews, consulting,
           facilitation, privacy, terms, 404, blog/index, blog/[slug], rss.xml.ts
  test/
    unit/*.test.ts      pure logic + client scripts (happy-dom)
    build/*.test.ts     assertions on built HTML in dist/ (run after astro build)
```

Scripts in `package.json`: `dev` = `astro dev`, `build` = `astro build`, `test:unit` = `vitest run test/unit`, `test:build` = `astro build && vitest run test/build`, `test` = `npm run test:unit && npm run test:build`.

---

### Task 1: Project scaffold, tokens, fonts and grid

**Files:**
- Create: `site/.node-version`, `site/package.json`, `site/astro.config.mjs`, `site/tsconfig.json`, `site/vitest.config.ts`, `site/.gitignore`, `site/src/styles/{tokens,global,grid}.css`, `site/src/pages/index.astro` (temporary), `site/test/build/smoke.test.ts`

**Interfaces:**
- Produces: CSS custom properties from Global Constraints in `tokens.css`; classes `.container`, `.grid`, `.col-{n}` (n = 1–12), `.col-md-{n}`; `--space-{1..12}` = n × 8px.

- [ ] **Step 1:** Check `node -v` ≥ 22.23.4. The shell currently has v20.18.3 and no version manager was found. **If not satisfied, stop and ask Will how he wants Node 22 installed.** Do not install it unasked.
- [ ] **Step 2:** `git init` in `site/` (the existing `docs/` is the first commit). Install the Tech Stack packages at the versions listed. `astro.config.mjs`: `site: 'https://www.hannahgibbin.com'`, integrations `markdoc()`, `sitemap()`, plus `react()` and `keystatic()` only when `process.argv.includes('dev')`.
- [ ] **Step 3: Write the failing test** `test/build/smoke.test.ts`: `dist/index.html` exists, contains `<html lang="en">`, and `dist/keystatic` does not exist.
- [ ] **Step 4:** Run `npm run test:build`. Expected: FAIL (no index page yet / no dist).
- [ ] **Step 5:** Add tokens, `global.css` (Poppins imports, base type: body 16px/1.6 `--ink`, headings Poppins 600 `--navy`, hero headings Poppins 500 `--teal`), `grid.css`, and a temporary `index.astro` that imports them.
- [ ] **Step 6:** Run `npm run test:build`. Expected: PASS.
- [ ] **Step 7:** Commit `chore: scaffold Astro site with tokens, fonts and grid`.

### Task 2: Keystatic content model, reader and image resolution

**Files:**
- Create: `site/keystatic.config.ts`, `site/src/lib/content.ts`, `site/src/lib/images.ts`, `site/src/content.config.ts`, `site/test/unit/images.test.ts`, `site/test/unit/content.test.ts`, minimal fixture content (`settings.yaml`, `pages/home.yaml`, one testimonial, one fabric)

**Interfaces:**
- Produces:
  - Keystatic singletons: `settings` (`src/content/settings`), and pages `home, coaching, bookACall, story, faq, reviews, consulting, facilitation, privacy, terms` (`src/content/pages/<kebab-slug>`), YAML.
  - Shared field groups (define once as functions in `keystatic.config.ts`): `photo()` = `{ image, alt (required), focus }`; `button()` = `{ label, href (optional), booking: select none|coaching|discovery|facilitation|consulting }`; `seo()` = `{ title, description }`; every page also has `fabric` (relationship to `fabrics`, optional) and, except `reviews`, `showTestimonial` (checkbox).
  - Collections: `testimonials` (`src/content/testimonials/*`: `quote`, `name`, `role`, `homeFeature` checkbox, `reviewsPage` checkbox, slug from name + short quote); `fabrics` (`src/content/fabrics/*`: `name`, `tile` image → `src/assets/fabrics/`); `posts` (`src/content/posts/*`, `.mdoc`, fields `title, date, summary, cover (image + alt), draft`, Markdoc body with images → `src/assets/content/blog/`, publicPath `../../assets/content/blog/`).
  - `settings` fields: `nav` is fixed in code from Global Constraints, so settings holds `defaultFabric`, `calendly: { coaching, discovery, facilitation, consulting }` (URLs, optional), `bookingFallback` (text), `contactEmail`, `footer: { websiteLabel, privacyLabel, termsLabel, companyDetails }`, `seo()` defaults, `ogImage` photo.
  - Page-specific singleton fields: `home` = `seo, heroLine1, heroLine2, intro: { photo, lead, body, button }, benefits: { heading, lines[] }, cards[2]: { heading, body, button }, experience: { photo, heading, body (multiline), button }, services[2]: { heading, body, button }`; `coaching` = `seo, heroHeading, intro: { photo, lead, body }, packages[]: { heading, subheading, lead, body, price, button }`; `bookACall` = `seo, heroHeading, boxHeading, options[4]: { option, label, sublabel }`; `story/faq/consulting/facilitation/privacy/terms` = `seo, heroHeading, body (multiline, default "Content TBA")`, consulting and facilitation add `button`; `reviews` = `seo, heroHeading, intro`.
  - `getSettings(): Promise<Settings>`, `getPage<K extends PageKey>(key: K): Promise<PageData[K]>`, `getTestimonials(): Promise<Testimonial[]>` (each with `slug`), `getFabric(slug?: string): Promise<Fabric>` (falls back to `settings.defaultFabric`) in `src/lib/content.ts`, all via `createReader(process.cwd(), config)`. Throw `Error("Missing content: <path>")` when a singleton file is absent.
  - `resolveImage(path: string, source: string): ImageMetadata` in `src/lib/images.ts`, backed by `import.meta.glob('/src/assets/**/*.{jpg,jpeg,png,webp,avif}', { eager: true })`.
  - Astro collection `posts` in `content.config.ts`: glob loader `**/*.mdoc` in `./src/content/posts`, schema using `image()` for `cover.image`.

- [ ] **Step 1: Write failing tests.** `images.test.ts`: `resolveImage('/src/assets/content/pages/<fixture>.jpg', 'pages/home.yaml')` returns an object with numeric `width`; `resolveImage('/src/assets/content/pages/missing.jpg', 'pages/home.yaml')` throws an error whose message contains both `missing.jpg` and `pages/home.yaml`. `content.test.ts`: `getPage('home')` returns `heroLine1` from the fixture; `getFabric()` with no slug returns the settings default.
- [ ] **Step 2:** Run `npm run test:unit`. Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement `keystatic.config.ts`, `content.ts`, `images.ts`, `content.config.ts` per Interfaces. Field labels and descriptions are written for Hannah in plain words (e.g. focus: "Which part of the photo must stay visible when it's cropped").
- [ ] **Step 4:** Run `npm run test:unit`. Expected: PASS.
- [ ] **Step 5:** Run `npm run dev`, open `http://localhost:4321/keystatic` in the built-in browser, and confirm every singleton and collection opens and that saving the home page writes `src/content/pages/home.yaml`. If Keystatic's routes fail without an adapter, add `@astrojs/node` in dev only and note it.
- [ ] **Step 6:** Commit `feat: Keystatic content model and content helpers`.

### Task 3: Seed content and assets

**Files:**
- Create: all `src/content/**` YAML, 11 testimonial files, fabric entries and tiles, photos in `src/assets/content/pages/`, logo SVG in `src/assets/logo/`
- Test: `site/test/unit/seed.test.ts`

**Interfaces:**
- Consumes: Task 2 schema.

- [ ] **Step 1: Write the failing test** `seed.test.ts`: `getTestimonials()` has length 11; exactly one has `homeFeature` and its quote starts `"I was really surprised by how much clarity"`; exactly two have `reviewsPage` (Anne "It feels like my thoughts become more ordered", Violette "I did not expect coaching conversations"); every page key loads; `getPage('coaching').packages` has 4 entries with headings `Leadership coaching partnership`, `90-day leadership transition programme`, `One-off leadership breakthrough session`, `Not sure which path is right for you?`; the first three packages have `button.booking === 'coaching'` and the fourth `'discovery'`; `consulting.button.booking === 'consulting'`, `facilitation.button.booking === 'facilitation'`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Write content:
  - Testimonials: the 11 distinct quotes from `source/Draft website copy for H.docx` (the 9 under "MORE TESTIMONIALS" plus Roseline's "It felt like exhaling." and "There is something powerful about being listened to without agenda — it really helps thoughts untangle themselves."), verbatim, with attributions as in the doc. Ticks as the test states.
  - Home, coaching and book-a-call wording transcribed verbatim from `source/1.2 home page.png`, `source/1.2 coaching page.png`, `source/1.2 book a call.png`. Card "read more …" buttons on home link to `/faq`; Consulting/Facilitation cards link to `/consulting` and `/facilitation`.
  - Story, FAQ, consulting, facilitation, privacy, terms: hero headings "My story", "Frequently asked questions", "Consulting", "Facilitation", "Privacy policy", "Terms of use"; body "Content TBA".
  - Book a call `boxHeading`: "Use this form to get in touch with Hannah:"; options: Coaching; Discovery call / "work out what I need"; Facilitation; Consulting. Settings: Calendly URLs empty; `bookingFallback`: "Online booking is opening soon. In the meantime, please email Hannah." `contactEmail`: empty (Will fills in).
  - Photos: choose from `coaching-website/official photos/` to match the three layouts by eye (desk/writing portrait for home intro, standing garden portrait for home "Bringing field experience", seated gesturing portrait for coaching). Resize with `sips -Z 2400` into `src/assets/content/pages/` with descriptive names; write alt text.
  - Fabrics: until Will supplies PNG tiles, create entries from `source/fabricPhotos/fabric photos/fabric-0{2..7}.jpeg` (copied as `fabric-0N-temp.jpeg`). Default fabric: the one nearest the home layout's top band. Assign coaching and book-a-call the fabrics nearest their layouts.
  - Logo: export the orange HG monogram from `web/src/assets/hg-logo@2x.png` as-is (PNG) until an SVG exists.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit `content: seed pages, testimonials, photos and fabrics`.

### Task 4: Layout shell: header, footer, fabric bands

**Files:**
- Create: `src/layouts/BaseLayout.astro`, `src/components/{Header,Footer,FabricBand,Seo}.astro`, `src/lib/fabric.ts`, `src/scripts/menu.ts`
- Test: `test/unit/menu.test.ts`, `test/build/shell.test.ts`

**Interfaces:**
- Consumes: `getSettings`, `getFabric`, `resolveImage`.
- Produces: `<BaseLayout seo={{title, description}} fabric={slug?} current="coaching">`, where `current` is the nav key to mark `aria-current="page"`. `fabricStyle(fabric): Promise<string>` returns `--fabric:url(<webp>)` using `getImage({ src, format: 'webp', width: 1200 })`. `initMenu(root: HTMLElement): void`.

- [ ] **Step 1: Write failing tests.** `menu.test.ts` (happy-dom): after `initMenu`, clicking the toggle sets `aria-expanded="true"` and shows the nav; Escape closes it and returns focus to the toggle. `shell.test.ts` (on `dist/index.html`): nav link texts in exactly the Global Constraints order; no nav link carries `aria-current` on the home page (Task 8's test checks the coaching link carries `aria-current="page"` on `/coaching`); the header element has class `site-header` and `global.css` contains `.site-header` with `position: sticky`; the body's inline style contains `--fabric:url(`; footer contains links to `/privacy` and `/terms`.
- [ ] **Step 2:** Run tests. Expected: FAIL.
- [ ] **Step 3:** Implement. Header: wordmark left, links right at ≥768px; slim bar + menu button below 768px. Footer: logo, website label, privacy, terms, company details, bottom band. Bands use `background: var(--fabric) repeat-x; background-size: 600px`. `Seo.astro` outputs title (`<page title> | Hannah Gibbin`), meta description, canonical, Open Graph tags with the settings OG image.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5:** Commit `feat: base layout with sticky header, footer and fabric bands`.

### Task 5: Shared components and booking links

**Files:**
- Create: `src/lib/booking.ts`, `src/components/{Button,Hero,PhotoText,Card,TestimonialPanel,Placeholder}.astro`
- Test: `test/unit/booking.test.ts`

**Interfaces:**
- Produces: `type BookingOption = 'coaching'|'discovery'|'facilitation'|'consulting'`; `BOOKING_OPTIONS: readonly BookingOption[]`; `bookingHref(option: BookingOption | 'none' | undefined): string`; `parseBookingType(search: string): BookingOption`. Components: `Button {button, variant: 'teal'|'orange'}` (href = `button.href` if set, else `bookingHref(button.booking)`); `Hero {line1, line2?}`; `PhotoText {photo, side: 'left'|'right', lead?, body, button?}` (5/7 split); `Card {heading, subheading?, lead?, body, price?, button}` (fabric strip bottom, buttons aligned to card bottom); `TestimonialPanel {testimonial?, pool?: Testimonial[]}` (fabric strip left; see Task 6); `Placeholder {heading, body, button?}`.

- [ ] **Step 1: Write failing tests** `booking.test.ts`: `bookingHref('coaching') === '/book-a-call?type=coaching'`; `bookingHref('none') === '/book-a-call'`; `bookingHref(undefined) === '/book-a-call'`; `parseBookingType('?type=facilitation') === 'facilitation'`; `parseBookingType('?type=COACHING') === 'coaching'`; `parseBookingType('?type=foo') === 'discovery'`; `parseBookingType('?type=') === 'discovery'`; `parseBookingType('') === 'discovery'`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `booking.ts` and the components per Interfaces and Global Constraints (photos via `<Image>` with `object-position` from `focus`, `sizes` set to the 5-column width).
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: shared components and booking links`.

### Task 6: Testimonial selection

**Files:**
- Create: `src/lib/testimonials.ts`, `src/scripts/random-testimonial.ts`; Modify: `src/components/TestimonialPanel.astro`
- Test: `test/unit/testimonials.test.ts`

**Interfaces:**
- Produces: `testimonialPools(all: Testimonial[]): { home: Testimonial[]; reviews: Testimonial[]; other: Testimonial[] }` (home = `homeFeature`; reviews = `reviewsPage`; other = all where `!homeFeature`). `pickRandom<T>(items: T[], rand?: () => number): T | undefined`. `TestimonialPanel` with `pool`: server-renders `pool[0]`, embeds the pool as JSON in a `<script type="application/json">`, and `initRandomTestimonial(root: HTMLElement, rand?)` swaps in a random pick on load. Empty pool or `showTestimonial: false` → renders nothing.

- [ ] **Step 1: Write failing tests.** Pools: with fixtures A(home), B(reviews), C(home+reviews), D(none): `home` = [A, C], `reviews` = [B, C], `other` = [B, D]. `pickRandom([], …)` is `undefined`. `pickRandom([x,y,z], () => 0.99)` is `z`. happy-dom: `initRandomTestimonial` with `rand = () => 0.99` and a 3-item pool shows the third quote's text and name; with a 1-item pool it leaves the server-rendered quote unchanged; with all testimonials ticked home, `other` is empty.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: random testimonial selection by pool`.

### Task 7: Home page

**Files:** Modify: `src/pages/index.astro`. Test: `test/build/home.test.ts`

**Interfaces:** Consumes `getPage('home')`, `getTestimonials`, `testimonialPools`, components from Task 5.

- [ ] **Step 1: Write the failing test.** `dist/index.html`: contains "Your work matters…" and "So do you."; contains the clarity quote and no other testimonial text in server HTML; the embedded pool JSON has exactly one entry; contains two "read more" links to `/faq` and links to `/consulting` and `/facilitation`; the intro button href is `/book-a-call`.
- [ ] **Step 2:** Run `npm run test:build`. Expected: FAIL.
- [ ] **Step 3:** Build the page in layout order (spec "Pages → Home"), using the home pool when `showTestimonial` is on.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: home page`.

### Task 8: Coaching page

**Files:** Create: `src/pages/coaching.astro`. Test: `test/build/coaching.test.ts`

- [ ] **Step 1: Write the failing test.** `dist/coaching/index.html`: heading "Tailored Coaching for Sustainable Leadership"; the nav's coaching link has `aria-current="page"`; the page's inline `--fabric` differs from the home page's when a different fabric is assigned; four cards in seeded order; exactly three links to `/book-a-call?type=coaching` and one to `/book-a-call?type=discovery`; testimonial pool JSON has 10 entries and excludes the clarity quote.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Build the page: hero, PhotoText (photo right), 2×2 cards (`col-md-6`), testimonial panel with the `other` pool.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: coaching page`.

### Task 9: Book a call page with Calendly

**Files:** Create: `src/pages/book-a-call.astro`, `src/components/BookingBox.astro`, `src/scripts/book-a-call.ts`. Test: `test/unit/book-a-call.test.ts`, `test/build/book-a-call.test.ts`

**Interfaces:**
- Consumes: `parseBookingType`, `BOOKING_OPTIONS`, settings `calendly` and `bookingFallback`.
- Produces: `initBookACall(root: HTMLElement, search: string, embed: (url: string, el: HTMLElement) => void): void`. The cards are `<button type="button" role="radio" aria-checked data-option="…" data-url="…">` inside `role="radiogroup"`. Selecting a card sets `aria-checked`, applies the orange selected style, and calls `embed(url, container)`. With an empty `data-url` it shows the fallback text plus a `mailto:` link to `contactEmail` (link omitted if empty). On load with a `type` param, it scrolls the box into view. The real `embed` loads `https://assets.calendly.com/assets/external/widget.js` once and calls `Calendly.initInlineWidget({ url, parentElement })`.

- [ ] **Step 1: Write failing tests.** Unit (happy-dom, spy `embed`): search `?type=coaching` checks the Coaching card and calls `embed` with the coaching URL; search `''` checks Discovery call; search `?type=nope` checks Discovery call; clicking Facilitation unchecks Discovery and calls `embed` with the facilitation URL; with an empty URL, `embed` is not called and the fallback text is visible; arrow keys move selection within the radiogroup. Build: `dist/book-a-call/index.html` has 4 cards with `role="radio"` and labels Coaching, Discovery call, Facilitation, Consulting; it has no `<input>` elements and no "Reset" button.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement page (hero, bordered box spanning 10 columns with heading, 2×2 cards on desktop / 1 column on mobile, embed container, testimonial `other` pool).
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: book a call page with Calendly and preselect`.

### Task 10: Reviews, placeholder pages and 404

**Files:** Create: `src/pages/{reviews,story,faq,consulting,facilitation,privacy,terms,404}.astro`. Test: `test/build/pages.test.ts`

- [ ] **Step 1: Write the failing test.** Each placeholder page contains its hero heading and "Content TBA"; `consulting` links to `/book-a-call?type=consulting` and `facilitation` to `/book-a-call?type=facilitation`; `dist/reviews/index.html` contains Anne's and Violette's quotes and not the clarity quote (unless ticked for reviews); `dist/404.html` exists and links home.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with `Placeholder` and `TestimonialPanel` (one static panel per reviews testimonial).
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: reviews, placeholder pages and 404`.

### Task 11: Blog

**Files:** Create: `src/lib/posts.ts`, `src/pages/blog/index.astro`, `src/pages/blog/[slug].astro`, `src/pages/rss.xml.ts`, two sample posts in `src/content/posts/` (one `draft: true`, one published with a cover and an inline image). Test: `test/unit/posts.test.ts`, `test/build/blog.test.ts`

**Interfaces:** `publishedPosts(posts, now = new Date()): Post[]` excludes `draft` and posts dated after `now`, sorted newest first.

- [ ] **Step 1: Write failing tests.** Unit: drafts and future-dated posts excluded; order newest first. Build: `/blog/` lists the published sample only; the draft's slug has no page in `dist/blog/`; `rss.xml` and `sitemap-0.xml` don't mention the draft; the post page has an optimised `<img>` (`/_astro/` src) for the inline image and a book-a-call link at the end.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. List cards show cover, title, date (`24 November 2026` format, `en-GB`), summary.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: blog with list, posts and RSS`.

### Task 12: Final verification

- [ ] **Step 1:** `npm test`. Expected: all pass.
- [ ] **Step 2:** `npm run dev`. In the built-in browser at 375×812, 768×1024 and 1280×800, check every page: no horizontal scroll; header stays visible while scrolling; mobile menu opens and closes; columns stack on phones; card pairs equal height with aligned buttons; fabric bands fill the width. Take screenshots of home, coaching and book a call at 375 and 1280 for Will.
- [ ] **Step 3:** In Keystatic: change the home hero text, replace a photo, tick a second home testimonial, create and publish a blog post with an image. Confirm each shows on the dev site. Revert the test edits.
- [ ] **Step 4:** `npm run build && npx astro preview`: check `/book-a-call?type=coaching` preselects Coaching and that page weight for home is under 1 MB (built-in browser network panel).
- [ ] **Step 5:** Commit any fixes. Summarise for Will what still needs his input: Calendly URLs, contact email, PNG fabric tiles, logo SVG, Node version.
