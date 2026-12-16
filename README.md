# BioGen — Biogas Production & Energy Estimator

BioGen is an educational web application for exploring the estimated biogas and energy potential of cow-dung feedstock. It is designed as a Chemical Engineering student project.

## Features

- Cow-dung feedstock input form
- Total solids (TS) and volatile solids (VS) calculations
- Estimated methane and total biogas production
- Gross methane energy and potential electricity estimates
- Interactive Chart.js energy visualisation
- Input validation and responsive layout
- Transparent equations and model assumptions

## Run locally

This is a static HTML, CSS and JavaScript application. No Node.js packages are required to run it.

1. Download and extract the project.
2. Open the `biogen` folder in Visual Studio Code.
3. Open `index.html` in a browser, or install the VS Code **Live Server** extension.
4. Right-click `index.html` and select **Open with Live Server**.

The chart uses Chart.js from a CDN, so an internet connection is required for the chart to load. The calculator itself works without the chart library.

## Deploy to Vercel

1. Create a GitHub repository and push this project.
2. Sign in to [Vercel](https://vercel.com/) and choose **Add New → Project**.
3. Import the GitHub repository.
4. For Framework Preset, choose **Other**.
5. Leave the Build Command empty.
6. Set Output Directory to `.` (the project root).
7. Deploy.

The included `vercel.json` configures the project as a static site.

## Publish with Git

Open a terminal in the project folder and run:

```bash
git init
git add .
git commit -m "Initial BioGen biogas estimator"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/biogen.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL.

## Calculation model

The initial model uses the following equations:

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
biogen/
├── index.html
├── styles.css
├── app.js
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
