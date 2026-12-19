# Ismail's Portfolio

Bilingual (English / Arabic) portfolio built with **Next.js 14 (App Router)**, **Tailwind CSS** and **Sanity** as the CMS. The Sanity Studio is embedded at [`/admin`](http://localhost:3000/admin).

Live: https://ismaildx.vercel.app

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: every value has a working default
npm run dev                   # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npx sanity schema validate` | Check the CMS schema |
| `npx sanity dataset export production backup.tar.gz` | Back up all content |

## Project structure

```
app/
  page.tsx                 Home (hero video + Start / theme / language buttons)
  myStory/[lang]/page.tsx  Story page, prerendered for /myStory/en and /myStory/ar
  admin/[[...index]]/      Embedded Sanity Studio
  api/revalidate/          Webhook endpoint: refreshes pages when content is published
  fonts.ts                 Self-hosted fonts (next/font/local)
  sitemap.ts, robots.ts    SEO
components/
  home/                    Home screen
  sections/                Story page sections (one file per section)
  shared/                  LoadingScreen, AnimatedContainer
lib/
  preferences.tsx          Theme + language (React context, saved in localStorage)
  sanityImage.ts           Serves Sanity images resized/optimised from Sanity's CDN
  sound.ts, useInView.ts, useMediaReady.ts
sanity/
  schemaTypes/             CMS content model
  structure.ts             Studio sidebar layout
  lib/queries.ts           The single GROQ query used by the story page
```

## How content flows

1. The story page runs **one** GROQ query (`sanity/lib/queries.ts`) that fetches everything for the requested language, already sorted.
2. Pages are static and cached. They refresh **every 5 minutes**, or **instantly** when the webhook below is set up.
3. Images come straight from Sanity's image CDN at the size each screen needs (WebP/AVIF), with automatic blur placeholders (Sanity's LQIP). There is no need to fill in the old "Blur URL" field anymore.

### Instant content updates (recommended)

1. Generate a secret, e.g. `openssl rand -hex 32`, and add it as `SANITY_REVALIDATE_SECRET` in Vercel → Project → Settings → Environment Variables.
2. In [sanity.io/manage](https://www.sanity.io/manage) → project → API → Webhooks → **Create webhook**:
   - URL: `https://ismaildx.vercel.app/api/revalidate`
   - Dataset: `production`, Trigger on: Create, Update, Delete
   - Filter: `_type in ["myStoryPage", "education", "experience", "projects"]`
   - Projection: `{_type}`
   - HTTP method: `POST`, Secret: the same value as above
3. Redeploy. Publishing in the Studio now updates the live site within seconds.

## Content guide (Studio)

- **Story page → Hero media**: the hero image and looping video per theme (`dark` / `light`) and the title artwork per language.
- **Story page → Intro text**: `section1Body-en` / `section1Body-ar`. These names are looked up by the code, so keep them.
- **Story page → Skills**: one card per skill. `Header` is the category: `frontend`, `Data` or `Other`.
- **Story page → Section images**: section backgrounds. Names/colour modes are referenced by the code (see each field's description).
- **Experience**, **Education & certificates**, **Projects**: use `Order` (0 = first) to sort.

**Videos**: keep hero videos short, muted H.264 MP4s under ~2 MB. They autoplay on every visit.

## Environment variables

See [`.env.example`](.env.example). All are optional except `SANITY_REVALIDATE_SECRET`, which is needed only for the webhook.
