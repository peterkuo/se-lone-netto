import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const calc = createRequire(import.meta.url)('../calc.js');

test('annual salary bounds, municipal rate bounds, salary exchange guard, and 2026 JSA cap', () => {
  const base = calc.createDefaultRuntimeState();
  const maxOk = calc.computeSeLoneNetto({ ...base, annualGrossSalarySek: '60000000.00' });
  assert.equal(maxOk.ok, true);
  assert.equal(maxOk.taxableGrossAnnualOre, 6000000000);

  for (const bad of ['60000000.01', '72000000.00', '-1.00', '540,000.00']) {
    assert.equal(calc.computeSeLoneNetto({ ...base, annualGrossSalarySek: bad }).ok, false);
  }

  assert.equal(calc.computeSeLoneNetto({ ...base, annualSalaryExchangeSek: '540000.01' }).ok, false);

  const dorotea = calc.computeSeLoneNetto({ ...base, annualGrossSalarySek: '1000000.00', municipalTaxRatePct: '35.65' });
  assert.equal(dorotea.ok, true);
  assert.equal(dorotea.jobbskatteavdragAnnualOre, 5314700);
  assert.equal(dorotea.isJobbskatteavdragCapped, true);
  assert.equal(dorotea.stateTaxAnnualOre, 6792000);
});
