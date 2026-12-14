# Hannah Gibbin coaching site

A static site for Hannah Gibbin's coaching practice, built with Astro. It has English and French versions. Content lives in Sanity, and Hannah edits it in a hosted Sanity Studio at https://hannahgibbin.sanity.studio.

The live site is https://www.hannahgibbin.com, deployed by Vercel from the `master` branch. The `sanity` branch builds a preview for trying changes first. A push to `master` goes live straight away.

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

[docs/content-guide.md](docs/content-guide.md) lists every editable field and where it appears on the site. [docs/access.md](docs/access.md) lists the Studio, live site, preview and dashboard addresses, and how to release and roll back.
