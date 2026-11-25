# English and French site — design

Date: 2026-11-25
Status: draft for approval
Builds on: `2026-11-24-hannah-gibbin-website-design.md` (this replaces its non-goal "no multilingual content")

## Intent

Hannah lives and works in francophone Africa (Senegal), and much of her audience reads French first. The whole site has to work in both English and French: every page, FAQ, testimonial and blog post. The French side is a full version for her main audience, not a courtesy translation.

Hannah writes and maintains both languages in the admin (Keystatic). To get things started, the builder writes the first French translation of all existing content, and Hannah then reviews and corrects it.

## Goals

- Every page on the site exists in English and in French, with matching content.
- A visitor can switch language at any point and lands on **the same page** in the other language.
- In the admin, Hannah sees two groups, **English** and **French**, each holding the same pages, FAQs, testimonials and blog. A French entry looks exactly like its English twin, just in French.
- French pages have their own addresses with French names, so search engines list them for French searches and people can share French links.
- All existing content is translated into French at the start (a draft for Hannah to review).

## Non-goals

- No third language. Nothing should stop one being added later, but it isn't designed for.
- No automatic translation on the live site. Every French word is written down in a file.
- No language detection. The browser's language setting is ignored.
- No translation of the Keystatic admin itself. Its interface stays in English, and field labels stay in English.

## Anti-goals

- A French visitor landing on English text with no warning, or the switch dropping them on the home page.
- Two different ways of working in the admin. Pages, FAQs, testimonials and posts all work the same way in both languages.
- Fixed wording (menu, buttons, dates) left in English on French pages.

## Decided with Will

- **Arrival:** hannahgibbin.com opens in English. English addresses stay exactly as they are today (`/coaching`, `/blog/...`).
- **French addresses:** under `/fr/`, with French page names (table below).
- **Switch:** the text toggle "EN | FR" in the header, next to the "book a call" button, and in the phone menu. **No flags.** The current language is marked and not a link. The other language is a link to the same page in that language.
- **Admin structure (approach A):** a complete French copy of each page, FAQ, testimonial, settings entry and blog post, grouped under "French" in the admin. Each French entry has the same fields as its English twin.
- **Initial translation:** the builder drafts French for everything that exists, testimonials included. Hannah reviews it. If a client originally wrote in French, Hannah can replace the translation with their own words.
- **Map:** gets a French copy with French country names.

## Approaches considered

1. **A complete French copy of each page in the admin (chosen).** Each page stays an ordinary short form. Blog posts work naturally, since each post is its own document. It's simple to explain to Hannah. Cost: nothing forces the two versions to match. A photo swapped or a quote added on an English page doesn't change the French one until Hannah does it there too. This drift is visible and easy to fix, and it also allows a different photo for a French audience.
2. **Both languages side by side within one page.** The versions can't drift, but every form doubles in length. Keystatic gives a post only one main text, so posts would need approach 1 anyway, leaving two ways of working. Rejected.
3. **Approach 1 with photos and settings shared.** No photo drift, but each page splits into a "words" form and a shared "pictures and settings" form, a third place for Hannah to look. Rejected.

## Addresses

| Page | English | French |
|---|---|---|
| Home | `/` | `/fr` |
| My story | `/story` | `/fr/mon-parcours` |
| Coaching | `/coaching` | `/fr/accompagnement` |
| FAQ | `/faq` | `/fr/faq` |
| Reviews | `/reviews` | `/fr/temoignages` |
| Consulting | `/consulting` | `/fr/conseil` |
| Facilitation | `/facilitation` | `/fr/facilitation` |
| Blog | `/blog` | `/fr/blog` |
| Blog post | `/blog/<english-slug>` | `/fr/blog/<french-slug>` |
| Book a call | `/book-a-call` | `/fr/prendre-rendez-vous` |
| Privacy | `/privacy` | `/fr/confidentialite` |
| Terms | `/terms` | `/fr/conditions` |

The page-name pairs are fixed in code (one table), like the menu is today. The booking preselect keeps the same values in both languages (`?type=coaching`), so book-a-call links in French text use `/fr/prendre-rendez-vous?type=coaching`.

## Content and the admin

- **English content stays where it is** (`src/content/pages/`, `faqs/`, `testimonials/`, `posts/`, `settings.yaml`). This means no migration of English files and no change to Hannah's English edits. *(Builder's call.)*
- **French content lives in a mirror tree:** `src/content/fr/pages/`, `fr/faqs/`, `fr/testimonials/`, `fr/posts/`, `fr/settings.yaml`.
- **One schema, two registrations.** `keystatic.config.ts` defines each singleton and collection once and registers it for both languages. The admin navigation shows "English" and "French" groups with the same items in the same order.
- **Pages, FAQs, testimonials:** a French entry has the same fields as its English twin. FAQs and testimonials use **the same file name (slug) in both languages**, so a quote or FAQ block placed in a page's text (`testimonial="roseline-clarity"`) picks the French entry on French pages with no extra work. Changing a French FAQ's question must not rename its file. The French collections' slug field is labelled to say so.
- **Blog posts:** each French post has its own French title and slug, plus a field **"English version of this post"** (a relationship to the English posts). That pairing drives the switch and the alternate-language links. Draft status is set per language. A post can be published in one language while still a draft in the other.
- **Settings:** the text settings (footer labels, company details, booking fallback message, SEO defaults) get a French copy. **Contact email, default fabric and the social sharing image stay in one shared place**, the existing Site settings, because they aren't words and must never differ. *(Builder's call.)*
- **Booking in French (decided with Will):** Calendly sets the language of its booking screen per event type, so the French settings get **their own optional Calendly links**, one per booking option. Hannah creates French versions of her booking types and pastes their links there. While a French link is empty, that option uses the English link, and the French booking box shows a short note above the calendar: "Le calendrier ci-dessous est en anglais." The site works on day one, and booking becomes fully French option by option as she sets it up.
- **Photos:** French entries start out pointing at the same photo files as the English ones. New photos uploaded on a French entry go to French photo folders (`src/assets/content/fr/...`). Fabrics stay a single shared collection.
- **Rich text blocks:** the quote, book-a-call and FAQ blocks work unchanged in French text. The book-a-call block's link follows the page language.

## The switch

- On a page that exists in both languages, the toggle links to its twin (table above).
- On a blog post, the toggle links to the paired post. If the post has no published twin, it links to the other language's blog list. It never links to a missing page.
- Every page carries `<link rel="alternate" hreflang="en|fr|x-default">` for its twin (x-default = English), `lang="en"` or `lang="fr"` on `<html>`, and its own canonical URL.

## Fixed wording in code

Every piece of interface wording that isn't content gets an English and a French version in one dictionary file. That covers:

- the menu labels
- "book a call", and the booking form's option labels and messages
- the skip link
- "Content TBA"
- the blog's book-a-call box, which also moves into settings or the dictionary
- the page-not-found text
- the footer defaults
- button and form text
- dates, formatted with the language's own conventions (`25 novembre 2026`)

## The 404 page

Vercel serves one `404.html` for every missing address. It shows both languages: the message in English and French, with a link to each home page. *(Builder's call.)*

## SEO, sitemap and RSS

- The sitemap lists both languages, each with its alternate.
- French pages use the French SEO title and description fields.
- An RSS feed per language: `/rss.xml` (English, unchanged) and `/fr/rss.xml`.

## The map

The map gets a second copy with French names: Bolivie, Équateur, Espagne, Royaume-Uni (RU on phones), RD Congo, Sierra Leone, Cameroun, Sénégal. It's generated the same way as the English one: Poppins labels as outlines, phone labels at the larger size. The generator script that drew the English map (d3-geo, world-atlas and opentype.js, currently outside the repo) moves into the project as a dev script with its dependencies as dev dependencies, takes the language as a parameter, and writes both files. Longer French names get their own label placements in both the desktop and phone layers. The French "My story" text references the French file.

## The first translation

- The builder drafts French for every existing English entry: 10 pages, the text settings, 4 FAQs, 11 testimonials, and the published and draft blog posts, plus the fixed wording.
- **Register:** formal "vous" throughout, as is normal for professional services in francophone Africa. *(Builder's call; Hannah may prefer "tu" on the blog.)*
- **Hannah's voice:** warm and direct, following the English, not literal word-for-word. Sector terms are used the way francophone humanitarian workers use them (ONG, humanitaire, coordination). English loan words like "coaching" are kept where French practitioners use them.
- **Goes live straight away (decided with Will).** The French side is public as soon as it's built: switch in the header, in the sitemap, indexed. There's no hidden or preview stage.
- **Translated testimonials say so.** Each French testimonial has a checkbox, "Translated from English (not yet checked with the client)". It's ticked for every testimonial the builder translates. While it's ticked, the quote shows a small note under the name: "Traduit de l'anglais". Hannah unticks it once she has checked the wording, or replaced it with the client's own French.

## Testing

The existing tests keep passing. New tests check:

- every English page has a French twin that builds
- every French page has `lang="fr"`, French menu text and correct alternate links
- the switch on each page and post points at an address that exists
- the quote, FAQ and book-a-call blocks pick French entries on French pages
- a French booking option with no French Calendly link uses the English link and shows the English-calendar note, and one with a link doesn't
- a French testimonial ticked as translated shows "Traduit de l'anglais", and an unticked one doesn't
- the French blog list and French RSS show only published French posts

A "missing translation" check reports, but does not fail the build, when an English page, FAQ, testimonial or published post has no French twin. Hannah publishing in English first must not take the site down.

## Left to the builder

- The exact code structure for routing both languages: shared page components taking a language, with thin route files per language.
- Wording of the admin field descriptions for the French group.
- The exact place in the dictionary versus settings for each fixed phrase, following the existing rule that wording Hannah might change belongs in the admin.
- The order of work, as long as each step leaves the English site working.
