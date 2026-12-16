# BioGen — Biogas & Energy Estimator

BioGen is an installable Progressive Web App (PWA) for exploring the estimated biogas and energy potential of cow-dung feedstock. It is designed as an educational Chemical Engineering project.

## Features

- Cow-dung feedstock input form
- Total solids (TS) and volatile solids (VS) calculations
- Estimated methane and total biogas production
- Gross methane energy and potential electricity estimates
- Interactive Chart.js energy visualisation
- Input validation and responsive layout
- Installable app experience on supported browsers
- App icon, web app manifest, and offline caching of the main application shell
- Transparent equations and model assumptions

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

To test the production build:

```bash
npm run build
npm run preview
```

Service workers and PWA installation require `localhost` during local development or HTTPS after deployment. Opening `index.html` directly as a `file://` URL will not enable installation.

## Install the app

### Desktop (Chrome or Edge)
1. Open the deployed HTTPS website.
2. Use the **Install app** button when it appears, or the browser's install icon/menu.
3. Confirm installation.

### Android
1. Open the HTTPS website in Chrome.
2. Tap **Install app** or choose **Add to Home screen** from the browser menu.

### iPhone / iPad
1. Open the HTTPS website in Safari.
2. Tap **Share**.
3. Choose **Add to Home Screen**.

The install prompt is controlled by the browser and may not appear until its installability criteria are met. The iOS flow uses Safari's Add to Home Screen option.

## Deploy to Vercel

1. Push this project to a GitHub repository.
2. Sign in to [Vercel](https://vercel.com/) and import the repository.
3. Vercel should detect Vite. The included `vercel.json` specifies:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy. Vercel provides HTTPS, which is required for service workers and PWA installation.

## Publish with Git

Run these commands from the project root:

```bash
git init
git add .
git commit -m "Make BioGen installable as a PWA"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/biogen.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL.

## Calculation model

- `TS = wet feed × (1 − moisture fraction)`
- `VS = TS × (VS/TS fraction)`
- `Methane volume = VS × methane yield`
- `Biogas volume = methane volume ÷ methane fraction`
- `Methane energy = methane volume × 9.97 kWh/m³`
- `Potential electricity = methane energy × electrical efficiency`

The default inputs are illustrative demonstration assumptions. They are not measured data for a particular cow-dung sample.

## Important engineering limitations

This is a simplified screening/educational estimator, not a validated anaerobic-digester design model. It does not currently account for biodegradability, hydraulic retention time, organic loading rate, temperature effects, inhibition, gas losses, parasitic energy demand, generator availability, or uncertainty in feedstock characterisation.

The 9.97 kWh/m³ factor is an approximate methane lower-heating-value basis. Electricity is estimated as gross electrical output using the selected conversion efficiency. Do not use the results as a guarantee of plant performance or as a basis for equipment sizing or safety decisions.

For research use, replace defaults with laboratory characterisation, experimental yields, and traceable literature sources. Any real biogas system requires appropriate engineering review, gas handling controls, ventilation, monitoring, and safety procedures.

## Project structure

```text
biogen-main/
├── public/
│   ├── icons/
│   │   ├── biogen-192.png
│   │   ├── biogen-512.png
│   │   └── biogen-maskable-512.png
│   ├── manifest.webmanifest
│   └── sw.js
├── index.html
├── styles.css
├── app.js
├── package.json
├── package-lock.json
├── vercel.json
├── .gitignore
└── README.md
```

## Next development milestones

- Add feedstock characterisation records and source references
- Add uncertainty ranges and scenario comparison
- Add hydraulic retention time and organic loading calculations when supporting data is available
- Add report export
- Add a process flow diagram and gas-treatment educational module


### Daily output graph

The results panel includes a live dual-axis bar graph for estimated methane volume (m³/day) and potential electricity (kWh/day). The graph updates whenever the user recalculates. Separate vertical axes are used because gas volume and electrical energy are different physical quantities and must not be compared on a single scale.
