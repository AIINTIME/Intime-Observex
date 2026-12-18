import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, fillValidForm, test } from "./fixtures";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
}

test.describe("accessibility", () => {
  for (const path of ["/", "/privacy", "/terms"]) {
    test(`${path} has no axe violations`, async ({ page }) => {
      await page.goto(path);
      await expectNoViolations(page);
    });
  }

  test("form with errors has no axe violations", async ({ page }) => {
    await page.goto("/#discovery-call");
    await page.getByRole("button", { name: "Book a discovery call" }).last().click();
    await expect(page.getByText("Enter your name.")).toBeVisible();
    await expectNoViolations(page);
  });

  test("form failure state has no axe violations", async ({ page }) => {
    await page.route("**/api/discovery-requests", (route) => route.fulfill({ status: 500, body: "{}" }));
    await page.goto("/#discovery-call");
    await fillValidForm(page);
    await page.getByRole("button", { name: "Book a discovery call" }).last().click();
    await expect(page.locator("form").getByRole("alert")).toBeVisible();
    await expectNoViolations(page);
  });

  test("form success state has no axe violations", async ({ page }) => {
    await page.route("**/api/discovery-requests", (route) =>
      route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ referenceId: "OBX-00000000" }) }),
    );
    await page.goto("/#discovery-call");
    await fillValidForm(page);
    await page.getByRole("button", { name: "Book a discovery call" }).last().click();
    await expect(page.getByTestId("reference-id")).toBeVisible();
    await expectNoViolations(page);
  });

  test("open mobile menu has no axe violations", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Mobile menu only");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expectNoViolations(page);
  });

  test("respects reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  });
});
