# se-lone-netto 接手紀錄

## 施工前查核與適用條件

- **查核日期**：2026-12-27（第三期全自動批次產線首發 `v001 · Beta`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定** · ISO 3166-1 alpha-2：`data-region="SE"`（Sweden）。
- **語系與頂列（R127 / Beta 豁免）**：採瑞典文（`sv`）＋英文（`en`）雙語 UI，首選不支援一律回退 `en`；`#language` 收進「？」頂端，手機 `390×844` `<header>` 單行 44px；`tools/directory-names.json` 已填齊全部 18 語系在地名稱。轉正式版前須依 `PERSONA-QA.md` 實測並補齊全 18 語 UI。
- **目標裝置**：全裝置（桌機 `1280×800` 雙欄一屏 `shRatio=1.00`、手機 `390×844` 兩分頁＋吸頂實領條 `shRatio=1.00/1.35`、`@media print` A4 直出）。不適用 Siri 捷徑與硬體感測器。
- **R053 分享歸類**：個人敏感薪資試算工具，`#share` 收進「？」說明彈窗頂端，不帶任何薪資參數，守住主頁極簡與隱私。
- **R130 法規防護**：`calc.js` 匯出 `LAW_META`（`region: 'SE'`, `taxYear: '2025-2026'`, `effectiveFrom: '2025-01-01'`, `reviewDue: '2027-01-01'`, `authority: 'Skatteverket (Swedish Tax Agency)'`, `officialUrl: 'https://www.skatteverket.se/'`），跨過 `reviewDue` 自動於畫面頂端顯示低調黃條 `#lawNoticeBanner`（維持開放試算）；結果區與「？」內皆備齊免責三要素。

## 預覽編號與評審團 2.1 分數

- **版本標記**：`v001 · Beta`（`version.js` 為 `const RELEASE = 'v001';`，頁首純文字 `v001 · Beta by TaiOne`）。
- **評審團 2.1 最終分數**：**94 / 100（0 P0 / 0 P1 / 0 P2）** — R105 / R110 / R099 / R053 / R127 / R130 / R170 / R203 全數 Pass。
  - *第 1 輪（87/100）→ 第 2 輪（94/100）*：修正 `begravningBps10` 上限由 `150` 擴為 `1500`（`0.292%` 精確計算無截斷）、`details.card > summary` 補旋轉指標與 44px 熱區、依稅年動態同步 `#municipality` 下拉稅率、`.toast-undo` 放大至 44px。

## 歷史版本

- 首發 `v001 · Beta`，`history/index.json` 為 `[]`，`tools/blocked-versions.json` 為 `[]`。

## 正式站瀏覽統計與發布狀態

- 使用 `taione` 的 GoatCounter（限定 `/se-lone-netto/` 與 `/se-lone-netto/index.html`）。
- **GH 單線解耦狀態**：已完成乾淨本機 `git commit` 與登記 Local `catalog.mjs`，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 R162 / R181，本對話未執行 `gh repo create` 或 `git push`）。

## 已測項目與結果

- `node --test tools/verify.mjs`：20/20 PASS（含 `sv`/`en` 回退、`LAW_META` 與 `reviewDue`、整數 öre 零尾差守恆、Skiktgräns 20% 門檻、反推目標實領、18 語 `directory-names.json`、離線單檔、`sw.js`、GoatCounter、無孤兒控件）。
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs . --strict`：PASS（0 error, 0 warn）。
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs .`：PASS（8/8 gates）。
- 無頭 Edge CDP 實測：`1280×800` `shRatio=1.00`、`390×844` Tab 1 `shRatio=1.00` / Tab 2 `shRatio=1.35`、`<header>` 44px、全視口 `overflowX=false`。

## 18 語系一句話自然簡介草稿（R040）

- `en`: Calculate your Swedish monthly net salary with Kommunalskatt, 20% Statlig inkomstskatt above Skiktgräns, Grundavdrag, and Jobbskatteavdrag.
- `zh-TW`: 試算瑞典受僱受薪族每月稅後實領，涵蓋地方市政稅、高薪 20% 國稅門檻（Skiktgräns）、基本扣除與工作稅額抵減。
- `zh-CN`: 试算瑞典受雇薪资每月税后实领，涵盖市政税、高薪 20% 国税门槛（Skiktgräns）、基本扣除与工作税额抵减。
- `ja`: スウェーデンの地方税・国税20%（Skiktgräns超過分）・基礎控除・勤労税額控除を反映した手取り給与を即時試算。
- `ko`: 스웨덴 지방세, 고소득 20% 국세(Skiktgräns), 기본공제, 근로세액공제를 반영한 월 실수령액 계산기.
- `es`: Calcula tu salario neto mensual en Suecia con Kommunalskatt, impuesto estatal del 20% sobre Skiktgräns, Grundavdrag y Jobbskatteavdrag.
- `pt`: Calcule seu salário líquido mensal na Suécia com Kommunalskatt, imposto estadual de 20% acima do Skiktgräns, Grundavdrag e Jobbskatteavdrag.
- `fr`: Calculez votre salaire net mensuel en Suède avec Kommunalskatt, impôt d'État de 20 % au-delà du Skiktgräns, Grundavdrag et Jobbskatteavdrag.
- `de`: Berechne dein schwedisches Nettogehalt mit Kommunalskatt, 20 % staatlicher Einkommensteuer über Skiktgräns, Grundavdrag und Jobbskatteavdrag.
- `it`: Calcola lo stipendio netto mensile in Svezia con Kommunalskatt, imposta statale del 20% oltre Skiktgräns, Grundavdrag e Jobbskatteavdrag.
- `ru`: Расчёт чистой зарплаты в Швеции с учётом Kommunalskatt, госналога 20% свыше Skiktgräns, Grundavdrag и Jobbskatteavdrag.
- `tr`: İsveç net maaşınızı Kommunalskatt, Skiktgräns üzeri %20 devlet vergisi, Grundavdrag ve Jobbskatteavdrag ile hesaplayın.
- `ar`: احسب صافي راتبك الشهري في السويد مع ضريبة البلدية وضريبة الدولة 20% فوق Skiktgräns وخصومات Grundavdrag وJobbskatteavdrag.
- `hi`: स्वीडन में नगर कर, Skiktgräns से ऊपर 20% राज्य कर, Grundavdrag और Jobbskatteavdrag के साथ मासिक शुद्ध वेतन की गणना करें।
- `bn`: সুইডেনে পৌর কর, Skiktgräns-এর উপরে ২০% রাষ্ট্রীয় কর, Grundavdrag ও Jobbskatteavdrag সহ মাসিক নিট বেতন হিসাব করুন।
- `id`: Hitung gaji bersih bulanan di Swedia dengan Kommunalskatt, pajak negara 20% di atas Skiktgräns, Grundavdrag, dan Jobbskatteavdrag.
- `vi`: Tính lương thực lĩnh hàng tháng tại Thụy Điển gồm Kommunalskatt, thuế nhà nước 20% vượt Skiktgräns, Grundavdrag và Jobbskatteavdrag.
- `th`: คำนวณเงินเดือนสุทธิรายเดือนในสวีเดน รวมภาษีท้องถิ่น ภาษีรัฐ 20% ส่วนเกิน Skiktgräns ค่าลดหย่อน Grundavdrag และ Jobbskatteavdrag

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T15:27:36.070Z
- **GitHub 儲存庫**：https://github.com/peterkuo/se-lone-netto（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/se-lone-netto/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs se-lone-netto --sync --queue` 投遞至 `webApps` 待合批收錄。

## 2026-12-28 · v002 Beta · 修繕交接

- 原先超額輸入被截斷後仍報價。限制月毛薪 500 萬及年毛薪 6000 萬，反推以顯示整元回代實領。年薪 7200 萬與月實領 700 萬阻擋，4 萬可回算。 手機反推直接顯示毛薪，輸入超限稅率或空值停算。
- 保留 v001 歷史及 Beta 語系，修復版僅本機提交。待獨立驗收通過後由發布員更新 Pages 與上架。
- verify 與回歸 21 項通過，strict lint 0 error / 0 warn，smoke 8/8。Edge 1280×800、390×844 觸控模擬與單檔截圖，2.1 內評 94 分，零 P0／P1。
- R105、R110、R099、R053、R203 通過。目標月實領反推毛薪在手機首屏可見，不需切頁。P2 桌面主字仍為實領，毛薪在旁。

## 2027-01-01 · v003 · `calculator-kit v1.2` (`v1.1.0-shell`) 升級與法規修繕（R0-VERIFIED）

- **測試範圍**：已確認並版本化於 [test-profile.json](../tools/test-profile.json)（`checkedVersion: v003`）。
- **法規修繕（`docs/LAW-SPEC.md` Section 5 → `R0-VERIFIED`）**：
  - 升級為 `calculator-kit v1.2` 單一真相 `tools/calculator-kit/descriptor.json` 編譯引擎（`calc.js` ＋ `calc-descriptor.js` ＋鎖定 `v1.1.0-shell`），全程採 BigInt 整數 öre 與 `HALF_UP` 精算。
  - 修正 2026 年未滿 66 歲 *Jobbskatteavdrag* 缺少 `SEK 53,147.00` 法定上限之差異（例如 Uppsala 32.85% 與 Dorotea 35.65% 精確封頂於 `53,147.00 kr`），並輸出 `skiktgrans2026Ore`（`643,000 kr`）、`brytpunkt2026Ore`（`660,400 kr`）、`maxJobbskatteavdragUnder66Ore`（`53,147 kr`）。
  - 完整保留既有 18 語 `tools/directory-names.json`、瑞典深藍品牌色（`#1e466e`）與瑞典文預設三語 UI（`sv` / `en` / `zh-TW`），補齊 34 組獨立手算 Oracle（`tools/oracles/compact.json` → `index.json` ＋ `r230-probes.json`）。
