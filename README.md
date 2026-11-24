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

## Indexing

While `siteConfig.siteIndexable` is `false` every response sends
`X-Robots-Tag: noindex` and `/robots.txt` serves `Disallow: /`. Flip the flag at
launch.

---

Powered by Automize Media Labs - https://www.automizemedialabs.com/
