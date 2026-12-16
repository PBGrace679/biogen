# BioGen — Biogas & Energy Explorer

BioGen is an educational, mobile-friendly tool for estimating the biogas and electricity potential of a cow-dung feedstock. It is designed as a learning aid for chemical engineering students and early-stage project exploration.

## Features

- Editable daily feedstock and process assumptions.
- Estimates total solids, volatile solids, methane, biogas, methane energy and potential electricity.
- A lightweight energy chart drawn locally (no chart library or external runtime dependency).
- Installable Progressive Web App (PWA) with a custom BioGen leaf-and-energy icon.
- Offline app-shell caching after the first successful visit.
- Responsive layout for desktop and mobile screens.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local address printed by Vite.

## Build for deployment

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Install the app

Deploy the site over HTTPS (Vercel provides HTTPS automatically), then open it in a supported browser:

- **Desktop Chrome or Edge:** use the Install app button when it appears, or the browser's install icon/menu.
- **Android:** open the deployed site in Chrome and choose Install app / Add to Home screen.
- **iPhone/iPad:** open the site in Safari, tap Share, then Add to Home Screen.

The service worker and install prompt require a secure context (HTTPS) or localhost. Opening `index.html` directly as a `file://` URL will not enable PWA installation.

## Deploy to Vercel

Import the Git repository into Vercel. Vite is detected automatically. Use:

- Build command: `npm run build`
- Output directory: `dist`

The included `vercel.json` keeps clean URLs enabled. Commit the project to Git and push it to your GitHub repository before importing it into Vercel.

## Calculation model

The estimator uses the following relationships:

- Total solids = wet feed × (1 − moisture fraction)
- Volatile solids = total solids × VS/TS fraction
- Methane volume = volatile solids × assumed methane yield
- Biogas volume = methane volume ÷ methane fraction
- Methane energy = methane volume × 9.97 kWh/m³
- Potential electricity = methane energy × electrical efficiency

Default values are illustrative assumptions, not measured properties or guaranteed plant performance. Actual yields depend on feedstock characterization, digestion conditions, retention time, process stability, gas losses and equipment performance. The electrical estimate does not deduct parasitic loads or account for generator operating limits. Do not use this educational estimator as a digester construction guide, process-safety assessment or final engineering design.

## Project structure

- `index.html` — application interface
- `styles.css` — responsive visual design
- `app.js` — validation, calculations, chart and installation prompt
- `manifest.webmanifest` — PWA metadata
- `sw.js` — offline app-shell cache
- `icons/` — app and home-screen icons
