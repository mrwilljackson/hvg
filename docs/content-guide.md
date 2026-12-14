# Content guide

This guide lists everything that can be edited in the Sanity Studio and shows where each item appears on the website. The Studio's field labels are quoted exactly, so you can match them on screen.

For setup, deploys and webhooks, see [sanity.md](sanity.md). For addresses and sign-ins, see [access.md](access.md).

## How editing works

- The site is static. It reads the published content from Sanity each time it builds. A published change shows once Vercel has rebuilt the site, which usually takes a few minutes.
- Drafts never appear on the site. Only published documents do.
- English and French content are separate documents. Editing an English page never changes the French one, and the other way round.
- If content breaks a rule the site depends on, the build stops and the live site stays as it was. For example, a page that points at an FAQ that was deleted. The Vercel build log names the document and the field.

## The Studio menu

| Menu group | What it holds |
|---|---|
| English pages | One document per page: Home, Coaching, Book a call, Story, FAQ, Reviews, Consulting, Facilitation, Privacy policy, Terms of use, Legal notice |
| English content | Lists: FAQs, Reviews, Blog posts |
| French pages | The same eleven pages, in French |
| French content | FAQs, Reviews and Blog posts in French |
| Settings | Site settings, French settings, Fabrics |

Pages and settings each exist exactly once per language. They can't be created or deleted, only edited. FAQs, reviews, blog posts and fabrics are lists: you can add and delete them freely. A new item takes the language of the menu group it was created in.

## Page addresses

| Page | English | French |
|---|---|---|
| Home | `/` | `/fr` |
| Story | `/story` | `/fr/mon-parcours` |
| Coaching | `/coaching` | `/fr/accompagnement` |
| FAQ | `/faq` | `/fr/faq` |
| Reviews | `/reviews` | `/fr/temoignages` |
| Consulting | `/consulting` | `/fr/conseil` |
| Facilitation | `/facilitation` | `/fr/facilitation` |
| Blog | `/blog` | `/fr/blog` |
| A blog post | `/blog/<file name>` | `/fr/blog/<file name>` |
| Book a call | `/book-a-call` | `/fr/prendre-rendez-vous` |
| Privacy policy | `/privacy` | `/fr/confidentialite` |
| Terms of use | `/terms` | `/fr/conditions` |
| Legal notice | `/legal-notice` | `/fr/mentions-legales` |

Addresses are fixed in the code and can't be changed in the Studio.

## Fields shared by many pages

### Search engines

Every page has a "Search engines" group.

- **Page title (browser tab and Google).** Shown in the browser tab and in search results as `<title> | Hannah Gibbin`. If it's empty, the site uses the default title from Site settings (or French settings).
- **Short description for Google.** The snippet under the title in search results and in link previews. If it's empty, the site uses the default description from settings.

### Page fabric

The fabric is the patterned textile used for the coloured bands, strips and washes on a page. Pick one from the Fabrics list. If it's empty, the page uses the "Default fabric" from Site settings.

### Show a review on this page

When ticked, the page shows one quote, picked at random each time someone loads the page.

- On the Home page, the quote comes from reviews ticked "Home page feature".
- On every other page, it comes from reviews that are **not** ticked "Home page feature".

Nothing shows if the matching list is empty. The Reviews page doesn't have this option, because it lists quotes itself.

### Page heading

The large heading at the top of the page. It's required.

### Photos

Every photo needs a "Description of the photo". Screen readers read it out, and it shows if the image fails to load. Click the photo to set the hotspot, the part of the photo that should stay in view when the site crops it to fit a layout.

Every photo shown on the site also has an optional **"Photo credit"** ("Cover photo credit" on a blog post). Whatever is typed there shows in small grey text under the photo, e.g. "© Jane Doe" or "Photo: Jane Doe / UNICEF", and screen readers read it as the photo's caption. Leave it empty for Hannah's own or commissioned photos: nothing is shown and the photo looks as it always has. English and French pages each have their own credit, so add it in both. Blog cards on the blog page don't show credits; the post itself does.

### Buttons

A button has three fields:

- **Button text** (required).
- **Link (optional).** A page on the site such as `/faq` or `/consulting`, or a full web address. Leave it empty to make a "book a call" button that goes to the Book a call page.
- **Booking option.** For a "book a call" button only: which option is already selected when the Book a call page opens (Coaching, Discovery call, Facilitation or Consulting). "None" opens on Discovery call.

### Rich text

Longer text fields (Story, Consulting, Facilitation, Privacy, Terms, the FAQ introduction, FAQ answers and blog posts) use a rich-text editor. It offers:

- Styles: Normal, Heading, Subheading and Quote.
- Bold and italic.
- Bulleted and numbered lists.
- Links. Use `/faq` for a page on the site or a full address such as `https://example.com`.

You can also insert these blocks between paragraphs:

| Block | What it shows |
|---|---|
| Divider | A horizontal line |
| Photo | A photo at full width, never cropped. It has a required description, an optional "Tooltip" (shown on hover on pages but not in blog posts) and an optional "Photo credit" shown under it. |
| Quote | One review, picked from the list in the same language, in the quote-panel style |
| Book a call box | A line of text and a "book a call" button. If "Button text" is empty, the button says "book a call here", or "prendre rendez-vous" in French. |
| FAQ | One FAQ's question and answer, picked from the list in the same language. Not offered inside an FAQ answer. |

Quote and FAQ blocks only offer items in the same language as the document. Create the review or FAQ first, then insert it.

## Pages

### Home

| Field | Where it appears |
|---|---|
| Heading, first line / Heading, second line | The large headline at the top, over two lines |
| Introduction: Photo, Opening paragraph (bold), Text, Button | The first block under the headline: the photo on the left, the bold paragraph, the text and a button |
| Show a review on this page | A quote from the "Home page feature" reviews, under the introduction |
| Field experience section: Photo, Heading, Opening paragraph, Text, Button | A panel under the review. The heading runs across the top of the whole panel; below it, the text is on the left and the photo on the right, level with the opening paragraph. The book a call box from Site settings follows it. |
| Cards under the field experience section | Orange cards in pairs, under the field experience panel. Each has a heading, text and a button. |
| Consulting and facilitation cards | Large orange cards in pairs, under the other cards |
| Latest blog posts section: Heading | A centred heading, such as "Benefit from my experiences", above a box listing the titles of the three newest blog posts. Each title is a link to its post, with Hannah's orange cursor icon as its bullet. Under them, an orange "See all blog posts" button goes to the blog page. The site fills in the posts by itself: a newly published post appears at the next rebuild, and an unpublished one drops out. With no posts, the section is hidden. This is the last section on the page, just above the footer. |

### Coaching

| Field | Where it appears |
|---|---|
| Page heading | The headline |
| Introduction: Photo, Opening paragraph (bold), Text | The first block, with the photo on the right |
| Coaching packages | Cards in pairs. Each has a Heading, a Length (for example "6 or 12 months"), an Opening line (bold), Text, Price and a Button. |
| Show a review on this page | A quote under the packages |

### Book a call

| Field | Where it appears |
|---|---|
| Page heading | The headline |
| Heading inside the booking box | The heading at the top of the white booking box |
| Label above the options | The small label above the option buttons |
| Booking options | One button per option, in the order listed. Each has a Booking option (which Cal.com link it opens), a Title and Small text under the title. |
| Show a review on this page | A quote under the booking box |

The booking box loads the Cal.com calendar for the selected option. The calendar links come from Site settings (English) or French settings (French). If a link is missing, the box shows "Message when a booking link is missing", followed by the "Contact email" from Site settings. If the calendar fails to load, the box shows a link to open the booking page on Cal.com instead.

To get a link, open the event type in Cal.com and use Copy link. It looks like `https://cal.com/your-name/discovery-call`. The Studio refuses a link that isn't a Cal.com one. The calendar on the site takes the site's teal colour. It carries Cal.com's branding, which only a paid Cal.com plan removes.

A link to this page can pre-select an option, such as `/book-a-call?type=coaching`. Buttons do this through their "Booking option" field.

### FAQ

| Field | Where it appears |
|---|---|
| Page heading | The headline |
| Introduction (optional) | Rich text above the questions |
| Questions on this page | The questions shown, in the order listed. Pick them from the FAQs list and drag to reorder. An FAQ that isn't picked here doesn't appear on this page. |
| Show a review on this page | A quote at the end |

The questions also go to Google as structured FAQ data, so they can appear as expandable answers in search results.

### Reviews

| Field | Where it appears |
|---|---|
| Page heading | The headline |
| Introduction | The opening paragraph |

The quotes listed below the introduction are every review in the same language ticked "Reviews page".

### Story, Consulting, Facilitation, Privacy policy, Terms of use, Legal notice

These six pages have the same fields:

| Field | Where it appears |
|---|---|
| Page heading | The headline |
| Text | The whole page body, in rich text |
| Show a review on this page | A quote at the end. It's off by default. |

The Story page's map is a Photo block inside "Text". It's made with `npm run map` and uploaded by hand. See [sanity.md](sanity.md#commands).

## Lists

### FAQs

| Field | What it does |
|---|---|
| Question | The question as shown |
| File name | The question's anchor on the FAQ page, such as `/faq#how-do-i-book`. Changing it breaks existing links to that question. A French FAQ uses exactly the same file name as its English version. |
| Answer | Rich text. All the blocks above except FAQ are available. |

An FAQ appears in two places: on the FAQ page, when it's picked under "Questions on this page", and anywhere an FAQ block is inserted into rich text.

Deleting an FAQ that a page still uses stops the build. Remove it from the page first.

### Reviews

Under **Reviews** in each language there are four lists:

| List | Holds |
|---|---|
| On the reviews page | Reviews ticked "Reviews page" |
| On the home page | Reviews ticked "Home page feature" |
| Not on home or reviews | Reviews with neither ticked. These still appear at random on the other pages that show a quote. |
| All reviews | Every review. Create new ones here, so they start in the right language. |

Ticking or unticking a box moves a review between the first three lists. In those three, drag reviews into the order you want. The order is shared between the lists, and the Reviews page lists its quotes in that order. The home page still shows one of its quotes at random, so the order doesn't change it.

| Field | What it does |
|---|---|
| Name | The person's name under the quote |
| File name | Must be unique in its language. A French review uses exactly the same file name as its English version. |
| Role and organisation | Shown under the name |
| Quote | The quote itself |
| Home page feature | Puts the quote in the pool for the Home page. Quotes ticked here are left out of the pool for other pages. |
| Reviews page | Lists the quote on the Reviews page |
| Translated from English (not yet checked with the client) | French only. While ticked, the quote shows "Traduit de l'anglais". Untick it once the client has approved the French wording. |

### Blog posts

| Field | What it does |
|---|---|
| Title | The post heading, the browser tab title and the title on the blog page |
| File name | The post's address, such as `/blog/my-post`. Changing it breaks existing links. A French post has its own French file name. |
| Date | Shown on the post and the blog page, which lists posts newest first. A post dated in the future stays hidden until the first rebuild after that date. It doesn't appear on the day by itself. |
| English version of this post | French only. Links the post to its English version, so the language switch goes between them. The English post must exist first, but it can still be a draft. |
| Summary (shown on the blog page) | The short text on the post's card on the blog page, and the description for Google |
| Cover photo (optional): Cover photo, Description of the photo | The photo at the top of the post and on its card. Without one, the post has no top photo, and its card shows the page fabric instead. |
| Post | The body, in rich text |

Every post ends with a "book a call" box, taken from "Book a call box (blog and home page)" in settings. The same box sits at the bottom of the blog page, and on the home page under the field experience panel.

On a post with no linked version in the other language, the language switch goes to the other language's blog page.

#### Writing a post in both languages

1. Under **English content → Blog posts**, write the English post. Publish it now or leave it as a draft.
2. Under **French content → Blog posts**, write the French post, with its own French title and file name. Add the cover photo, date, summary and text again: nothing is copied from the English post.
3. In the French post, pick the English post under **English version of this post**. Only English posts are offered, and the field can't create one, so the English post has to exist first.
4. Publish the two in either order. The language switch between them appears once both are published and neither is dated in the future.

Either version can be unpublished on its own, in any order. The link stays in the French post, so the switch comes back when both are published again. There's nothing to set on the English post: the site finds its French version from the French post's link.

### Fabrics

| Field | What it does |
|---|---|
| Name | The name shown in the Studio |
| File name | An identifier made from the name |
| Seamless tile (PNG, about 1200 × 1200) | The image repeated as the pattern. It must tile seamlessly, with edges that join without a visible seam. |

Fabrics are shared by both languages. Pages choose one under "Page fabric", and Site settings sets the default.

## Settings

### Site settings (English, and shared items)

| Field | Where it's used |
|---|---|
| Default fabric | The fabric for any page with no fabric of its own, and for the blog. Required. |
| Cal.com booking links: Coaching, Discovery call, Facilitation, Consulting | The calendar each booking option opens on the English Book a call page. These are also the fallback for French when a French link is empty. |
| Message when a booking link is missing | Shown in the English booking box when a calendar can't be shown |
| Contact email | Shown after that message as a mail link, in both languages |
| Footer: Website address shown in the footer, Privacy link text, Terms link text, Legal notice link text | The English footer. The three link texts are the links along the bottom, left to right. "Legal notice link text" is usually the registered company details, and always links to the Legal notice page. Empty link texts fall back to "privacy policy", "terms of use" and "legal notice". |
| Book a call box (blog and home page): Text, Button text | The box at the end of every English post, the bottom of the English blog page, and the English home page under the field experience panel |
| Search engines: Page title, Short description | The default title and description for English pages that have none of their own |
| Image shown when the site is shared on social media | The preview image when any page is shared on social media or in a message, for both languages. It has a required description. |

### French settings

| Field | Where it's used |
|---|---|
| French Cal.com booking links | The French calendars. Leave one empty to use the English calendar for that option. The French booking page then says the calendar is in English. |
| Message when a booking link is missing | The French version of the message |
| Footer | The French footer |
| Book a call box (blog and home page) | The French book a call box, in the same three places |
| Search engines | The default French title and description |
| Description of the sharing image | The French description of the sharing image chosen in Site settings |

## What isn't editable in the Studio

These are fixed in the code and need a developer to change:

- The main menu: its items, order and labels in both languages.
- Page addresses.
- The logo.
- Interface wording, such as "Skip to content", the "Blog" heading, "New posts are coming soon", the 404 page and the "Translated from English" label. These live in `src/lib/i18n.ts`.
- The site name "Hannah Gibbin" added to page titles.
- Layout, colours and fonts.

## Translations

To see which English content has no French version, run this from the `site/` folder:

```bash
npm run check:translations
```

Pages pair by being the same page. FAQs and reviews pair by having the same file name. Blog posts pair through "English version of this post".
