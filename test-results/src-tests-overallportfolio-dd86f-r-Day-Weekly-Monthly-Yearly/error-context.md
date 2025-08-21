# Test info

- Name: Validate overall portfolio for Day, Weekly, Monthly, Yearly
- Location: D:\SMART GRIDS\repo\radiatics-ui-test-v2\src\tests\overallportfolio.spec.ts:14:1

# Error details

```
Error: Wind Speed should not be hyphen and must end with m/s

expect(received).not.toContain(expected) // indexOf

Expected substring: not "-"
Received string:        " - m/s"
    at D:\SMART GRIDS\repo\radiatics-ui-test-v2\src\tests\overallportfolio.spec.ts:77:84
```

# Page snapshot

```yaml
- img
- radio "CMS" [checked]
- text: CMS
- radio "CMMS"
- text: CMMS
- list:
  - listitem: Home
  - listitem: Plant
  - listitem: Analytics
  - listitem: Reports
- list:
  - listitem
  - listitem
  - listitem
  - listitem:
    - img "Theme Toggle"
  - listitem:
    - img
- text: Good Afternoon , here is the summary for this Overall Portfolio
- textbox
- text: Country
- textbox
- text: Region
- textbox
- text: State
- textbox
- text: Plants
- button [disabled]
- paragraph: Total Export for this Day
- text: 2,001.03 MWh 150.4 MW 320 MW / 418.34 MWp Active Power 81.27 MW CUF / PLF 32.34 % Solar PR 79.16 % Wind Speed - m/s Revenue $ 4.85 CO2 Prevented 1660.86 Tons Plant Status 03 01 Planted 0 Trees
- paragraph: Top Ranked Plants by Energy
- text: 1 CSBPL250MW
- img
- text: Jaisalmer Active Power 81.27 MW Energy 1,940.40 MWh CUF 32.34 % PR 79.16 % 2 PWEPL_70.4MW
- img
- text: Palsi Active Power - MW Energy 60.63 MWh PLF - % Wind Speed - m/s 3 PWEGPL_80MW
- img
- text: Mirkala Active Power - MW Energy 0.00 MWh PLF - % Wind Speed - m/s 4 Motala_100MW
- img
- text: None Active Power 0.00 MW Energy 0.00 MWh CUF 0.00 % PR 0.00 % Cluster Summary All Rajasthan
- textbox
- text: More
- textbox
- text: State Rajasthan No of Plants 1 Capacity 250.00 MW Export Energy 1940.40 MWh Active Power 81.27 MW CUF 32.34 % Alarms 0 Maharashtra No of Plants 3 Capacity 80.00 MW Export Energy 60.64 MWh Active Power 0.00 MW CUF/PLF 0.00 % Alarms 0
- button
- button
- button
- button:
  - img
- button:
  - img
- button:
  - img
- button:
  - img
- button "Zoom in"
- button "Zoom out" [disabled]
```

# Test source

```ts
   1 | import { test, expect } from '@playwright/test';
   2 | import { getBaseUrl } from "../../config";
   3 | import { routerlist } from "../utils/routerlist";
   4 | import { dologin } from "../utils/utils";
   5 | import { KPI } from 'src/utils/constant';
   6 | import path from 'path';
   7 | import fs from 'fs';
   8 | import xlsx from 'xlsx';
   9 |
   10 | test.beforeEach(async ({ page }) => {
   11 |   await dologin(page);
   12 | });
   13 |
   14 | test("Validate overall portfolio for Day, Weekly, Monthly, Yearly", async ({ page }) => {
   15 |   await page.goto(`${getBaseUrl()}${routerlist.OVERALL_PORTFOLIO}`);
   16 |   await page.waitForTimeout(3000);
   17 |
   18 |   await page.locator('nz-header').getByRole('img').first().click();
   19 |
   20 |   const currentHour = new Date().getHours();
   21 |   const expectedGreeting = currentHour >= 5 && currentHour < 12 ? "Good Morning"
   22 |     : currentHour >= 12 && currentHour < 18 ? "Good Afternoon"
   23 |       : currentHour >= 18 && currentHour < 22 ? "Good Evening"
   24 |         : "Good Night";
   25 |
   26 |   const greetingText = await page.locator(KPI.greeting).textContent();
   27 |   expect(greetingText).toContain(expectedGreeting);
   28 |
   29 |   const WindExport = await page.textContent(KPI.Wind_export)
   30 |   expect(WindExport?.trim()).not.toBe('-');
   31 |   expect(WindExport?.trim()).toMatch(/MW$/);
   32 |
   33 |   const solarExport = await page.textContent(KPI.Solar_Export)
   34 |   expect(solarExport?.trim()).not.toBe('-');
   35 |   // Match format: "<number> MW / <number> MWp"
   36 |   expect(solarExport?.trim()).toMatch(/^\d+(\.\d+)? MW \/ \d+(\.\d+)? MWp$/);
   37 |   // Optional: Split and further validate each part
   38 |   const [actualMW, totalMWp] = solarExport!.split('/').map(part => part.trim());
   39 |
   40 |   expect(actualMW).toMatch(/^\d+(\.\d+)? MW$/);
   41 |   expect(totalMWp).toMatch(/^\d+(\.\d+)? MWp$/);
   42 |   const views = ['Day', 'Weekly', 'Monthly', 'Yearly'];
   43 |   for (const view of views) {
   44 |     // Click the dropdown (currently displaying 'Day' or current selection)
   45 |     await page.waitForTimeout(2000);
   46 |     await page.getByText(/Day|Weekly|Monthly|Yearly/, { exact: false }).click();
   47 |     await page.getByText(view, { exact: true }).click();
   48 |
   49 |
   50 |     const kpiPanel = page.locator('radiatics-export-kpi');
   51 |     const kpisToClick = ['Active Power', 'CUF / PLF', 'Solar PR', 'Wind Speed', 'Revenue', 'CO2 Prevented'];
   52 |
   53 |     for (const text of kpisToClick) {
   54 |       const btn = kpiPanel.getByText(text, { exact: true });
   55 |       await btn.waitFor({ state: 'visible' });
   56 |       await btn.click();
   57 |     }
   58 |
   59 |     const ToatalExport = await page.textContent(KPI.Total_Export)
   60 |     expect(ToatalExport?.trim()).not.toBe('-');
   61 |     expect(ToatalExport?.trim()).toMatch(/MWh$/);
   62 |
   63 |     // KPI Validations
   64 |     const activePowerText = await page.textContent(KPI.activePower);
   65 |     expect(activePowerText?.trim()).not.toBe('-');
   66 |     expect(activePowerText?.trim()).toMatch(/MW$/);
   67 |
   68 |     const cufPlf = await page.textContent(KPI.CUF_PLF);
   69 |     expect(cufPlf, 'CUF/PLF should not be hyphen and must end with %').not.toContain('-');
   70 |     expect(cufPlf?.trim()).toMatch(/%$/);
   71 |
   72 |     const solarPR = await page.textContent(KPI.solarPR);
   73 |     expect(solarPR, 'Solar PR should not be hyphen and must end with %').not.toContain('-');
   74 |     expect(solarPR?.trim()).toMatch(/%$/);
   75 |
   76 |     const windSpeed = await page.textContent(KPI.windSpeed);
>  77 |     expect(windSpeed, 'Wind Speed should not be hyphen and must end with m/s').not.toContain('-');
      |                                                                                    ^ Error: Wind Speed should not be hyphen and must end with m/s
   78 |     expect(windSpeed?.trim()).toMatch(/m\/s$/);
   79 |
   80 |     const revenue = await page.textContent(KPI.revenue);
   81 |     expect(revenue, 'Revenue should not be hyphen and must start with $').not.toContain('-');
   82 |     expect(revenue?.trim()).toMatch(/^\$/);
   83 |
   84 |     const co2 = await page.textContent(KPI.co2);
   85 |     expect(co2, 'CO2 Prevented should not be hyphen and must end with Tons').not.toContain('-');
   86 |     expect(co2?.trim()).toMatch(/Tons$/);
   87 |
   88 |     const trees = await page.textContent(KPI.trees);
   89 |     expect(trees, 'Trees Planted should not be hyphen and must end with Trees').not.toContain('-');
   90 |     expect(trees?.trim()).toMatch(/Trees$/);
   91 |   }
   92 | });
   93 |
   94 | test('Validate Plant Rank KPIs No hyphens and correct units', async ({ page }) => {
   95 |   await page.goto(`${getBaseUrl()}${routerlist.OVERALL_PORTFOLIO}`);
   96 |   await page.waitForTimeout(3000);
   97 |
   98 |   const plantCards = page.locator('radiatics-plant-ranks > div > div > div');
   99 |   const plantCount = await plantCards.count();
  100 |
  101 |   const kpiUnits: Record<string, string> = {
  102 |     'Active Power': 'MW',
  103 |     'Energy': 'MWh',
  104 |     'CUF': '%',
  105 |     'PLF': '%',
  106 |     'PR': '%',
  107 |     'Wind Speed': 'm/s',
  108 |   };
  109 |
  110 |   for (let i = 0; i < plantCount; i++) {
  111 |     const card = plantCards.nth(i);
  112 |     const textContent = await card.textContent();
  113 |     const lines = textContent?.split('\n').map(line => line.trim()).filter(Boolean) || [];
  114 |
  115 |     for (let j = 0; j < lines.length - 1; j++) {
  116 |       const label = lines[j];
  117 |       const value = lines[j + 1];
  118 |
  119 |       if (kpiUnits[label]) {
  120 |         // 1. Validate: Should not be just a hyphen "-"
  121 |         expect(value, `❌ [Card ${i + 1}] "${label}" value is hyphen '-'`).not.toBe('-');
  122 |
  123 |         // 2. Validate: Correct format (number + space + unit)
  124 |         const expectedUnit = kpiUnits[label];
  125 |         const regex = new RegExp(`^\\d+(\\.\\d+)?\\s${expectedUnit}$`);
  126 |
  127 |         expect(value, `❌ [Card ${i + 1}] "${label}" value "${value}" should match unit format "${expectedUnit}"`).toMatch(regex);
  128 |       }
  129 |     }
  130 |   }
  131 | });
  132 |
  133 | test('Validate Cluster Summary KPIs No hyphen and correct units', async ({ page }) => {
  134 |   await page.goto(`${getBaseUrl()}${routerlist.OVERALL_PORTFOLIO}`);
  135 |   await page.waitForTimeout(3000);
  136 |
  137 |   const clusterSummaryCards = page.locator('radiatics-region-summary nz-card');
  138 |   const cardCount = await clusterSummaryCards.count();
  139 |
  140 |   for (let i = 0; i < cardCount; i++) {
  141 |     const card = clusterSummaryCards.nth(i);
  142 |     const textContent = await card.textContent();
  143 |
  144 |     // Safely assert textContent is not null
  145 |     expect(textContent, `Card ${i + 1} should have text content`).not.toBeNull();
  146 |     const content = textContent as string;
  147 |
  148 |     const requiredKPIs = [
  149 |       { label: 'No of Plants(?:Location)?', unit: '' },
  150 |       { label: 'Capacity', unit: 'MW' },
  151 |       { label: 'Export Energy', unit: 'MWh' },
  152 |       { label: 'Active Power', unit: 'MW' },
  153 |       { label: 'CUF(?:/PLF)?', unit: '%' },
  154 |       { label: 'Alarms', unit: '' }
  155 |     ];
  156 |
  157 |     for (const { label, unit } of requiredKPIs) {
  158 |       const regex = new RegExp(`${label}\\s*([\\d.-]+)\\s*${unit}`, 'i');
  159 |       const match = content.match(regex);
  160 |
  161 |       expect(match, `${label} missing or not in expected format in card ${i + 1}`).toBeTruthy();
  162 |
  163 |       const value = match?.[1]?.trim();
  164 |       expect(value, `${label} value should not be '-' in card ${i + 1}`).not.toBe('-');
  165 |
  166 |       // Optional numeric check
  167 |       if (value) {
  168 |         if (label === 'CUF' || label === 'PLF' || label === 'CUF/PLF') {
  169 |           // For CUF/PLF, allow non-numeric values like 'N/A' or empty string
  170 |           if (value === 'N/A' || value === '') {
  171 |
  172 |           } else {
  173 |             const num = parseFloat(value);
  174 |             expect(isNaN(num), `${label} value is not a number in card ${i + 1}`).toBeFalsy();
  175 |           }
  176 |         } else {
  177 |           // For other KPIs, ensure they are numeric
```