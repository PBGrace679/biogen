# BioGen 2.1 — Biogas Design & Energy Studio

BioGen is a lightweight, installable educational calculator for exploring cow-dung biogas production, energy recovery and preliminary digester screening indicators.

## Requirements
- Node.js 18 or newer
- No external npm packages are required.

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed in the terminal (normally http://localhost:5173).

## Verify calculations and build
```bash
npm test
npm run build
npm run preview
```
The production site is written to `dist/`. The preview server serves that production build.

## Deploy to Vercel
1. Push the project folder to a GitHub repository.
2. Import that repository into Vercel.
3. Use `npm run build` as the build command and `dist` as the output directory. The included `vercel.json` already supplies these settings.

## Install as an app
Deploy over HTTPS (or run on localhost), then use the browser's Install app option. On supported Chromium browsers, BioGen also displays its in-app install button when the browser fires the install prompt. On iOS Safari, use Share → Add to Home Screen.

## Model basis
- TS = wet feed × (1 − moisture fraction)
- VS = TS × VS/TS fraction
- CH4 = VS × methane yield
- Biogas = CH4 ÷ methane fraction
- Methane energy = CH4 × 9.97 kWh/m³ (approximate lower heating value)
- Gross electricity = methane energy × electrical efficiency
- Net electricity = gross electricity × (1 − parasitic load fraction)
- Annual net electricity = net daily electricity × 365 × availability fraction
- Slurry volume = (wet feed + added water) ÷ 1,000, assuming 1,000 kg/m³ density
- Working volume = slurry volume × HRT
- OLR = VS ÷ working volume
- Water to target solids = max[0, TS ÷ target solids fraction − wet feed]

## Important limitations
This is a screening and learning model, not a validated plant-design package. It does not predict biochemical kinetics, biodegradability, temperature effects, inhibition, gas leakage, start-up, mixing, pressure, equipment sizing, or safety systems. Default feedstock values are illustrative and must be replaced with measured laboratory data and traceable design assumptions. A qualified engineer must review any real installation.
