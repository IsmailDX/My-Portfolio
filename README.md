# Ismail's Portfolio

Bilingual (English / Arabic) portfolio built with **Next.js 14 (App Router)**, **Tailwind CSS** and **Sanity** as the CMS. The Sanity Studio is embedded at [`/admin`](http://localhost:3000/admin). For it to work on a new domain, add that domain under sanity.io/manage → API → CORS origins with **Allow credentials** on.

Live: https://ismaildx.com (Cloudflare Workers; `www.ismaildx.com` and the old
`ismail-portfolio.prop-exit.workers.dev` address redirect there)

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: every value has a working default
npm run dev                   # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Plain Next.js production build / serve |
| `npm run preview` | Build for Cloudflare and run it locally in the Workers runtime (http://localhost:8787) |
| `npm run deploy` | Build for Cloudflare and deploy to the live site |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npx sanity schema validate` | Check the CMS schema |
| `npx sanity dataset export production backup.tar.gz` | Back up all content |

## Project structure

```
app/
  page.tsx                 Home (hero video + Start / theme / language buttons)
  story/page.tsx           Story page in English: /story
  ar/story/page.tsx        Story page in Arabic: /ar/story (old /myStory/* URLs redirect here)
  admin/[[...index]]/      Embedded Sanity Studio
  api/revalidate/          Webhook endpoint: refreshes pages when content is published
  fonts.ts                 Self-hosted fonts (next/font/local)
  sitemap.ts, robots.ts    SEO
components/
  home/                    Home screen
  sections/                Story page sections (one file per section)
  shared/                  LoadingScreen, AnimatedContainer, SectionHeading, Embers
  story/StoryPage.tsx      Shared story page + its SEO metadata
  seo/JsonLd.tsx           schema.org structured data
lib/
  preferences.tsx          Theme + language (React context, saved in localStorage)
  sanityImage.ts           Serves Sanity images resized/optimised from Sanity's CDN
  sound.ts, useInView.ts, useLoadGate.ts
sanity/
  schemaTypes/             CMS content model
  structure.ts             Studio sidebar, in the same order as the page
  storyEntries.ts          Clear names for the story page's fixed entries (keys the site looks up)
  lib/queries.ts           The single GROQ query used by the story page
cloudflare-worker.mjs      Worker entry: Next.js + byte-range support for /videos and /audio
wrangler.jsonc             Cloudflare config (account, KV caches, image resizing)
open-next.config.ts        OpenNext adapter config (Next.js on Workers)
public/_headers            Cache/security headers for static files on Cloudflare
```

## Hosting (Cloudflare Workers)

The site runs on Cloudflare Workers through the [OpenNext adapter](https://opennext.js.org/cloudflare), in the account **Ismaildxx@gmail.com's Account** (pinned by `account_id` in `wrangler.jsonc`).

- **Deploy from your machine:** `npx wrangler login` once, then `npm run deploy`.
- **Page cache:** Next.js ISR data lives in two KV namespaces (`NEXT_INC_CACHE_KV`, `NEXT_TAG_CACHE_KV`). Everything fits the free Workers plan.
- **Size limit:** the free plan allows a 3 MiB (gzipped) Worker; this one is about 1.4 MiB. Sanity Studio loads only in the browser (`next/dynamic` with `ssr: false`) to stay out of the Worker. Keep it that way.
- **Adapter version:** `@opennextjs/cloudflare` is pinned to 1.14.10, the last release that supports Next.js 14. Upgrading Next.js to 15.5+ unlocks newer releases.
- **Secrets:** `npx wrangler secret put SANITY_REVALIDATE_SECRET` and `npx wrangler secret put RESEND_API_KEY`. For `npm run preview`, put the same value in `.dev.vars` (git-ignored).
- **Auto-deploy on push (optional):** Cloudflare dashboard → Workers & Pages → `ismail-portfolio` → Settings → Builds → Connect the GitHub repo. Build command `npx opennextjs-cloudflare build`, deploy command `npx opennextjs-cloudflare deploy`.

## How content flows

1. The story page runs **one** GROQ query (`sanity/lib/queries.ts`) that fetches everything for the requested language, already sorted.
2. Pages are static and cached. They refresh **every 5 minutes**, or **instantly** when the webhook below is set up.
3. Images come straight from Sanity's image CDN at the size each screen needs (WebP/AVIF), with automatic blur placeholders (Sanity's LQIP). There is no need to fill in the old "Blur URL" field anymore.

### Instant content updates (recommended)

1. Generate a secret, e.g. `openssl rand -hex 32`, and store it on the Worker with `npx wrangler secret put SANITY_REVALIDATE_SECRET` (the current one is in `.dev.vars`).
2. In [sanity.io/manage](https://www.sanity.io/manage) → project → API → Webhooks → **Create webhook**:
   - URL: `https://ismaildx.com/api/revalidate`
   - Dataset: `production`, Trigger on: Create, Update, Delete
   - Filter: `_type in ["myStoryPage", "education", "experience", "projects", "siteSettings"]`
   - Projection: `{_type}`
   - HTTP method: `POST`, Secret: the same value as above
3. Publishing in the Studio now updates the live site within seconds.

## Contact form

The form posts to `/api/contact`, which emails the message with [Resend](https://resend.com) (free: 3,000 emails a month, 100 a day). The visitor's address is set as Reply-To, so replying answers them directly.

1. Sign up at resend.com with **ismaildxx@gmail.com** and create an API key (permission "Sending access").
2. Store it on the Worker: `npx wrangler secret put RESEND_API_KEY`. For `npm run preview`, also put it in `.dev.vars`.
3. Without a verified domain, Resend sends from `onboarding@resend.dev` and only to the address the Resend account was created with. To send from your own address, verify a domain in Resend and set `CONTACT_FROM`.

Spam protection: a hidden honeypot field, server-side validation, and a limit of 5 messages a minute per visitor (`CONTACT_RATE_LIMITER` in `wrangler.jsonc`). If sending fails, the form offers a pre-filled "email me directly" link instead.

## Look and feel

- Theme styles live in `app/globals.css` (the `er-*` classes): gilded section headings with a rule that draws in on scroll, gold-edged buttons, drifting embers and the gold arrow cursor (`public/cursors`, source SVGs included).
- `SectionHeading` and `Embers` (`components/shared`) are the reusable pieces. Embers are pure CSS and switch off for visitors who prefer reduced motion.

## Content guide (Studio)

The sidebar follows the story page from top to bottom:

- **Story hero**: the photo + looping video per theme, and the "My Story" title art per language.
- **Introduction**: the intro heading/text per language and the artwork beside it.
- **Education**: degrees & diplomas, and the section background.
- **Technical skills**: one list per category; the **+** button creates a card already in that category. "Needs a category" catches cards that would not show up.
- **Experience**, **Certificates**, **Projects**: use `Display order` (0 = first) to sort.
- **CV & site settings**: upload a new CV (PDF) and publish. The "Download CV" button and the stable link `/cv` switch to it within seconds; `public/Ismail-Hussein-CV.pdf` is only the fallback when nothing is uploaded.

Fixed entries show a clear title (e.g. "Hero · Dark mode") and a note saying where they appear. Their key is locked because the site looks them up by it.

**Videos**: keep hero videos short, muted H.264 MP4s under ~2 MB. They autoplay on every visit.

## Environment variables

See [`.env.example`](.env.example). All are optional except two secrets: `SANITY_REVALIDATE_SECRET` (the webhook) and `RESEND_API_KEY` (the contact form).
