# Hoping Horizons Clinic website

Marketing site for Hoping Horizons Clinic (psychiatry and pulmonology), East of
Kailash, New Delhi. Serves hopinghorizonsclinic.com.

## Stack

- Next.js (App Router) with React
- TypeScript (strict)
- Tailwind CSS v4
- ESLint + Prettier

## Requirements

- Node.js LTS (see `.nvmrc`) and npm

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script                 | What it does               |
| ---------------------- | -------------------------- |
| `npm run dev`          | Start the dev server       |
| `npm run build`        | Production build           |
| `npm start`            | Serve the production build |
| `npm run lint`         | ESLint                     |
| `npm run typecheck`    | `tsc --noEmit`             |
| `npm run format`       | Prettier write             |
| `npm run format:check` | Prettier check             |
| `npm run launch-check` | Pre-launch checklist       |

## Project layout

- `app/` – routes (App Router)
- `lib/site-config.ts` – single source of site facts; values not yet confirmed by
  the clinic stay as `"CONFIRM"`
- `resources/content/` – the page content registry the build reads from
- `public/` – static assets

## Short videos on pages

Condition and service pages can list short videos from the doctor's own Instagram and YouTube in an optional `videos:` frontmatter array, one row per video:

```yaml
videos:
  - { platform: youtube, id: "30__lHvfOzk", title: "Understanding anxiety disorders", durationSec: 41, uploadDate: "2026-05-30", approved: true }
  - { platform: youtube, id: "74zwgRxCGtw", title: "...", durationSec: 106, uploadDate: "2026-05-12", approved: true, display: link }
```

- Only `approved: true` renders. Keep held-back items with `approved: false` and a `note`.
- At most 2 players per page (`display: link` gives a text link instead). No videos on pulmonology pages.
- The player (`components/ui/SocialVideo.tsx`) is click to load: nothing is requested from Instagram or YouTube until the visitor taps Watch. YouTube plays from youtube-nocookie.com.
- `poster` is optional, a doctor-approved image under `/public`. Never copy platform thumbnails or video files.
- Approved players also emit VideoObject JSON-LD and appear in llms.txt.
- Run `python3 tools/check-content.py` after editing page content.

## Indexing

While `siteConfig.siteIndexable` is `false` every response sends
`X-Robots-Tag: noindex` and `/robots.txt` serves `Disallow: /`. Flip the flag at
launch.

---

Powered by Automize Media Labs - https://www.automizemedialabs.com/
