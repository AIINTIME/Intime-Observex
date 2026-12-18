import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const PATH = "/dashboard-sample";
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.skip(({ isMobile }) => isMobile, "Desktop project only. The 390 wide view is covered by the screenshot spec.");

async function open(page: Page, query = "") {
  await page.goto(`${PATH}${query}`);
  await expect(page.getByTestId("sample-banner")).toBeVisible();
}
async function ready(page: Page, query = "") {
  await open(page, query);
  await expect(page.getByTestId("tiles")).toBeVisible();
  await expect(page.getByTestId("echart").first()).toBeVisible();
}
const tileValue = async (page: Page, kpi: number) => (await page.getByTestId(`tile-value-${kpi}`).textContent()) ?? "";

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
}

async function copyIsClean(page: Page) {
  const text = await page.locator("body").innerText();
  expect(text).not.toContain("\u2014"); // em dash
  expect(text).not.toContain("*");
  expect(text).not.toMatch(/(^|\s)#\w/); // hashtag
}

test.describe("dashboard page", () => {
  test("loads with banner, attention strip, ten tiles, lens panel and bottom row", async ({ page }) => {
    await ready(page);
    await expect(page.getByRole("heading", { level: 1, name: "Site Operations Dashboard" })).toBeVisible();
    await expect(page.getByTestId("sample-banner")).toContainText("Sample data");
    await expect(page.getByTestId("attention")).toBeVisible();
    await expect(page.locator('[data-testid^="tile-"][aria-label]')).toHaveCount(10);
    await expect(page.getByTestId("lens-panel").locator('section[data-testid^="chart-"]')).toHaveCount(6);
    await expect(page.getByTestId("mini-map")).toBeVisible();
    await expect(page.getByTestId("latest-events")).toBeVisible();
    await expect(page.getByTestId("ai-summary")).toContainText("AI generated");
    await expect(page.getByTestId("ai-summary")).toContainText("Approved by Site Manager");
    await expect(page.getByTestId("freshness")).toContainText("Data as of 02:01 PM");
    await copyIsClean(page);
  });

  test("only the page title uses Playfair Display", async ({ page }) => {
    await ready(page);
    const h1 = await page.getByRole("heading", { level: 1 }).evaluate((e) => getComputedStyle(e).fontFamily);
    const other = await page.getByTestId("tile-1").locator("h3").evaluate((e) => getComputedStyle(e).fontFamily);
    expect(h1).toMatch(/playfair/i);
    expect(other).not.toMatch(/playfair/i);
  });

  test("tiles show a target only when one is set", async ({ page }) => {
    await ready(page);
    await expect(page.getByTestId("tile-1")).toContainText("Target not set, pilot pending");
    await expect(page.getByTestId("tile-3")).toContainText("Target 92%");
    await expect(page.getByTestId("tile-3")).not.toContainText("pilot pending");
  });

  test("filters change the data and the URL", async ({ page }) => {
    await ready(page);
    const before = await tileValue(page, 1);
    await page.getByLabel("Shift", { exact: true }).selectOption("C");
    await expect(page).toHaveURL(/shift=C/);
    await expect.poll(() => tileValue(page, 1)).not.toBe(before);

    await page.getByLabel("Date range").selectOption("today");
    await expect(page).toHaveURL(/range=today/);
    await page.getByLabel("Date range").selectOption("custom");
    await expect(page.getByLabel("From")).toBeVisible();
    await expect(page.getByLabel("To", { exact: true })).toBeVisible();
  });

  test("the pack filter changes the vocabulary, and the site filter changes the KPI set", async ({ page }) => {
    await ready(page);
    await page.getByLabel("Use-case pack").selectOption("food-processing");
    await expect(page.getByTestId("tile-1")).toContainText("Packs per minute");
    await page.getByLabel("Use-case pack").selectOption("garbage-segregation");
    await expect(page.getByTestId("tile-1")).toContainText("Items per hour");
    await expect(page.locator('[data-testid^="tile-"][aria-label]')).toHaveCount(5);

    await page.getByLabel("Site", { exact: true }).selectOption("site-02");
    await expect(page.getByLabel("Use-case pack")).toHaveValue("all");
    await page.getByLabel("Use-case pack").selectOption("sports");
    await expect(page.getByTestId("tile-1")).toContainText("Plays per minute");
    await expect(page.getByTestId("tile-6")).toContainText("Court utilisation");
    await expect(page.getByTestId("tile-5")).toHaveCount(0);
  });

  test("compare with previous period adds a change line to the tiles", async ({ page }) => {
    await ready(page);
    await expect(page.getByTestId("tile-2")).toContainText("No comparison");
    await page.getByLabel("Compare with previous period").click();
    await expect(page.getByLabel("Compare with previous period")).toBeChecked();
    await expect(page.getByTestId("tile-2")).toContainText("vs previous period");
    await expect(page.getByTestId("tile-2")).not.toContainText("No comparison");
  });

  test("data basis defaults to confirmed only and marks unconfirmed values when included", async ({ page }) => {
    await ready(page);
    await expect(page.getByRole("radio", { name: "Confirmed only" })).toBeChecked();
    await expect(page.getByText("Includes unconfirmed")).toHaveCount(0);
    const rate = parseFloat(await tileValue(page, 5));
    await page.getByText("Include unconfirmed", { exact: true }).click();
    await expect(page).toHaveURL(/basis=all/);
    await expect(page.getByTestId("tile-2")).toContainText("Includes unconfirmed");
    await expect(page.getByTestId("tile-4")).toContainText("Includes unconfirmed");
    await expect(page.getByTestId("tile-5")).toContainText("Includes unconfirmed");
    await expect(page.getByTestId("tile-1")).not.toContainText("Includes unconfirmed");
    await expect.poll(async () => parseFloat(await tileValue(page, 5))).toBeGreaterThan(rate);
  });

  test("lens tabs switch the chart set and work from the keyboard", async ({ page }) => {
    await ready(page);
    await expect(page.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("tab", { name: "Quality and Yield" }).click();
    await expect(page.getByTestId("chart-defect-p")).toBeVisible();
    await expect(page.getByTestId("chart-yield-waterfall")).toBeVisible();
    await expect(page.getByTestId("chart-purity-heat")).toBeVisible();
    await expect(page.getByTestId("chart-count-scatter")).toBeVisible();
    await page.getByRole("tab", { name: "Safety" }).click();
    await expect(page.getByTestId("chart-safety-heat")).toBeVisible();
    await expect(page.getByTestId("chart-safety-pareto")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Review and Health" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("chart-coverage-cal")).toBeVisible();
    await expect(page.getByTestId("chart-coverage-gauge")).toBeVisible();
    await page.getByRole("tab", { name: "Output and Efficiency" }).click();
    await expect(page.getByTestId("chart-util-timeline")).toBeVisible();
    await expect(page.getByTestId("chart-cycle-box")).toBeVisible();
    await expect(page.getByTestId("chart-throughput-stack")).toBeVisible();
  });

  test("tile drill-down opens the lens and brings the chart into view", async ({ page }) => {
    await ready(page);
    await page.getByRole("button", { name: "Open Defect rate charts" }).click();
    await expect(page.getByRole("tab", { name: "Quality and Yield" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("chart-defect-p")).toBeInViewport();
  });

  test("each chart card has KPI number, events link, table view, CSV export, formula tooltip and a text summary", async ({ page }) => {
    await ready(page);
    const card = page.getByTestId("chart-throughput-line");
    await expect(card).toContainText("KPI 1");
    await expect(card.getByRole("link", { name: /View events/ })).toHaveAttribute("href", /\/events\?kpi=1&site=site-01/);
    await card.getByRole("button", { name: /Formula for/ }).click();
    await expect(card.getByRole("tooltip")).toContainText("Items crossing the counting line");
    await page.keyboard.press("Escape");
    await expect(card.getByRole("tooltip")).toHaveCount(0);
    await expect(card.getByTestId("chart-summary")).toContainText("highest");

    const [download] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Export CSV" }).click()]);
    expect(download.suggestedFilename()).toMatch(/^throughput-line-site-01-/);

    await card.getByRole("button", { name: "Table view" }).click();
    await expect(card.getByRole("table")).toBeVisible();
    await expect(card.getByRole("button", { name: "Table view" })).toHaveAttribute("aria-pressed", "true");
    await expect(card.getByRole("columnheader", { name: "Current period" })).toBeVisible();
  });

  test("data gaps are shown as gaps and read as no data in the table, never zero", async ({ page }) => {
    // Day index 8 is 26 Nov 2026 and has a camera outage from 02:00 to 04:59.
    await ready(page, "?range=custom&from=2026-11-26&to=2026-11-26");
    const card = page.getByTestId("chart-throughput-line");
    await expect(card.getByTestId("chart-summary")).toContainText("period with no data");
    await expect(card).toContainText("Hatched areas have no data");
    await card.getByRole("button", { name: "Table view" }).click();
    const row = card.getByRole("row", { name: /^02:00/ });
    await expect(row).toContainText("No data");
    await expect(row).not.toContainText(/\b0\b/);
  });

  test("roles change the default layout", async ({ page }) => {
    await ready(page, "?role=reviewer");
    await expect(page.getByRole("tab", { name: "Review and Health" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-testid^="tile-"][aria-label]').first()).toHaveAttribute("data-testid", "tile-9");
    const attentionY = (await page.getByTestId("attention").boundingBox())!.y;
    const tilesY = (await page.getByTestId("tiles").boundingBox())!.y;
    expect(attentionY).toBeLessThan(tilesY);

    await ready(page, "?role=executive");
    await expect(page.getByRole("tablist")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Trends" })).toBeVisible();
    await expect(page.getByTestId("attention")).toHaveCount(0);
    await expect(page.getByTestId("latest-events")).toHaveCount(0);
    await expect(page.getByTestId("chart-throughput-line")).toBeVisible();
    await expect(page.getByTestId("chart-util-bar")).toHaveCount(0);

    await ready(page, "?role=viewer");
    await expect(page.getByRole("tablist")).toHaveCount(0);
    await expect(page.getByTestId("attention")).toHaveCount(0);
    await expect(page.getByTestId("lens-panel").locator('section[data-testid^="chart-"]')).toHaveCount(6);

    await ready(page, "?role=site-manager");
    await expect(page.getByRole("tab")).toHaveCount(5);
  });

  test("the attention strip links to its pages", async ({ page }) => {
    await ready(page);
    const strip = page.getByTestId("attention");
    await expect(strip.getByRole("link", { name: /Review Queue/ })).toHaveAttribute("href", "/review-queue");
    await expect(strip.getByRole("link", { name: /Active alerts/ })).toHaveAttribute("href", "/alerts");
    await expect(strip.getByRole("link", { name: /Cameras online/ })).toHaveAttribute("href", "/cameras");
    await expect(strip.getByRole("link", { name: /Edge boxes healthy/ })).toHaveAttribute("href", "/edge-devices");
    await expect(strip.getByRole("link", { name: /Open events/ })).toHaveAttribute("href", /events/);
  });

  test("latest events lists confirmed events only", async ({ page }) => {
    await ready(page);
    await expect(page.getByTestId("latest-events").locator("li")).toHaveCount(4);
    await expect(page.getByTestId("latest-events")).not.toContainText("Unconfirmed");
  });
});

test.describe("states", () => {
  test("loading shows skeletons", async ({ page }) => {
    await open(page, "?scenario=loading");
    await expect(page.getByTestId("skeleton")).toBeVisible();
    await expect(page.getByTestId("skeleton")).toHaveAttribute("aria-busy", "true");
    await axe(page);
  });

  test("error shows a retry that recovers", async ({ page }) => {
    await open(page, "?scenario=flaky");
    await expect(page.getByTestId("error-state")).toBeVisible();
    await axe(page);
    await page.getByRole("button", { name: "Retry" }).click();
    await expect(page.getByTestId("tiles")).toBeVisible();
    await expect(page.getByTestId("error-state")).toHaveCount(0);
  });

  test("a permanent error keeps showing the error state", async ({ page }) => {
    await open(page, "?scenario=error");
    await expect(page.getByTestId("error-state")).toBeVisible();
    await page.getByRole("button", { name: "Retry" }).click();
    await expect(page.getByTestId("error-state")).toBeVisible();
  });

  test("no permission", async ({ page }) => {
    await open(page, "?scenario=forbidden");
    await expect(page.getByTestId("no-permission")).toContainText("do not have permission");
    await axe(page);
  });

  test("new site shows onboarding steps", async ({ page }) => {
    await open(page, "?site=site-03");
    const empty = page.getByTestId("empty-new-site");
    await expect(empty).toContainText("No data yet for Site 03 (new)");
    await expect(empty.locator("ol li")).toHaveCount(5);
    await expect(page.getByTestId("tiles")).toHaveCount(0);
    await axe(page);
    await copyIsClean(page);
  });

  test("a range with no data shows its own empty state", async ({ page }) => {
    await open(page, "?range=custom&from=2026-01-01&to=2026-01-07");
    await expect(page.getByTestId("empty-range")).toBeVisible();
    await page.getByRole("button", { name: "Show the last 7 days" }).click();
    await expect(page.getByTestId("tiles")).toBeVisible();
  });

  test("offline edge box shows a banner with the last sync time", async ({ page }) => {
    await ready(page, "?scenario=offline");
    const banner = page.getByTestId("offline-banner");
    await expect(banner).toContainText("Edge box EB-04 is offline");
    await expect(banner).toContainText("Last sync 10:46 AM");
    await expect(page.getByTestId("attention")).toContainText("3 of 4");
    await axe(page);
  });

  test("low coverage shows a warning and low coverage badges", async ({ page }) => {
    await ready(page, "?scenario=lowcoverage");
    await expect(page.getByTestId("low-coverage")).toContainText("below the 90% threshold");
    await expect(page.getByTestId("tile-1")).toContainText("Low coverage");
    await axe(page);
  });

  test("the ready page has no axe violations on every lens", async ({ page }) => {
    await ready(page);
    await axe(page);
    for (const name of ["Output and Efficiency", "Quality and Yield", "Safety", "Review and Health"]) {
      await page.getByRole("tab", { name }).click();
      await expect(page.getByTestId("lens-panel").getByTestId("echart").first()).toBeVisible();
      await axe(page);
    }
    await page.getByRole("tab", { name: "Overview" }).click();
    await page.getByTestId("chart-throughput-line").getByRole("button", { name: "Table view" }).click();
    await axe(page);
    await page.getByLabel("Compare with previous period").click();
    await page.getByText("Include unconfirmed", { exact: true }).click();
    await expect(page.getByTestId("tile-2")).toContainText("Includes unconfirmed");
    await axe(page);
  });
});

test.describe("wall mode", () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test("renders a fixed canvas with larger type and no filters or drill-down controls", async ({ page }) => {
    await ready(page);
    await page.getByRole("button", { name: "Wall mode" }).click();
    const wall = page.getByTestId("wall");
    await expect(wall).toBeVisible();
    await expect(page).toHaveURL(/wall=1/);
    await expect(wall.locator("select, input, a[href], [role=tab]")).toHaveCount(0);
    await expect(wall.getByRole("button")).toHaveCount(1); // Exit only
    await expect(wall.getByRole("button", { name: "Exit Wall mode" })).toBeVisible();
    await expect(wall.getByRole("button", { name: /View events|Table view|Export CSV|Open .* charts/ })).toHaveCount(0);
    const size = await wall.locator("> div").first().boundingBox();
    expect(Math.round(size!.width)).toBe(1920);
    expect(Math.round(size!.height)).toBe(1080);
    const noScroll = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
    expect(noScroll).toBe(true);
    const valueSize = await wall.getByTestId("tile-value-1").evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(valueSize).toBeGreaterThanOrEqual(48);
    await axe(page);
    await copyIsClean(page);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("wall")).toHaveCount(0);
  });

  test("refreshes by itself", async ({ page }) => {
    await page.clock.install();
    let calls = 0;
    page.on("request", (r) => r.url().includes("/mock-api/v1/dashboard") && calls++);
    await open(page, "?wall=1");
    await expect(page.getByTestId("wall")).toBeVisible();
    const first = calls;
    await page.clock.fastForward(31_000);
    await expect.poll(() => calls).toBeGreaterThan(first);
  });
});
