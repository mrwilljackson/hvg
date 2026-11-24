# Hannah Gibbin website — design

Date: 2026-11-24
Status: draft for approval (revised after Will's answers)

## Intent

Replace the holding page at hannahgibbin.com with the full new site for Hannah Gibbin, a coach, facilitator and consultant for humanitarian leaders (particularly women leading in the aid sector). The site's job is to build trust and get visitors to book a discovery call.

Hannah is not a developer but is reasonably capable with tech. Once the site is live she should be able to edit text and photos on existing pages, and add occasional blog posts, much as she would in WordPress, without needing a developer. Will (the developer) builds and maintains the code.

The site is built in Astro for speed and safety and will be hosted on Vercel.

## Goals

- Build the pages from the 1.2 layouts (home, coaching, book a call) and extend the same visual language to the remaining pages.
- Keep all editable content in files separate from the layout ("content-first"), so a CMS can edit it without code changes.
- Run Keystatic in **local mode** now: Will edits content at `localhost:4321/keystatic` while building.
- A simple blog: list page and post pages, posts written in Keystatic.
- Calendly for booking, embedded on the book-a-call page.
- Mobile-first: optimised for phone display and use, then laid out for tablet and desktop.
- Neat, consistent layout on a 960px grid (see "Grid and layout").
- Hannah can add and replace photos on every page and in blog posts through Keystatic.
- Fast and accessible. Photos optimised automatically.

## Non-goals (this phase)

- No GitHub repo or Vercel deployment yet. Will adds the repo once the local site is built.
- No Keystatic GitHub mode or Keystatic Cloud yet. Switching later is a config change (see "Later").
- No page builder: Hannah edits fields within fixed layouts. She doesn't add new pages or rearrange sections.
- No comments, newsletter, search or multilingual content.

## Anti-goals

- Hannah being able to break the design. Fields constrain what she can change.
- Any content hard-coded in page or component files. If wording, a price, a photo or a link lives in code, the CMS can't reach it.
- Adding a database or server-side login to the public site.

## Constraints

- Astro (the existing holding page is Astro 7; Node 22.16.0 pinned in `web/.node-version`).
- Eventual hosting on Vercel. The Hobby plan won't deploy commits from other authors on a private repo and isn't for commercial use, so live editing by Hannah will need Vercel Pro or the repo in her account. That doesn't affect this phase.
- Keystatic must support the Astro version used. **Verify before building.** If Keystatic doesn't yet support Astro 7, use the latest Astro version it does support and note it.
- Content formats Keystatic understands: YAML for page content and data, Markdoc (`.mdoc`) for blog posts.

## Approaches considered

1. **Astro + Keystatic, content in the repo (chosen).** Free, works with Astro, content and code in one repo with full history. Hannah needs a GitHub account (or Keystatic Cloud) once she edits live. Chosen because it's simplest, keeps everything in one place, and runs locally from day one.
2. **Astro + Sanity (hosted CMS).** Friendlier editor and better image cropping, no GitHub for Hannah, but another service, content outside the repo, and roughly a day more setup. Kept as the fallback if GitHub proves a hurdle for Hannah.
3. **WordPress.** Familiar and lets Hannah build pages, but needs ongoing security updates, is slower, costs more to host, and lets edits drift from the design. Rejected: Hannah only needs to edit text and photos.

## Decided

- **New project folder:** `coaching-website/site/`, alongside the existing `web/` holding page. `web/` stays untouched and live until the new site replaces it. *(Will's call to confirm.)*
- **Keystatic local mode** (`storage: { kind: 'local' }`).
- **Content-first structure:**

  ```
  site/src/
    content/
      pages/        home.yaml, coaching.yaml, story.yaml, faq.yaml,
                    reviews.yaml, consulting.yaml, facilitation.yaml,
                    book-a-call.yaml, privacy.yaml, terms.yaml
      settings.yaml nav, footer links, Calendly links, contact email, SEO defaults
      testimonials/ one YAML per quote (quote, name, role, home page feature yes/no, reviews page yes/no)
      posts/        one .mdoc per blog post
    assets/content/ all photos referenced by content files
    components/     design building blocks (no content)
    layouts/        base page layout (header, fabric band, footer)
    pages/          assemble content + components
  keystatic.config.ts
  ```

- **Keystatic editor structure:**
  - *Singletons* (one per page, plus Site settings): fields match that page's sections.
  - *Collections:* Testimonials, Blog posts.
  - Image fields store files in `src/assets/content/` so Astro optimises them.
- **Photos in Keystatic:** every photo on every page is an image field Hannah can replace. Each has alt text (required) and a "focus" choice (centre, top, bottom, left, right) so a photo cropped to a frame keeps the important part, such as her face, in view. Blog posts have a cover photo and can include photos anywhere in the body. Keystatic doesn't crop or edit images itself, so Hannah crops on her computer or phone before uploading; Astro resizes and compresses automatically.
- **Blog:** each post has title, date, summary, cover photo, draft flag and a Markdoc body (headings, bold/italic, links, lists, quotes, inline images). `/blog` lists published posts newest first. `/blog/[slug]` shows a post with a "book a call" panel at the end. Drafts are hidden from the built site. RSS feed at `/rss.xml`.
- **Calendly:** the book-a-call page keeps the layout's heading, intro and "I'm interested in" cards (Coaching, Discovery call, Facilitation, Consulting). Choosing a card shows the matching Calendly inline embed in place of the layout's date picker and time slots. Each card's Calendly URL is a field in Site settings. Until Hannah's Calendly is ready, one placeholder URL is used for all four.
- **Preselecting a booking option:** "book a call" buttons link to `/book-a-call?type=<option>` (`coaching`, `discovery`, `facilitation`, `consulting`). The book-a-call page reads `type` on load, selects the matching card and shows its Calendly embed, and scrolls the box into view. The coaching page's buttons preselect **Coaching**, except the "Not sure which path is right for you?" card, which preselects **Discovery call** *(my call)*. Consulting and Facilitation page buttons preselect their own option. Buttons elsewhere (home, blog, nav) carry no option, and the page then defaults to **Discovery call** *(my call)*. In Keystatic, each "book a call" button has a *Booking option* dropdown (none / coaching / discovery / facilitation / consulting) so Hannah can change it. An unknown `type` is ignored.
- **Book a call form box:** the name, email, phone and goals fields and the "Book your call" / "Reset" buttons are removed. The bordered box keeps its heading ("Use this form to get in touch with Hannah", editable), the four interest cards, and the Calendly embed below them, which updates when a card is chosen. *(Builder-check call.)*
- **Which testimonial shows where:** each testimonial in Keystatic has two checkboxes: *Home page feature* and *Reviews page*.
  - **Home** shows one quote, chosen at random in the browser on each visit from those ticked *Home page feature*.
  - **Reviews** lists every quote ticked *Reviews page*.
  - **Every other page** shows one quote chosen at random from every testimonial *not* ticked *Home page feature* (quotes ticked for reviews are included).
  - Without JavaScript, the first quote in the relevant set shows. If a set is empty, the quote panel is hidden. A quote ticked for both home and reviews appears on both.
- **Show a testimonial (per page):** every page singleton except Reviews has a *Show a testimonial* on/off switch. On by default for home, coaching and book a call; off for the blog list page, the placeholder pages and privacy/terms. When on, the testimonial panel appears in that page's usual position. *(My proposal: confirm.)*
- **Navigation:** story, coaching, faq, reviews, consulting, blog, book a call (highlighted as a button). The "hannah gibbin" wordmark links home. There is no separate "who" page; it is the Story page.
- **Sticky menu:** the header stays fixed to the top of the screen while scrolling. On phones it's a slim bar with the wordmark and a menu button that opens the full menu. *(Mobile behaviour: my call.)*
- **No contact form in this phase.** Calendly collects name, email and goals. The Resend form in `web/` can be ported later if wanted.

## The design

Source of truth for look and layout: `source/1.2 home page.png`, `source/1.2 coaching page.png`, `source/1.2 book a call.png`, and the Sketch files in `source/sketch/` (`hannah sketch 1.2.sketch` is the latest). Fabric pattern artwork is in `source/fabricPhotos/` (to be re-exported as described under "Fabric graphics"). The logo mark is the orange circular "HG" monogram in the footer; source files are in `source/logo-ideas/` and `web/src/assets/`.

Visual language seen in the layouts (take exact values from the Sketch file):
- Headings in teal and navy; body text navy/grey; orange used for buttons, testimonial attributions and the selected state.
- Rounded geometric sans-serif throughout (looks like Poppins; confirm in Sketch).
- A fabric-pattern band at the top under the nav and at the bottom under the footer, with a faint, washed-out version behind the hero. Each page uses a different fabric.
- Thin horizontal rules between sections.

Shared components (each takes content as props, contains none):
- **Header/nav:** fixed to the top. "hannah gibbin" wordmark left; links as listed under Navigation. Mobile: slim bar with a menu button.
- **Fabric band:** decorative strip, fabric chosen per page.
- **Page hero:** large heading (optionally split across two lines/colours, as on home: "Your work matters…" / "So do you."), faint fabric behind.
- **Photo + text:** framed photo with drop shadow beside a lead paragraph, body text and optional button. Photo left or right.
- **Testimonial panel:** large italic quote, orange attribution, fabric strip on the left edge.
- **Card:** heading, optional subheading (e.g. duration), bold lead line, body, optional price line, button ("read more…" or "book a call here"), fabric strip along the bottom.
- **Button:** teal (primary) and orange (secondary) variants.
- **Footer:** HG logo, website address, links to privacy policy, terms of use, registered company details; fabric band below.

Pages:
- **Home** (`/`): per the 1.2 home layout. Hero; photo + intro and "book a call" button; one testimonial; "benefit from my experiences" section with headings and two cards whose "read more" links go to the FAQ page; photo + "Bringing field experience…" text; Consulting and Facilitation cards linking to those pages.
- **Coaching** (`/coaching`): per the 1.2 coaching layout. Hero; photo + intro; four package cards (Leadership coaching partnership, 90-day transition programme, One-off breakthrough session, Not sure which path); testimonial.
- **Book a call** (`/book-a-call`): per the 1.2 layout, with Calendly replacing the date and time selection (see above); testimonial.
- **Story** (`/story`) and **FAQ** (`/faq`): placeholder pages for now: menu, page hero with the title ("My story", "Frequently asked questions"), "Content TBA", footer. Title and body are editable in Keystatic. Layouts to be designed later.
- **Reviews** (`/reviews`): a simple, neat list of the testimonials ticked *Reviews page*, each in the testimonial panel style. Layout to be refined later.
- **Consulting** (`/consulting`) and **Facilitation** (`/facilitation`): placeholder pages like Story and FAQ until copy and layouts exist, but each also has a "book a call" button below the placeholder text, preselecting **Consulting** or **Facilitation** respectively. *(My call: no copy has been supplied.)*
- **Blog** (`/blog`, `/blog/[slug]`): see above.
- **Privacy** (`/privacy`) and **Terms** (`/terms`): simple text pages, placeholder copy.
- **404 page** in the same style.

Content to load in this phase: wording from the 1.2 layouts for home, coaching and book a call; every distinct testimonial from `source/Draft website copy for H.docx` (11 quotes: the 9 in "More testimonials" plus Roseline's "It felt like exhaling." and "There is something powerful about being listened to without agenda…" from the homepage section; shortened "…" duplicates are skipped). Starting ticks:
  - Home page feature: Roseline, "I was really surprised by how much clarity I gained…"
  - Reviews page: Anne, "It feels like my thoughts become more ordered…" and Violette, "I did not expect coaching conversations to have such a positive impact…"
  - Everything else unticked. Other pages draw from all quotes except Roseline's "clarity" quote.

## Fabric graphics

The fabric patterns appear in three ways: full-width bands under the header and above/below the footer, thin strips on the edges of cards and testimonial panels, and a faint wash behind page heroes. More than one fabric is used across the site, and each page can use a different one.

**Artwork format (supplied by Will):**
- One **seamless tile per fabric and colourway**: the pattern repeats without visible joins left-right and top-bottom, so the same tile fills a band of any width (repeat across), a vertical strip (repeat down) and a hero background.
- **PNG, sRGB, no transparency**, about **1200 × 1200px**, drawn at twice the size it will appear on screen (so each tile shows at about 600 × 600 on screen and stays sharp on high-resolution screens). Twice-size is the rule if a fabric needs a different scale.
- **Not SVG.** The current SVGs are traced from photos: 2-8 MB each with up to 30,000 paths, too heavy for a web page. As raster images the same patterns compress to roughly 100-250 KB. SVG is kept for the logo and icons.
- Different colourways (such as the peach version on the coaching layout) are separate tiles.
- Names: `fabric-<number>-<colourway>.png`, for example `fabric-02-teal.png`.

**How the site uses them:**
- Tiles live in `src/assets/fabrics/`. The build turns each into compressed WebP/AVIF through Astro's image pipeline and sets it as a CSS background. No hand-made web versions needed.
- The faint hero wash is the same tile under a semi-transparent layer of the page background colour, not a separate file.
- **Keystatic:** a *Fabrics* collection (name, tile image). *Site settings* picks the default fabric. Each page has an optional *Page fabric* override used for its bands, card and quote strips and hero wash. So Hannah can add a new fabric and assign it to a page without code.
- Band heights and strip widths are fixed in the design (from the Sketch file), not editable.

## Grid and layout

The 1.2 layouts are tidied onto a consistent grid rather than copied pixel for pixel:
- Content sits in a centred 960px container: 12 columns, 24px gutters. Fabric bands and faint hero backgrounds run full width behind it.
- Card pairs take 6 columns each; photo + text sections split 5/7 (or 7/5 when the photo is on the right); testimonial panels and the book-a-call box span 10 columns, centred; hero headings align to the left grid edge.
- Vertical spacing follows one scale (for example 8px steps), with the same gap between every section and the same padding inside every card. Card pairs are equal height with buttons aligned along the bottom.
- Below 960px the container becomes fluid with 20px side margins. On phones every multi-column section stacks to one column (photo above text), cards stack, buttons are full width, tap targets are at least 44px, and body text is at least 16px.

SEO basics: per-page title and description fields in Keystatic, Open Graph image, sitemap, canonical URLs.

## Later (not this phase)

- Create the GitHub repo and push.
- Deploy to Vercel. Point hannahgibbin.com at the new site, replacing `web/`.
- Switch Keystatic to GitHub mode (or Keystatic Cloud). Move to Vercel Pro (or the repo in Hannah's account). Give Hannah access with two-factor authentication on.
- Port the Resend contact form if wanted.

## Left to the builder

- Exact colours and fonts, taken from the Sketch file; exact spacing values and breakpoints within the grid rules above.
- Keystatic field labels and help text, written for Hannah in plain words.
