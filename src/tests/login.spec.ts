import { test } from "@playwright/test";
import { getBaseUrl } from "../../config";
import { routerlist } from "../utils/routerlist";
import { dologin } from "../utils/utils";

test.beforeEach(async ({ page }) => {
  await dologin(page);
});

test("Validate login", async ({ page }) => {
  await page.goto(`${getBaseUrl()}${routerlist.LOGIN}`);
  await page.waitForTimeout(4000);
});
