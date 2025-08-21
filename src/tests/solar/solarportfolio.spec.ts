import { test, expect } from '@playwright/test';
import { getBaseUrl } from 'config';
import { routerlist } from "../../utils/routerlist";
import { dologin } from "../../utils/utils";
import { SOLAR_KPI } from 'src/utils/constant';
import path from 'path';
import fs from 'fs';
import xlsx from 'xlsx';

test.beforeEach(async ({ page }) => {
    await dologin(page);
});
test("Validate Solar portfolio for Day, Weekly, Monthly, Yearly", async ({ page }) => {
    await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
    await page.waitForTimeout(3000);

    await page.getByText('Overall Portfolio').click();
    await page.getByText('Solar', { exact: true }).click();

    await page.locator('nz-header').getByRole('img').first().click();

    const currentHour = new Date().getHours();
    const expectedGreeting = currentHour >= 5 && currentHour < 12 ? "Good Morning"
        : currentHour >= 12 && currentHour < 18 ? "Good Afternoon"
            : currentHour >= 18 && currentHour < 22 ? "Good Evening"
                : "Good Night";

    const greetingText = await page.locator(SOLAR_KPI.greeting).textContent();
    expect(greetingText).toContain(expectedGreeting);

    const solarExport = await page.textContent(SOLAR_KPI.Solar_Export)
    expect(solarExport?.trim()).not.toBe('-');
    // Match format: "<number> MW / <number> MWp"
    expect(solarExport?.trim()).toMatch(/^\d+(\.\d+)? MW \/ \d+(\.\d+)? MWp$/);
    // Optional: Split and further validate each part
    const [actualMW, totalMWp] = solarExport!.split('/').map(part => part.trim());

    expect(actualMW).toMatch(/^\d+(\.\d+)? MW$/);
    expect(totalMWp).toMatch(/^\d+(\.\d+)? MWp$/);
    const views = ['Day', 'Weekly', 'Monthly', 'Yearly'];
    for (const view of views) {
        // Click the dropdown (currently displaying 'Day' or current selection)
        await page.waitForTimeout(5000);
        await page.getByText(/Day|Weekly|Monthly|Yearly/, { exact: false }).click();
        await page.getByText(view, { exact: true }).click();

        const SOLAR_KPI_Panel = page.locator('radiatics-export-kpi');
        const SOLAR_KPIs_ToClick = ['Active Power', 'CUF', 'PR', 'Yield', 'Revenue', 'CO2 Prevented'];

        for (const text of SOLAR_KPIs_ToClick) {
            const btn = SOLAR_KPI_Panel.getByText(text, { exact: true });
            await btn.waitFor({ state: 'visible' });
            await btn.click();
        }

        const ToatalExport = await page.textContent(SOLAR_KPI.Total_Export)
        expect(ToatalExport?.trim()).not.toBe('-');
        expect(ToatalExport?.trim()).toMatch(/MWh$/);

        // SOLAR_KPI Validations
        const activePowerText = await page.textContent(SOLAR_KPI.activePower);
        expect(activePowerText?.trim()).not.toBe('-');
        expect(activePowerText?.trim()).toMatch(/MW$/);

        const cufPlf = await page.textContent(SOLAR_KPI.CUF);
        expect(cufPlf, 'CUF should not be hyphen and must end with %').not.toContain('-');
        expect(cufPlf?.trim()).toMatch(/%$/);

        const solarPR = await page.textContent(SOLAR_KPI.solarPR);
        expect(solarPR, 'Solar PR should not be hyphen and must end with %').not.toContain('-');
        expect(solarPR?.trim()).toMatch(/%$/);


        const windSpeed = await page.textContent(SOLAR_KPI.Yield);
        expect(windSpeed, 'Yield should not be hyphen and must end with MWh/MWp').not.toContain('-');
        expect(windSpeed?.trim()).toMatch(/MWh\/MWp$/);

        const revenue = await page.textContent(SOLAR_KPI.revenue);
        expect(revenue, 'Revenue should not be hyphen and must start with $').not.toContain('-');
        expect(revenue?.trim()).toMatch(/^\$/);

        const co2 = await page.textContent(SOLAR_KPI.co2);
        expect(co2, 'CO2 Prevented should not be hyphen and must end with Tons').not.toContain('-');
        expect(co2?.trim()).toMatch(/Tons$/);

        const trees = await page.textContent(SOLAR_KPI.trees);
        expect(trees, 'Trees Planted should not be hyphen and must end with Trees').not.toContain('-');
        expect(trees?.trim()).toMatch(/Trees$/);
    }
});
test('Validate Solar portfolio Plant Rank SOLAR_KPIs No hyphens and correct units', async ({ page }) => {

    await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
    await page.getByText('Overall Portfolio').click();
    await page.getByText('Solar', { exact: true }).click();
    await page.waitForTimeout(3000);

    const plantCards = page.locator('radiatics-plant-ranks > div > div > div');
    const plantCount = await plantCards.count();

    const SOLAR_KPIUnits: Record<string, string> = {
        'Active Power': 'MW',
        'Energy': 'MWh',
        'CUF': '%',
        'PR': '%'
    };

    for (let i = 0; i < plantCount; i++) {
        const card = plantCards.nth(i);
        const textContent = await card.textContent();
        const lines = textContent?.split('\n').map(line => line.trim()).filter(Boolean) || [];

        for (let j = 0; j < lines.length - 1; j++) {
            const label = lines[j];
            const value = lines[j + 1];

            if (SOLAR_KPIUnits[label]) {
                // 1. Validate: Should not be just a hyphen "-"
                expect(value, `Solar  [Card ${i + 1}] "${label}" value is hyphen '-'`).not.toBe('-');

                // 2. Validate: Correct format (number + space + unit)
                const expectedUnit = SOLAR_KPIUnits[label];
                const regex = new RegExp(`^\\d+(\\.\\d+)?\\s${expectedUnit}$`);

                expect(value, `Solar  [Card ${i + 1}] "${label}" value "${value}" should match unit format "${expectedUnit}"`).toMatch(regex);
            }
        }
    }
});
test('Validate Solar portfolio Cluster Summary SOLAR_KPIs No hyphen and correct units', async ({ page }) => {
    await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
    await page.getByText('Overall Portfolio').click();
    await page.getByText('Solar', { exact: true }).click();
    await page.waitForTimeout(3000);


    const clusterSummaryCards = page.locator('radiatics-region-summary nz-card');
    const cardCount = await clusterSummaryCards.count();

    for (let i = 0; i < cardCount; i++) {
        const card = clusterSummaryCards.nth(i);
        const textContent = await card.textContent();

        // Safely assert textContent is not null
        expect(textContent, `Card ${i + 1} should have text content`).not.toBeNull();
        const content = textContent as string;

        // Normalize the text: remove newlines and extra spaces
        const normalizedContent = content.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();

        const requiredSOLAR_KPIs = [
            { label: 'No of Plants(?:Location)?', unit: '' },
            { label: 'Capacity', unit: 'MW' },
            { label: 'Export Energy', unit: 'MWh' },
            { label: 'Active Power', unit: 'MW' },
            { label: 'CUF', unit: '%' },
            { label: 'Alarms', unit: '' }
        ];

        for (const { label, unit } of requiredSOLAR_KPIs) {
            const regex = new RegExp(`${label}\\s*([\\d.-]+)\\s*${unit}`, 'i');
            const match = normalizedContent.match(regex);

            expect(match, `${label} missing or not in expected format in card ${i + 1}`).toBeTruthy();

            const value = match?.[1]?.trim();
            expect(value, `${label} value should not be '-' in card ${i + 1}`).not.toBe('-');

            if (value) {
                if (label === 'CUF') {
                    if (value === 'N/A' || value === '') {
                        // If CUF is 'N/A' or empty, skip number validation
                    } else {
                        const num = parseFloat(value);
                        expect(isNaN(num), `${label} value is not a number in card ${i + 1}`).toBeFalsy();
                    }
                } else {
                    const num = parseFloat(value);
                    expect(isNaN(num), `${label} value is not a number in card ${i + 1}`).toBeFalsy();
                }
            }
        }
    }
});
test('validate Solar portfolio tooltip and Graph visibility and content on click', async ({ page }) => {
    await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
    await page.getByText('Overall Portfolio').click();
    await page.getByText('Solar', { exact: true }).click();
    await page.waitForTimeout(3000);

    // Click on the radiatics-info span to show tooltip
    const tooltipTrigger = page.locator(' div > div > nz-space > div:nth-child(2) > span > radiatics-info > span > svg');
    await tooltipTrigger.click();

    // Wait for the tooltip to be visible (assuming it has a specific role or class)
    const tooltip = page.locator('.ant-tooltip-content'); // Change this selector if your tooltip has a custom class
    await expect(tooltip).toBeVisible();

    // Validate tooltip content
    const expectedText = ['ColorsDeviation(%)<-5 %-2 to -5%>-2%No recent CommInsufficient data for PR'];

    for (const text of expectedText) {
        await expect(tooltip).toContainText(text);

    }

});
test('Validate Solar portfolio Excel for export Graph has no hyphens in  number fields', async ({ page }) => {
    test.setTimeout(150000);
    // Go to portfolio page
    await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);

    await page.getByText('Overall Portfolio').click();
    await page.getByText('Solar', { exact: true }).click();

    await page.waitForTimeout(60000);
    await page.locator('radiatics-menu-button').getByRole('button').click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByText('Export csv').click();
    const download = await downloadPromise;

    // Use process.cwd() as the base path
    const filePath = path.join(process.cwd(), 'solar_graph.xlsx');
    await download.saveAs(filePath);

    expect(fs.existsSync(filePath)).toBe(true);

    const workbook = xlsx.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json<Record<string, any>>(sheet);

    const fieldsToCheck = [
        'Capacity(MW)',
        'Export energy(MWh)',
        'Active power(MW)',
        'Peak power(MW)',
        'Alerts'
    ];

    for (const row of data) {
        for (const field of fieldsToCheck) {
            expect(row[field]).not.toBe('-');
        }
    }
});
test('Validate Solar portfolio Excel export for Table has no hyphens in number fields', async ({ page }) => {
    test.setTimeout(150000);
    // Go to portfolio page
    await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
    await page.getByText('Overall Portfolio').click();
    await page.getByText('Solar', { exact: true }).click();
    await page.locator('nz-switch').getByRole('button').click();
    await page.waitForTimeout(60000);
    await page.locator('radiatics-menu-button').getByRole('button').click();
    const download1Promise = page.waitForEvent('download');
    await page.getByText('Export csv').click();
    const download = await download1Promise;


    // Use process.cwd() as the base path
    const filePath = path.join(process.cwd(), 'solar_table.xlsx');
    await download.saveAs(filePath);

    expect(fs.existsSync(filePath)).toBe(true);

    const workbook = xlsx.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json<Record<string, any>>(sheet);

    const fieldsToCheck = [
        'Capacity(MW)',
        'Export energy(MWh)',
        'Active power(MW)',
        'Peak power(MW)',
        'Alerts'
    ];

    for (const row of data) {
        for (const field of fieldsToCheck) {
            expect(row[field]).not.toBe('-');
        }
    }
});
test('Validate Solar portfolio Table row values do not contain hyphens', async ({ page }) => {
    test.setTimeout(150000);
    // Go to portfolio page
    await page.goto(`${getBaseUrl()}${routerlist.SOLAR_PORTFOLIO}`);
    await page.getByText('Overall Portfolio').click();
    await page.getByText('Solar', { exact: true }).click();
    await page.waitForTimeout(3000);

    await page.locator('nz-switch').getByRole('button').click();
    await page.waitForTimeout(10000);
    const rows = await page.locator('radiatics-plant-table-view table tbody tr');
    const rowCount = await rows.count();

    for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i);
        const cells = await row.locator('td');
        const cellTexts = await cells.allTextContents();

        // Check numeric cells (usually after plant name and location)
        for (let j = 2; j < cellTexts.length; j++) {
            const value = cellTexts[j].trim();
            expect(value).not.toBe('-');
        }
    }
});