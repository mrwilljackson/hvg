# Hannah Gibbin coaching site

A static site for Hannah Gibbin's coaching practice, built with Astro. It has English and French versions. Content lives in Sanity, and Hannah edits it in a hosted Sanity Studio.

## Setup

Copy `.env.example` to `.env` and fill in the Sanity project ID. Then:

```bash
npm install
npm run dev
```

## Tests

```bash
npm test
```

## Content and deploys

See [docs/sanity.md](docs/sanity.md) for the Studio, the deploy webhook, environment variables and how Hannah publishes.

[docs/content-guide.md](docs/content-guide.md) lists every editable field and where it appears on the site. [docs/access.md](docs/access.md) lists the Studio, development site and dashboard addresses.
