# SE Net Salary & Tax Calc

[Open the app](https://peterkuo.github.io/se-lone-netto/)

Swedish monthly & annual net salary calculator (**Kommunalskatt**, **Statlig inkomstskatt** 20% above **Skiktgräns**, **Grundavdrag**, and **Jobbskatteavdrag**) for income years **2025–2026**.

- **Region**: Sweden (`SE`, `data-region="SE"`)
- **Status**: `v001 · Beta`
- **Privacy**: 100% local, zero server uploads, works offline as a single portable HTML file (`offline.html`).
- **Features**:
  - Monthly gross, Annual gross, and reverse **Target net → Gross** solver
  - Municipality presets (National average, Stockholm, Göteborg, Malmö, Uppsala, Solna, Österåker, Dorotea) or custom rate
  - Visual Gross-to-Net split bar and **Skiktgräns** (20% state income tax threshold) gauge
  - Optional Swedish Church fee (*Svenska kyrkan*), *Begravningsavgift*, *Löneväxling* (salary exchange), *Förmånsvärde* (taxable benefit), and *Arbetsgivaravgifter* (31.42%)
  - A4 print-ready summary (`@media print`) and bilingual Swedish (`sv`) / English (`en`) UI

## Local Verification

```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
```

## Disclaimer

For personal planning and estimation in Sweden only — not formal tax, payroll, or legal advice. Always verify final tax figures with [Skatteverket](https://www.skatteverket.se/).

## License

MIT License — © 2026 TaiOne
