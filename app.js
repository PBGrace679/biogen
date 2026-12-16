const form = document.querySelector("#biogasForm");
const errorMessage = document.querySelector("#errorMessage");
const numberFormat = new Intl.NumberFormat("en-NG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});



function getInputValues() {
  return {
    feed: Number(document.querySelector("#feed").value),
    moisture: Number(document.querySelector("#moisture").value),
    vsTs: Number(document.querySelector("#vsTs").value),
    methaneYield: Number(document.querySelector("#yield").value),
    methanePercent: Number(document.querySelector("#methane").value),
    efficiencyPercent: Number(document.querySelector("#efficiency").value)
  };
}

function validateInputs(data) {
  const values = Object.values(data);
  if (!values.every(Number.isFinite)) {
    return "Enter a valid number in every field.";
  }
  if (data.feed <= 0) return "Wet cow-dung feed must be greater than zero.";
  if (data.moisture < 0 || data.moisture > 100) return "Moisture must be between 0 and 100%.";
  if (data.vsTs < 0 || data.vsTs > 100) return "VS/TS must be between 0 and 100%.";
  if (data.methaneYield <= 0) return "Methane yield must be greater than zero.";
  if (data.methanePercent <= 0 || data.methanePercent > 100) return "Methane content must be above 0% and no more than 100%.";
  if (data.efficiencyPercent <= 0 || data.efficiencyPercent > 100) return "Electrical efficiency must be above 0% and no more than 100%.";
  return "";
}

function calculateBiogas(data) {
  const totalSolids = data.feed * (1 - data.moisture / 100);
  const volatileSolids = totalSolids * (data.vsTs / 100);
  const methaneM3PerDay = volatileSolids * data.methaneYield;
  const biogasM3PerDay = methaneM3PerDay / (data.methanePercent / 100);
  const energyKWhPerDay = methaneM3PerDay * 9.97;
  const electricityKWhPerDay = energyKWhPerDay * (data.efficiencyPercent / 100);

  return {
    totalSolids,
    volatileSolids,
    methaneM3PerDay,
    biogasM3PerDay,
    energyKWhPerDay,
    electricityKWhPerDay
  };
}

function showResults(results) {
  const outputMap = {
    tsResult: results.totalSolids,
    vsResult: results.volatileSolids,
    biogasResult: results.biogasM3PerDay,
    methaneResult: results.methaneM3PerDay,
    energyResult: results.energyKWhPerDay,
    electricityResult: results.electricityKWhPerDay
  };

  for (const [elementId, value] of Object.entries(outputMap)) {
    document.getElementById(elementId).textContent = numberFormat.format(value);
  }

  updateChart(results);
}

function updateChart(results) {
  const canvas = document.getElementById("energyChart");
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(280, Math.floor(rect.width || 520));
  const height = 190;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  ctx.clearRect(0, 0, width, height);

  const values = [results.energyKWhPerDay, results.electricityKWhPerDay];
  const labels = ["Methane energy", "Potential electricity"];
  const max = Math.max(...values, 1) * 1.18;
  const chartLeft = 12, chartRight = width - 12, chartTop = 12, chartBottom = 143;
  ctx.strokeStyle = "#edf1ed";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = chartTop + (chartBottom - chartTop) * i / 4;
    ctx.beginPath(); ctx.moveTo(chartLeft, y); ctx.lineTo(chartRight, y); ctx.stroke();
  }
  const barWidth = Math.min(74, width * 0.16);
  const centers = [width * 0.31, width * 0.70];
  values.forEach((value, i) => {
    const barHeight = (value / max) * (chartBottom - chartTop);
    const x = centers[i] - barWidth / 2;
    const y = chartBottom - barHeight;
    ctx.fillStyle = i === 0 ? "#9bc9a8" : "#19734d";
    ctx.beginPath();
    const radius = 7;
    ctx.roundRect(x, y, barWidth, barHeight, [radius, radius, 0, 0]);
    ctx.fill();
    ctx.fillStyle = "#244236";
    ctx.font = "600 11px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(numberFormat.format(value), centers[i], Math.max(10, y - 7));
    ctx.fillStyle = "#52645a";
    ctx.font = "10px DM Sans, sans-serif";
    ctx.fillText(labels[i], centers[i], 166);
  });
}

function runCalculation() {
  const data = getInputValues();
  const validationError = validateInputs(data);

  if (validationError) {
    errorMessage.textContent = validationError;
    return;
  }

  errorMessage.textContent = "";
  const results = calculateBiogas(data);
  showResults(results);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  runCalculation();
});

form.addEventListener("reset", () => {
  window.setTimeout(() => {
    errorMessage.textContent = "";
    runCalculation();
  }, 0);
});

// Display the demonstration calculation when the page first loads.
runCalculation();

// Install support: browsers show the prompt only when the app meets PWA criteria.
let installPrompt;
const installButton = document.getElementById("installButton");
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  if (installButton) installButton.hidden = false;
});
if (installButton) {
  installButton.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
  });
}
window.addEventListener("appinstalled", () => {
  if (installButton) installButton.hidden = true;
  installPrompt = null;
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(error => {
      console.warn("BioGen offline support could not be registered:", error);
    });
  });
}
window.addEventListener("resize", () => {
  if (form) runCalculation();
});
