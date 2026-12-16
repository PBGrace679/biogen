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

  // The outputs have different units, so each bar is plotted against its own
  // vertical axis rather than comparing unlike quantities on one scale.
  const chartData = {
    labels: ["Methane volume", "Potential electricity"],
    datasets: [
      {
        label: "Methane (m³/day)",
        data: [results.methaneM3PerDay, null],
        yAxisID: "yMethane",
        backgroundColor: "#9bc9a8",
        borderColor: "#6da982",
        borderWidth: 1,
        borderRadius: 8,
        maxBarThickness: 76
      },
      {
        label: "Electricity (kWh/day)",
        data: [null, results.electricityKWhPerDay],
        yAxisID: "yElectricity",
        backgroundColor: "#19734d",
        borderColor: "#12583b",
        borderWidth: 1,
        borderRadius: 8,
        maxBarThickness: 76
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        display: true,
        position: "bottom",
        labels: { usePointStyle: true, boxWidth: 8, color: "#52645a", font: { size: 10 } }
      },
      tooltip: {
        callbacks: {
          label: context => context.raw == null ? "" : `${context.dataset.label}: ${numberFormat.format(context.raw)}`
        }
      }
    },
    scales: {
      yMethane: {
        type: "linear",
        position: "left",
        beginAtZero: true,
        title: { display: true, text: "Methane (m³/day)", color: "#52645a", font: { size: 10, weight: "600" } },
        grid: { color: "#edf1ed" },
        ticks: { color: "#708078", font: { size: 10 } }
      },
      yElectricity: {
        type: "linear",
        position: "right",
        beginAtZero: true,
        title: { display: true, text: "Electricity (kWh/day)", color: "#52645a", font: { size: 10, weight: "600" } },
        grid: { drawOnChartArea: false },
        ticks: { color: "#708078", font: { size: 10 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: "#52645a", font: { size: 10 } }
      }
    }
  };

  if (energyChart) {
    energyChart.data = chartData;
    energyChart.options = options;
    energyChart.update();
    return;
  }

  energyChart = new Chart(canvas, { type: "bar", data: chartData, options });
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
