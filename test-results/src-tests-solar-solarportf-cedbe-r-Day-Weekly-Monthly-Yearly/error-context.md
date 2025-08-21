# Test info

- Name: Validate Solar portfolio for Day, Weekly, Monthly, Yearly
- Location: D:\SMART GRIDS\repo\radiatics-ui-test-v2\src\tests\solar\solarportfolio.spec.ts:13:1

# Error details

```
Error: Yield should not be hyphen and must end with MWh/MWp

expect(received).not.toContain(expected) // indexOf

Expected substring: not "-"
Received string:        " - MWh/MWp"
    at D:\SMART GRIDS\repo\radiatics-ui-test-v2\src\tests\solar\solarportfolio.spec.ts:75:87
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
- text: Good Afternoon , here is the summary for this Solar Portfolio
- textbox
- text: Country
- textbox
- text: Region
- textbox
- text: State
- textbox
- text: Plants
- button [disabled]
- paragraph: Total Export for this Weekly
- text: 3,953.00 MWh 320 MW / 418.34 MWp Active Power 81.27 MW CUF 32.94 % PR 79.35 % Yield 5.89 MWh/MWp Revenue $ 9.88 CO2 Prevented 3280.99 Tons Plant Status 02 00 Planted 0 Trees
- paragraph: Top Ranked Plants by Energy
- text: 1 CSBPL250MW
- img
- text: Jaisalmer Active Power 81.27 MW Energy 1,940.40 MWh CUF 32.34 % PR 79.16 % 2 Motala_100MW
- img
- text: None Active Power 0.00 MW Energy 0.00 MWh CUF 0.00 % PR 0.00 % Cluster Summary All Rajasthan
- textbox
- text: More
- textbox
- text: State Rajasthan No of Plants 1 Capacity 250.00 MW Export Energy 1940.40 MWh Active Power 81.27 MW CUF 32.34 % Alarms 534533 Maharashtra No of Plants 1 Capacity 70.00 MW Export Energy 0.00 MWh Active Power 0.00 MW CUF 0.00 % Alarms 8918
- button
- button
- button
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
   2 | import { getBaseUrl } from 'config';
   3 | import { routerlist } from "../../utils/routerlist";
   4 | import { dologin } from "../../utils/utils";
   5 | import { SOLAR_KPI } from 'src/utils/constant';
   6 | import path from 'path';
   7 | import fs from 'fs';
   8 | import xlsx from 'xlsx';
   9 |
   10 | test.beforeEach(async ({ page }) => {
   11 |     await dologin(page);
   12 | });
   13 | test("Validate Solar portfolio for Day, Weekly, Monthly, Yearly", async ({ page }) => {
   14 |     await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
   15 |     await page.waitForTimeout(3000);
   16 |
   17 |     await page.getByText('Overall Portfolio').click();
   18 |     await page.getByText('Solar', { exact: true }).click();
   19 |
   20 |     await page.locator('nz-header').getByRole('img').first().click();
   21 |
   22 |     const currentHour = new Date().getHours();
   23 |     const expectedGreeting = currentHour >= 5 && currentHour < 12 ? "Good Morning"
   24 |         : currentHour >= 12 && currentHour < 18 ? "Good Afternoon"
   25 |             : currentHour >= 18 && currentHour < 22 ? "Good Evening"
   26 |                 : "Good Night";
   27 |
   28 |     const greetingText = await page.locator(SOLAR_KPI.greeting).textContent();
   29 |     expect(greetingText).toContain(expectedGreeting);
   30 |
   31 |     const solarExport = await page.textContent(SOLAR_KPI.Solar_Export)
   32 |     expect(solarExport?.trim()).not.toBe('-');
   33 |     // Match format: "<number> MW / <number> MWp"
   34 |     expect(solarExport?.trim()).toMatch(/^\d+(\.\d+)? MW \/ \d+(\.\d+)? MWp$/);
   35 |     // Optional: Split and further validate each part
   36 |     const [actualMW, totalMWp] = solarExport!.split('/').map(part => part.trim());
   37 |
   38 |     expect(actualMW).toMatch(/^\d+(\.\d+)? MW$/);
   39 |     expect(totalMWp).toMatch(/^\d+(\.\d+)? MWp$/);
   40 |     const views = ['Day', 'Weekly', 'Monthly', 'Yearly'];
   41 |     for (const view of views) {
   42 |         // Click the dropdown (currently displaying 'Day' or current selection)
   43 |         await page.waitForTimeout(5000);
   44 |         await page.getByText(/Day|Weekly|Monthly|Yearly/, { exact: false }).click();
   45 |         await page.getByText(view, { exact: true }).click();
   46 |
   47 |         const SOLAR_KPI_Panel = page.locator('radiatics-export-kpi');
   48 |         const SOLAR_KPIs_ToClick = ['Active Power', 'CUF', 'PR', 'Yield', 'Revenue', 'CO2 Prevented'];
   49 |
   50 |         for (const text of SOLAR_KPIs_ToClick) {
   51 |             const btn = SOLAR_KPI_Panel.getByText(text, { exact: true });
   52 |             await btn.waitFor({ state: 'visible' });
   53 |             await btn.click();
   54 |         }
   55 |
   56 |         const ToatalExport = await page.textContent(SOLAR_KPI.Total_Export)
   57 |         expect(ToatalExport?.trim()).not.toBe('-');
   58 |         expect(ToatalExport?.trim()).toMatch(/MWh$/);
   59 |
   60 |         // SOLAR_KPI Validations
   61 |         const activePowerText = await page.textContent(SOLAR_KPI.activePower);
   62 |         expect(activePowerText?.trim()).not.toBe('-');
   63 |         expect(activePowerText?.trim()).toMatch(/MW$/);
   64 |
   65 |         const cufPlf = await page.textContent(SOLAR_KPI.CUF);
   66 |         expect(cufPlf, 'CUF should not be hyphen and must end with %').not.toContain('-');
   67 |         expect(cufPlf?.trim()).toMatch(/%$/);
   68 |
   69 |         const solarPR = await page.textContent(SOLAR_KPI.solarPR);
   70 |         expect(solarPR, 'Solar PR should not be hyphen and must end with %').not.toContain('-');
   71 |         expect(solarPR?.trim()).toMatch(/%$/);
   72 |
   73 |
   74 |         const windSpeed = await page.textContent(SOLAR_KPI.Yield);
>  75 |         expect(windSpeed, 'Yield should not be hyphen and must end with MWh/MWp').not.toContain('-');
      |                                                                                       ^ Error: Yield should not be hyphen and must end with MWh/MWp
   76 |         expect(windSpeed?.trim()).toMatch(/MWh\/MWp$/);
   77 |
   78 |         const revenue = await page.textContent(SOLAR_KPI.revenue);
   79 |         expect(revenue, 'Revenue should not be hyphen and must start with $').not.toContain('-');
   80 |         expect(revenue?.trim()).toMatch(/^\$/);
   81 |
   82 |         const co2 = await page.textContent(SOLAR_KPI.co2);
   83 |         expect(co2, 'CO2 Prevented should not be hyphen and must end with Tons').not.toContain('-');
   84 |         expect(co2?.trim()).toMatch(/Tons$/);
   85 |
   86 |         const trees = await page.textContent(SOLAR_KPI.trees);
   87 |         expect(trees, 'Trees Planted should not be hyphen and must end with Trees').not.toContain('-');
   88 |         expect(trees?.trim()).toMatch(/Trees$/);
   89 |     }
   90 | });
   91 | test('Validate Solar portfolio Plant Rank SOLAR_KPIs No hyphens and correct units', async ({ page }) => {
   92 |
   93 |     await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
   94 |     await page.getByText('Overall Portfolio').click();
   95 |     await page.getByText('Solar', { exact: true }).click();
   96 |     await page.waitForTimeout(3000);
   97 |
   98 |     const plantCards = page.locator('radiatics-plant-ranks > div > div > div');
   99 |     const plantCount = await plantCards.count();
  100 |
  101 |     const SOLAR_KPIUnits: Record<string, string> = {
  102 |         'Active Power': 'MW',
  103 |         'Energy': 'MWh',
  104 |         'CUF': '%',
  105 |         'PR': '%'
  106 |     };
  107 |
  108 |     for (let i = 0; i < plantCount; i++) {
  109 |         const card = plantCards.nth(i);
  110 |         const textContent = await card.textContent();
  111 |         const lines = textContent?.split('\n').map(line => line.trim()).filter(Boolean) || [];
  112 |
  113 |         for (let j = 0; j < lines.length - 1; j++) {
  114 |             const label = lines[j];
  115 |             const value = lines[j + 1];
  116 |
  117 |             if (SOLAR_KPIUnits[label]) {
  118 |                 // 1. Validate: Should not be just a hyphen "-"
  119 |                 expect(value, `Solar  [Card ${i + 1}] "${label}" value is hyphen '-'`).not.toBe('-');
  120 |
  121 |                 // 2. Validate: Correct format (number + space + unit)
  122 |                 const expectedUnit = SOLAR_KPIUnits[label];
  123 |                 const regex = new RegExp(`^\\d+(\\.\\d+)?\\s${expectedUnit}$`);
  124 |
  125 |                 expect(value, `Solar  [Card ${i + 1}] "${label}" value "${value}" should match unit format "${expectedUnit}"`).toMatch(regex);
  126 |             }
  127 |         }
  128 |     }
  129 | });
  130 | test('Validate Solar portfolio Cluster Summary SOLAR_KPIs No hyphen and correct units', async ({ page }) => {
  131 |     await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
  132 |     await page.getByText('Overall Portfolio').click();
  133 |     await page.getByText('Solar', { exact: true }).click();
  134 |     await page.waitForTimeout(3000);
  135 |
  136 |
  137 |     const clusterSummaryCards = page.locator('radiatics-region-summary nz-card');
  138 |     const cardCount = await clusterSummaryCards.count();
  139 |
  140 |     for (let i = 0; i < cardCount; i++) {
  141 |         const card = clusterSummaryCards.nth(i);
  142 |         const textContent = await card.textContent();
  143 |
  144 |         // Safely assert textContent is not null
  145 |         expect(textContent, `Card ${i + 1} should have text content`).not.toBeNull();
  146 |         const content = textContent as string;
  147 |
  148 |         // Normalize the text: remove newlines and extra spaces
  149 |         const normalizedContent = content.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
  150 |
  151 |         const requiredSOLAR_KPIs = [
  152 |             { label: 'No of Plants(?:Location)?', unit: '' },
  153 |             { label: 'Capacity', unit: 'MW' },
  154 |             { label: 'Export Energy', unit: 'MWh' },
  155 |             { label: 'Active Power', unit: 'MW' },
  156 |             { label: 'CUF', unit: '%' },
  157 |             { label: 'Alarms', unit: '' }
  158 |         ];
  159 |
  160 |         for (const { label, unit } of requiredSOLAR_KPIs) {
  161 |             const regex = new RegExp(`${label}\\s*([\\d.-]+)\\s*${unit}`, 'i');
  162 |             const match = normalizedContent.match(regex);
  163 |
  164 |             expect(match, `${label} missing or not in expected format in card ${i + 1}`).toBeTruthy();
  165 |
  166 |             const value = match?.[1]?.trim();
  167 |             expect(value, `${label} value should not be '-' in card ${i + 1}`).not.toBe('-');
  168 |
  169 |             if (value) {
  170 |                 if (label === 'CUF') {
  171 |                     if (value === 'N/A' || value === '') {
  172 |                         // If CUF is 'N/A' or empty, skip number validation
  173 |                     } else {
  174 |                         const num = parseFloat(value);
  175 |                         expect(isNaN(num), `${label} value is not a number in card ${i + 1}`).toBeFalsy();
```