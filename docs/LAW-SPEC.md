# LAW-SPEC: Sweden 2026 Net Salary & State Income Tax (Brytpunkt SEK 660,400 / Skiktgräns SEK 643,000) (`se-lone-netto`)

## 1. Metadata & Effective Window
- **App Slug**: `se-lone-netto`
- **Jurisdiction**: Sweden (SE — Skatteverket)
- **Statute / Scheme**: Inkomstskattelagen (2026 — Kommunalskatt ~32.4%, Statlig Inkomstskatt 20% Above Skiktgräns SEK 643,000 / Brytpunkt SEK 660,400 Under Age 66, & Jobbskatteavdrag Max SEK 53,147)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: SEK (kr); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Skatteverket (Swedish Tax Agency) | Belopp och procent 2026 — Skiktgräns 643 000 kr, Brytpunkt 660 400 kr (under 66 år), Statlig inkomstskatt 20 % | https://www.skatteverket.se/privat/skatter/beloppochprocent/2026.4.html |
| S2 | Skatteverket (Swedish Tax Agency) | Jobbskatteavdrag 2026 (Max 53 147 kr under 66 år / 37 313 kr från 66 år) & Kommunal skattesats | https://www.skatteverket.se/privat/skatter/arbeteochinkomst/skattetabeller.4.18e1b10334ebe8bc80005221.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualGrossSalarySek` | number | `>= 0` | `540000` | Annual gross employment salary in SEK (under age 66). |
| `municipalTaxRatePct` | number | `28..36` | `32.40` | Municipal + regional income tax rate (*kommunalskatt*). |

### 3.2 Core Statutory Constants (2026, Under Age 66, S1, S2)
1. **2026 Skiktgräns (Taxable Income After Grundavdrag)**: **`SEK 643,000`**.
2. **2026 Brytpunkt (Gross Annual Salary Threshold)**: **`SEK 660,400 / year`** (`SEK 55,033 / month`; includes `SEK 17,400` minimum *grundavdrag* at high incomes).
3. **Statlig Inkomstskatt**: **`20%`** (`0.20`) on gross income exceeding `SEK 660,400` (equivalently taxable income exceeding `SEK 643,000`).
4. **2026 Max Jobbskatteavdrag (Under 66)**: **`SEK 53,147 / year`**.

### 3.3 Exact Calculation Algorithm
```text
stateTaxSek = round2(max(0, annualGrossSalarySek - 660400) * 0.20)
# High-income grundavdrag = 17,400 SEK; municipal tax on (annualGrossSalarySek - grundavdrag) minus jobbskatteavdrag
aboveBrytpunkt = (annualGrossSalarySek > 660400)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Annual SEK 600,000 <= SEK 660,400 brytpunkt -> SEK 0 state tax)**: `annualGrossSalarySek=600000, aboveBrytpunkt=false, stateTaxSek=0` (S1).
2. **Case 2 (Annual SEK 660,400 exact 2026 brytpunkt -> SEK 0 state tax)**: `annualGrossSalarySek=660400, aboveBrytpunkt=false, stateTaxSek=0` (S1).
3. **Case 3 (Annual SEK 760,400 -> SEK 100,000 above brytpunkt × 20% = SEK 20,000 state tax)**: `annualGrossSalarySek=760400, aboveBrytpunkt=true, stateTaxSek=20000` (S1).
4. **Case 4 (Annual SEK 1,000,000 -> SEK 339,600 above brytpunkt × 20% = SEK 67,920 state tax)**: `annualGrossSalarySek=1000000, aboveBrytpunkt=true, stateTaxSek=67920` (S1).
5. **Case 5 (2026 Statutory Reference Caps: skiktgräns SEK 643,000, brytpunkt SEK 660,400, max jobbskatteavdrag under 66 = SEK 53,147)**: `skiktgrans2026=643000, brytpunkt2026=660400, maxJobbskatteavdragUnder66=53147` (S1, S2).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `LOW`): `calc.js` (`YEAR_PARAMS['2026']`: `skiktgrans=643,000`, `brytpunkt=660,400`, `20%` state tax) matches Cases 1–4 and Case 5 thresholds, but diverges on Case 5's `maxJobbskatteavdragUnder66=53,147` (computing `SEK 52,390.32` dynamically via `(3.027 * 59200 - 17400) * 32.38%` without the `53,147` cap).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Sweden 2026 state income tax (skiktgräns 643,000, brytpunkt 660,400, 20% rate, max jobbskatteavdrag 53,147) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B13 NO-SE | `implementation-bug` | MISMATCH (LOW): calc.js matches 2026 skiktgräns/brytpunkt and Cases 1-4, but dynamic jobbskatteavdrag diverges from 53,147 max reference in Case 5. | S1, S2 |
