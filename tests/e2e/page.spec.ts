import { expect, pageText, test } from "./fixtures";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const SECTION_IDS = ["top", "how-it-works", "use-cases", "platform", "trust", "rollout", "faq", "discovery-call"];

test.describe("landing page", () => {
  test("shows the sections in order with one h1", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Know what happens on your site. Confirm it before you act.");
    const order = await page.evaluate((ids) => ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? -1), SECTION_IDS);
    expect(order.every((top) => top !== -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });

  test("hero is six videos tiled edge to edge, with the logo and Vision label beside it and no navbar", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("#top");
    await expect(hero.locator("video")).toHaveCount(6);
    await expect(hero.locator("img[src='/logo.jpeg']")).toHaveCount(1);
    await expect(hero.getByText("Vision", { exact: true })).toBeVisible();
    await expect(page.getByRole("banner")).toHaveCount(0);
    const boxes = await hero.locator("video").evaluateAll((videos) => videos.map((v) => v.getBoundingClientRect().toJSON()));
    const tile = boxes[0];
    for (const box of boxes) {
      expect(Math.abs(box.width - tile.width)).toBeLessThan(1.5);
      expect(Math.abs(box.height - tile.height)).toBeLessThan(1.5);
    }
    const area = boxes.reduce((sum, box) => sum + box.width * box.height, 0);
    const heroBox = await hero.boundingBox();
    expect(Math.abs(area - heroBox!.width * heroBox!.height) / area).toBeLessThan(0.01);
  });

  test("lists all platform pages and the Platform AI rule", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#platform li")).toHaveCount(18);
    await expect(page.locator("#platform")).toContainText("It never counts and never decides.");
  });

  test("copy has no em dash, asterisk or hashtag and keeps every label", async ({ page }) => {
    await page.goto("/");
    const text = await pageText(page);
    expect(text).not.toMatch(/[\u2014*#]/);
    expect(text.match(/\[TO CONFIRM\]/g)?.length ?? 0).toBeGreaterThanOrEqual(8);
    expect(text.match(/Roadmap/g)?.length ?? 0).toBeGreaterThanOrEqual(4);
    expect(text.match(/Planned/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
    await expect(page.locator("#use-cases")).toContainText("A counting pilot is the suggested first step [TO CONFIRM].");
    await expect(page.locator("#faq")).toContainText("Data residency and retention are [TO CONFIRM].");
    await expect(page.locator("#faq")).toContainText("Supported cameras are [TO CONFIRM].");
    await expect(page.locator("#faq")).toContainText("Languages are [TO CONFIRM].");
    await expect(page.locator("#trust")).toContainText("Bangladesh and UAE [TO CONFIRM]");
    await expect(page.getByRole("contentinfo")).toContainText("Kolkata (HQ)");
    await expect(page.getByRole("contentinfo")).toContainText("Dhaka");
    await expect(page.getByRole("contentinfo")).toContainText("Dubai");
  });

  test("marks roadmap items", async ({ page }) => {
    await page.goto("/");
    for (const label of ["Thermal hotspots", "Biosensor fusion"]) {
      await expect(page.locator("#use-cases li", { hasText: label })).toContainText("Roadmap");
    }
    for (const label of ["Hi and Hello", "BossAI and ExecuCore"]) {
      await expect(page.locator("section", { hasText: "Related INTIME offerings" }).locator("li", { hasText: label })).toContainText("Roadmap");
    }
  });

  test("legal pages carry the placeholder label", async ({ page }) => {
    for (const path of ["/privacy", "/terms"]) {
      await page.goto(path);
      await expect(page.getByRole("main")).toContainText("[TO CONFIRM by legal]");
    }
  });

  test("has metadata, canonical link, Open Graph and JSON-LD", async ({ page, request }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Intime Observex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", siteUrl);
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(ld).toMatchObject({ "@type": "Organization", name: "INTIME IT Services" });
    expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>${siteUrl}</loc>`);
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /api/");
  });

  test("sends security headers", async ({ request }) => {
    const headers = (await request.get("/")).headers();
    for (const name of ["content-security-policy", "strict-transport-security", "x-content-type-options", "referrer-policy", "permissions-policy"]) {
      expect(headers[name], name).toBeTruthy();
    }
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("loads no third-party requests", async ({ page, baseURL }) => {
    const external: string[] = [];
    page.on("request", (req) => {
      if (!req.url().startsWith(baseURL ?? "") && !req.url().startsWith("data:")) external.push(req.url());
    });
    await page.goto("/", { waitUntil: "networkidle" });
    expect(external).toEqual([]);
  });

  test("does not scroll sideways", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("navigation", () => {
  test("skip link is the first tab stop", async ({ page, isMobile }) => {
    test.skip(isMobile, "Keyboard test");
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });
});

test.describe("health", () => {
  test("reports app and database status", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok", app: "ok", database: "ok" });
  });
});
