const form = document.querySelector("#biogasForm");
const errorMessage = document.querySelector("#errorMessage");
const numberFormat = new Intl.NumberFormat("en-NG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

let energyChart;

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
  if (!canvas || typeof Chart === "undefined") return;

  const chartData = {
    labels: ["Methane energy", "Potential electricity"],
    datasets: [{
      label: "Energy (kWh/day)",
      data: [results.energyKWhPerDay, results.electricityKWhPerDay],
      backgroundColor: ["#9bc9a8", "#19734d"],
      borderRadius: 7,
      maxBarThickness: 58
    }]
  };

  if (energyChart) {
    energyChart.data = chartData;
    energyChart.update();
    return;
  }

  energyChart = new Chart(canvas, {
    type: "bar",
    data: chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: context => `${numberFormat.format(context.raw)} kWh/day`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "#edf1ed" },
          ticks: { color: "#708078", font: { size: 10 } }
        },
        x: {
          grid: { display: false },
          ticks: { color: "#52645a", font: { size: 10 } }
        }
      }
    }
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
