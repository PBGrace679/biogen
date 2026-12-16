export const DEFAULTS = Object.freeze({
  feed: 1000, moisture: 80, vsTs: 80, methaneYield: 0.20,
  methanePercent: 60, efficiencyPercent: 35, dilution: 0,
  hrt: 30, solidsTarget: 10, availabilityPercent: 90,
  parasiticPercent: 8
});

export function validateInputs(d) {
  const fields = Object.entries(d);
  if (fields.some(([, value]) => value === '' || value === null || !Number.isFinite(Number(value)))) {
    return 'Enter a valid number in every field.';
  }
  if (d.feed <= 0) return 'Wet feed must be greater than zero.';
  if (d.moisture < 0 || d.moisture >= 100) return 'Moisture must be at least 0% and less than 100%.';
  if (d.vsTs < 0 || d.vsTs > 100) return 'VS/TS ratio must be between 0% and 100%.';
  if (d.methaneYield <= 0 || d.methaneYield > 2) return 'Methane yield must be above zero and no more than 2 m³/kg VS.';
  if (d.methanePercent <= 0 || d.methanePercent > 100) return 'Methane content must be above 0% and no more than 100%.';
  if (d.efficiencyPercent <= 0 || d.efficiencyPercent > 100) return 'Electrical efficiency must be above 0% and no more than 100%.';
  if (d.dilution < 0) return 'Added water cannot be negative.';
  if (d.hrt < 1 || d.hrt > 365) return 'Retention time must be between 1 and 365 days.';
  if (d.solidsTarget <= 0 || d.solidsTarget > 25) return 'Target slurry solids must be above 0% and no more than 25%.';
  if (d.availabilityPercent < 0 || d.availabilityPercent > 100) return 'Plant availability must be between 0% and 100%.';
  if (d.parasiticPercent < 0 || d.parasiticPercent >= 100) return 'Parasitic load must be at least 0% and less than 100%.';
  return '';
}

export function calculate(d) {
  const totalSolids = d.feed * (1 - d.moisture / 100);
  const volatileSolids = totalSolids * d.vsTs / 100;
  const methaneM3PerDay = volatileSolids * d.methaneYield;
  const biogasM3PerDay = methaneM3PerDay / (d.methanePercent / 100);
  const energyKWhPerDay = methaneM3PerDay * 9.97; // Approximate methane LHV.
  const grossElectricityKWhPerDay = energyKWhPerDay * d.efficiencyPercent / 100;
  const netElectricityKWhPerDay = grossElectricityKWhPerDay * (1 - d.parasiticPercent / 100);
  const annualOperatingDays = 365 * d.availabilityPercent / 100;
  const annualElectricity = netElectricityKWhPerDay * annualOperatingDays;
  const targetWater = Math.max(0, totalSolids / (d.solidsTarget / 100) - d.feed);
  const slurryMass = d.feed + d.dilution;
  const slurryVolume = slurryMass / 1000; // Assumed slurry density: 1,000 kg/m³.
  const digesterVolume = slurryVolume * d.hrt;
  const olr = digesterVolume > 0 ? volatileSolids / digesterVolume : 0;
  const results = { totalSolids, volatileSolids, methaneM3PerDay, biogasM3PerDay,
    energyKWhPerDay, grossElectricityKWhPerDay, netElectricityKWhPerDay,
    annualOperatingDays, annualElectricity, targetWater, slurryVolume, digesterVolume, olr };
  if (Object.values(results).some(value => !Number.isFinite(value))) {
    throw new RangeError('The selected inputs produce a result outside the calculator numeric range. Check the feed rate and assumptions.');
  }
  return results;
}
