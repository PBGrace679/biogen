import { DEFAULTS, calculate, validateInputs } from './calculations.js';

const $ = (selector) => document.querySelector(selector);
const form = $('#biogasForm');
const errorMessage = $('#errorMessage');
const fmt = new Intl.NumberFormat('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
let latest = null;
let latestInputs = null;

const inputMap = {
  feed: 'feed', moisture: 'moisture', vsTs: 'vsTs', methaneYield: 'yield',
  methanePercent: 'methane', efficiencyPercent: 'efficiency', dilution: 'dilution',
  hrt: 'hrt', solidsTarget: 'solidsTarget', availabilityPercent: 'availability',
  parasiticPercent: 'parasitic'
};
function readInputs() {
  return Object.fromEntries(Object.entries(inputMap).map(([key, id]) => {
    const value = document.getElementById(id).value;
    return [key, value.trim() === '' ? NaN : Number(value)];
  }));
}
function put(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}
function renderChart(r) {
  const bars = [
    { label: 'Biogas', value: r.biogasM3PerDay, unit: 'm³/day', cls: 'gas-bar' },
    { label: 'Methane', value: r.methaneM3PerDay, unit: 'm³/day', cls: 'methane-bar' },
    { label: 'Gross electricity', value: r.grossElectricityKWhPerDay, unit: 'kWh/day', cls: 'power-bar' },
    { label: 'Net electricity', value: r.netElectricityKWhPerDay, unit: 'kWh/day', cls: 'net-bar' }
  ];
  const maxGas = Math.max(r.biogasM3PerDay, 0.000001);
  const maxPower = Math.max(r.grossElectricityKWhPerDay, 0.000001);
  $('#energyChart').innerHTML = bars.map((bar, index) => {
    const scale = index < 2 ? maxGas : maxPower;
    const width = Math.max(0, Math.min(100, bar.value / scale * 100));
    return `<div class="chart-row"><div class="chart-row-head"><span>${bar.label}</span><strong>${fmt.format(bar.value)} <small>${bar.unit}</small></strong></div><div class="track" role="meter" aria-label="${bar.label}" aria-valuemin="0" aria-valuemax="${fmt.format(scale)}" aria-valuenow="${fmt.format(bar.value)}"><div class="bar ${bar.cls}" style="width:${width}%"></div></div><div class="scale"><span>0</span><span>${fmt.format(scale)} ${bar.unit}</span></div></div>`;
  }).join('') + '<div class="chart-caption">Gas-volume bars share an m³/day scale; electricity bars share a kWh/day scale. Compare values only within the same unit group.</div>';
}
function render(r) {
  const outputs = {
    tsResult: fmt.format(r.totalSolids), vsResult: fmt.format(r.volatileSolids),
    biogasResult: fmt.format(r.biogasM3PerDay), methaneResult: fmt.format(r.methaneM3PerDay),
    energyResult: fmt.format(r.energyKWhPerDay), electricityResult: fmt.format(r.netElectricityKWhPerDay),
    grossElectricityResult: fmt.format(r.grossElectricityKWhPerDay),
    annualResult: whole.format(r.annualElectricity), volumeResult: fmt.format(r.digesterVolume),
    olrResult: fmt.format(r.olr), waterResult: whole.format(r.targetWater),
    operatingDaysResult: fmt.format(r.annualOperatingDays)
  };
  Object.entries(outputs).forEach(([id, value]) => put(id, value));
  renderChart(r);
}
function calculateAndRender() {
  const d = readInputs();
  const error = validateInputs(d);
  if (error) { errorMessage.textContent = error; return false; }
  try {
    latestInputs = d;
    latest = calculate(d);
    render(latest);
    errorMessage.textContent = '';
    put('modelStatus', 'MODEL UPDATED');
    return true;
  } catch (error) {
    errorMessage.textContent = error.message || 'Unable to calculate these inputs.';
    put('modelStatus', 'CHECK INPUTS');
    return false;
  }
}
function summaryText() {
  if (!latest) return '';
  const r = latest, d = latestInputs;
  return `BioGen calculation summary\nWet cow dung: ${fmt.format(d.feed)} kg/day\nMoisture: ${fmt.format(d.moisture)}%\nTotal solids: ${fmt.format(r.totalSolids)} kg/day\nVolatile solids: ${fmt.format(r.volatileSolids)} kg/day\nBiogas: ${fmt.format(r.biogasM3PerDay)} m³/day\nMethane: ${fmt.format(r.methaneM3PerDay)} m³/day\nMethane energy: ${fmt.format(r.energyKWhPerDay)} kWh/day\nGross electricity: ${fmt.format(r.grossElectricityKWhPerDay)} kWh/day\nNet electricity: ${fmt.format(r.netElectricityKWhPerDay)} kWh/day\nAnnual net electricity: ${fmt.format(r.annualElectricity)} kWh/year\nEstimated digester working volume: ${fmt.format(r.digesterVolume)} m³\nOrganic loading rate: ${fmt.format(r.olr)} kg VS/m³·day\nWater required to reach target solids: ${fmt.format(r.targetWater)} kg/day\n\nEducational screening estimate only; not a validated plant design.`;
}
form.addEventListener('submit', event => { event.preventDefault(); calculateAndRender(); });
$('#resetButton').addEventListener('click', () => {
  Object.entries(inputMap).forEach(([key, id]) => { document.getElementById(id).value = DEFAULTS[key]; });
  calculateAndRender();
});
$('#exportButton').addEventListener('click', () => {
  if (!calculateAndRender()) return;
  const d = latestInputs, r = latest;
  const rows = [
    ['Parameter', 'Value', 'Unit'], ['Wet cow dung', d.feed, 'kg/day'], ['Moisture', d.moisture, '%'],
    ['VS/TS', d.vsTs, '%'], ['Methane yield', d.methaneYield, 'm³ CH4/kg VS'],
    ['Methane fraction', d.methanePercent, '%'], ['Electrical efficiency', d.efficiencyPercent, '%'],
    ['Plant availability', d.availabilityPercent, '%'], ['Parasitic load', d.parasiticPercent, '%'],
    ['Added water', d.dilution, 'kg/day'], ['Retention time', d.hrt, 'days'],
    ['Total solids', r.totalSolids, 'kg/day'], ['Volatile solids', r.volatileSolids, 'kg/day'],
    ['Biogas', r.biogasM3PerDay, 'm³/day'], ['Methane', r.methaneM3PerDay, 'm³/day'],
    ['Methane energy', r.energyKWhPerDay, 'kWh/day'], ['Gross electricity', r.grossElectricityKWhPerDay, 'kWh/day'],
    ['Net electricity', r.netElectricityKWhPerDay, 'kWh/day'], ['Annual net electricity', r.annualElectricity, 'kWh/year'],
    ['Estimated digester volume', r.digesterVolume, 'm³'], ['Organic loading rate', r.olr, 'kg VS/m³·day'],
    ['Water to target slurry solids', r.targetWater, 'kg/day']
  ];
  const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'biogen-calculation-report.csv';
  document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('#printButton').addEventListener('click', () => { if (calculateAndRender()) window.print(); });
$('#copyButton').addEventListener('click', async () => {
  if (!calculateAndRender()) return;
  try { await navigator.clipboard.writeText(summaryText()); put('copyStatus', 'Copied to clipboard.'); }
  catch { put('copyStatus', 'Clipboard access unavailable. Use Export CSV instead.'); }
});
form.querySelectorAll('input').forEach(input => input.addEventListener('input', calculateAndRender));
calculateAndRender();
