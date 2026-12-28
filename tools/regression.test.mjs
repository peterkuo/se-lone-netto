import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const calc = createRequire(import.meta.url)('../calc.js');

test('annual and monthly bounds are explicit and gross quotes round-trip', () => {
  const run=(mode,amountOre)=>calc.evaluateSalary({mode,amountOre}).result;
  assert.equal(run('annualGross',6000000000).annual.cashGrossOre,6000000000);
  for(const n of [6000000001,7200000000]) assert.equal(run('annualGross',n).unreachable,true);
  assert.equal(run('targetNet',700000000).unreachable,true);
  const r=run('targetNet',4000000);
  assert.ok(run('monthlyGross',r.monthly.cashGrossOre).monthly.netCashOre>=4000000);
});
