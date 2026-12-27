# se-lone-netto — SE Net Salary & Tax Calc

- 使用繁體中文（台灣）撰寫開發與交接文件；公開 HTML／README 以英文為主，UI 採 `(A)` 類雙語（`sv` 瑞典文＋`en` 英文，其餘語系自動回退 `en`）。
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 `data-region="SE"`（Sweden）。
- **法規來源與年度**：Skatteverket & Inkomstskattelagen (1999:1229) 63 kap. (Grundavdrag), 65 kap. 5 § (Statlig inkomstskatt 20% > Skiktgräns), 67 kap. 7 § (Jobbskatteavdrag)，涵蓋 2025 與 2026 年度。
- **核心原則**：
  - 純邏輯集中於 `calc.js`，全數以整數 öre（`1 SEK = 100 öre`）計算，確保零尾差守恆；導出 `LAW_META` 與 `isLawReviewDue()`（`Date.UTC`）。
  - `#language` 收進「？」彈窗頂端（R127），`#share` 收進「？」頂端（R053 個人敏感薪資隱私），`#moreApps` 僅置於「？」底部（R110）。
  - 變動 `index.html`、`style.css`、`calc.js`、`app.js`、`locales.js` 後必重新執行 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs` 與 `stability-lint`／`stability-smoke`。
