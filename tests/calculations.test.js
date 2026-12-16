import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, calculate, validateInputs } from '../calculations.js';

test('default case reproduces the documented baseline', () => {
  const r = calculate(DEFAULTS);
  assert.ok(Math.abs(r.totalSolids - 200) < 1e-9);
  assert.ok(Math.abs(r.volatileSolids - 160) < 1e-9);
  assert.ok(Math.abs(r.methaneM3PerDay - 32) < 1e-9);
  assert.ok(Math.abs(r.biogasM3PerDay - 53.3333333333) < 1e-8);
  assert.ok(Math.abs(r.energyKWhPerDay - 319.04) < 1e-9);
  assert.ok(Math.abs(r.grossElectricityKWhPerDay - 111.664) < 1e-9);
  assert.ok(Math.abs(r.netElectricityKWhPerDay - 102.73088) < 1e-8);
  assert.ok(Math.abs(r.digesterVolume - 30) < 1e-9);
  assert.ok(Math.abs(r.olr - 5.3333333333) < 1e-8);
  assert.ok(Math.abs(r.targetWater - 1000) < 1e-9);
});

test('invalid moisture is rejected', () => assert.match(validateInputs({ ...DEFAULTS, moisture: 100 }), /Moisture/));
test('negative dilution is rejected', () => assert.match(validateInputs({ ...DEFAULTS, dilution: -1 }), /water/));
test('zero volatile solids returns zero gas without NaN', () => {
  const r = calculate({ ...DEFAULTS, vsTs: 0 });
  assert.equal(r.methaneM3PerDay, 0);
  assert.equal(r.biogasM3PerDay, 0);
  assert.ok(Object.values(r).every(Number.isFinite));
});
test('availability and parasitic load reduce annual net electricity', () => {
  const r = calculate(DEFAULTS);
  assert.ok(r.annualElectricity < r.netElectricityKWhPerDay * 365);
});

test('zero availability yields zero annual electricity', () => {
  const r = calculate({ ...DEFAULTS, availabilityPercent: 0 });
  assert.equal(r.annualElectricity, 0);
  assert.equal(r.annualOperatingDays, 0);
});

test('all reported outputs remain finite for valid edge inputs', () => {
  const r = calculate({ ...DEFAULTS, feed: 0.01, moisture: 99.9, vsTs: 0, dilution: 0, hrt: 1, methanePercent: 100, availabilityPercent: 100, parasiticPercent: 0 });
  assert.ok(Object.values(r).every(Number.isFinite));
});
