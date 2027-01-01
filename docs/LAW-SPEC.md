# LAW-SPEC: Sweden 2026 Net Salary & State Income Tax (Brytpunkt SEK 660,400 / Skiktgräns SEK 643,000) (`se-lone-netto`)

## 1. Metadata & Effective Window
- **App Slug**: `se-lone-netto`
- **Jurisdiction**: Sweden (SE — Skatteverket)
- **Statute / Scheme**: Inkomstskattelagen (2026 — Kommunalskatt ~32.4%, Statlig Inkomstskatt 20% Above Skiktgräns SEK 643,000 / Brytpunkt SEK 660,400 Under Age 66, & Jobbskatteavdrag Max SEK 53,147)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: SEK (kr); rounded half-up to 2 decimal places (`r2`, integer öre).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Skatteverket (Swedish Tax Agency) | Belopp och procent 2026 — Skiktgräns 643 000 kr, Brytpunkt 660 400 kr (under 66 år), Statlig inkomstskatt 20 % | https://www.skatteverket.se/privat/skatter/beloppochprocent/2026.4.html |
| S2 | Skatteverket (Swedish Tax Agency) | Jobbskatteavdrag 2026 (Max 53 147 kr under 66 år / 37 313 kr från 66 år) & Kommunal skattesats | https://www.skatteverket.se/privat/skatter/arbeteochinkomst/skattetabeller.4.18e1b10334ebe8bc80005221.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualGrossSalarySek` | money (SEK) | `0.00..60000000.00` | `540000.00` | Annual gross employment salary in SEK (under age 66, ungrouped, `<= 2dp`). |
| `municipalTaxRatePct` | decimal (scale 2) | `28.00..36.00` | `32.40` | Municipal + regional income tax rate (*kommunalskatt*). |
| `churchMember` | enum | `false \| true` | `false` | Optional Svenska kyrkan fee (`1.03%` national average). |
| `includePublicServiceFee` | enum | `true \| false` | `true` | Statutory 1% public service fee capped at `SEK 1,184.00/year`. |
| `includeFuneralFee` | enum | `true \| false` | `true` | Mandatory funeral fee (`0.292%` national average). |
| `annualSalaryExchangeSek` | money (SEK) | `0.00..12000000.00` | `0.00` | Optional *Löneväxling* (cross-field guard: must be `<= annualGrossSalarySek`). |

### 3.2 Core Statutory Constants (2026, Under Age 66, S1, S2)
1. **2026 Prisbasbelopp (PBB)**: **`SEK 59,200`**.
2. **2026 Skiktgräns (Taxable Income After Grundavdrag)**: **`SEK 643,000`**.
3. **2026 Brytpunkt (Gross Annual Salary Threshold)**: **`SEK 660,400 / year`** (`SEK 55,033 / month`; includes `SEK 17,400` minimum *grundavdrag* at high incomes).
4. **Statlig Inkomstskatt**: **`20%`** (`0.20`) on taxable income exceeding `SEK 643,000` (equivalently gross income exceeding `SEK 660,400`).
5. **2026 Max Jobbskatteavdrag (Under 66)**: **`SEK 53,147 / year`** (explicitly enforced cap on 67 kap. 7 § IL credit, and never exceeding gross municipal tax).

### 3.3 Exact Calculation Algorithm
```text
taxableGrossAnnualOre = annualGrossSalaryOre - annualSalaryExchangeOre (guard: exchange <= gross)
grundavdragAnnualOre = 63 kap. IL piecewise schedule rounded CEIL to nearest 100 SEK (10,000 öre), capped at taxableGrossAnnualOre (floor 17,400 SEK at high income)
beskattningsbarAnnualOre = max(0, taxableGrossAnnualOre - grundavdragAnnualOre)
kommunalGrossAnnualOre = roundHalfUp(beskattningsbarAnnualOre * municipalTaxRateBps / 10000)
jobbskatteavdragAnnualOre = min(5314700, kommunalGrossAnnualOre, max(0, roundHalfUp(jsaBaseOre * municipalTaxRateBps / 10000)))
kommunalNetAnnualOre = max(0, kommunalGrossAnnualOre - jobbskatteavdragAnnualOre)
aboveBrytpunkt = (taxableGrossAnnualOre > 66040000)
stateTaxAnnualOre = roundHalfUp(max(0, beskattningsbarAnnualOre - 64300000) * 2000 / 10000)
publicServiceAnnualOre = includePublicServiceFee ? min(118400, roundHalfUp(beskattningsbarAnnualOre * 100 / 10000)) : 0
funeralFeeAnnualOre = includeFuneralFee ? roundHalfUp(beskattningsbarAnnualOre * 292 / 100000) : 0
churchFeeAnnualOre = churchMember ? roundHalfUp(beskattningsbarAnnualOre * 103 / 10000) : 0
totalTaxAnnualOre = kommunalNetAnnualOre + stateTaxAnnualOre + publicServiceAnnualOre + funeralFeeAnnualOre + churchFeeAnnualOre
netAnnualOre = max(0, taxableGrossAnnualOre - totalTaxAnnualOre)
netMonthlyOre = max(0, roundHalfUp(taxableGrossAnnualOre / 12) - roundHalfUp(totalTaxAnnualOre / 12))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Annual SEK 600,000 <= SEK 660,400 brytpunkt -> SEK 0 state tax)**: `annualGrossSalarySek=600000, aboveBrytpunkt=false, stateTaxAnnualOre=0` (S1).
2. **Case 2 (Annual SEK 660,400 exact 2026 brytpunkt -> SEK 0 state tax)**: `annualGrossSalarySek=660400, aboveBrytpunkt=false, stateTaxAnnualOre=0` (S1).
3. **Case 3 (Annual SEK 760,400 -> SEK 100,000 above brytpunkt × 20% = SEK 20,000 state tax)**: `annualGrossSalarySek=760400, aboveBrytpunkt=true, stateTaxAnnualOre=2000000` (S1).
4. **Case 4 (Annual SEK 1,000,000 -> SEK 339,600 above brytpunkt × 20% = SEK 67,920 state tax)**: `annualGrossSalarySek=1000000, aboveBrytpunkt=true, stateTaxAnnualOre=6792000` (S1).
5. **Case 5 (2026 Statutory Reference Caps: skiktgräns SEK 643,000, brytpunkt SEK 660,400, max jobbskatteavdrag under 66 = SEK 53,147 enforced at 35.65% Dorotea)**: `skiktgrans2026Ore=64300000, brytpunkt2026Ore=66040000, maxJobbskatteavdragUnder66Ore=5314700, jobbskatteavdragAnnualOre=5314700, isJobbskatteavdragCapped=true` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Sweden 2026 state income tax (skiktgräns 643,000, brytpunkt 660,400, 20% rate, max jobbskatteavdrag 53,147) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B13 NO-SE | `implementation-bug` | MISMATCH (LOW): calc.js matches 2026 skiktgräns/brytpunkt and Cases 1-4, but dynamic jobbskatteavdrag diverges from 53,147 max reference in Case 5. | S1, S2 |
| 2027-01-01 | calculator-kit v1.2 remediation | `verified-enacted-in-force` | Upgraded to `calculator-kit v1.2` (`v1.1.0-shell`) with single-source-of-truth `descriptor.json`, enforced `SEK 53,147.00` statutory cap on 2026 Jobbskatteavdrag (under 66) & exposed statutory reference outputs, verified 34 independent hand-calculated Oracles + 8/8 hard gates. | S1, S2 |
