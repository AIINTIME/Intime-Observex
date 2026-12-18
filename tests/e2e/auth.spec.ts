import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const jsonBody = (status: number, body: unknown) => ({ status, contentType: "application/json", body: JSON.stringify(body) });

test.describe("login and sign up", () => {
  test("hero has a Log in button in the top right that opens the glass form", async ({ page }) => {
    await page.goto("/");
    const button = page.locator("#top").getByRole("button", { name: "Log in" });
    await expect(button).toBeVisible();
    const [box, hero] = await Promise.all([button.boundingBox(), page.locator("#top").boundingBox()]);
    expect(box!.x + box!.width).toBeGreaterThan(hero!.width * 0.6);
    expect(box!.y).toBeLessThan(120);

    await button.click();
    const dialog = page.getByRole("dialog", { name: "Welcome back" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Work email")).toBeVisible();
    await expect(dialog.getByLabel("Password", { exact: true })).toBeVisible();
    await dialog.getByRole("tab", { name: "Sign up" }).click();
    await expect(page.getByRole("dialog", { name: "Create your account" }).getByLabel("Full name")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("validates before sending anything", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/auth/**", (route) => {
      // The page asks who is signed in on load (GET). Only a login or signup post would be a leak.
      if (route.request().method() !== "GET") calls += 1;
      return route.fulfill(jsonBody(200, { authenticated: false }));
    });
    await page.goto("/");
    await page.locator("#top").getByRole("button", { name: "Log in" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("tab", { name: "Sign up" }).click();
    await dialog.getByRole("button", { name: "Create account" }).click();
    await expect(dialog.getByText("Enter your name (2 to 80 characters).")).toBeVisible();
    await dialog.getByLabel("Full name").fill("Asha Rao");
    await dialog.getByLabel("Work email").fill("asha@example.com");
    await dialog.getByLabel("Password", { exact: true }).fill("short");
    await dialog.getByRole("button", { name: "Create account" }).click();
    await expect(dialog.getByText(/Use 10 to 128 characters/)).toBeVisible();
    expect(calls).toBe(0);
  });

  test("shows the server's answer for wrong credentials and a taken email", async ({ page }) => {
    await page.route("**/api/auth/login", (route) => route.fulfill(jsonBody(401, { error: "invalid_credentials" })));
    await page.route("**/api/auth/signup", (route) => route.fulfill(jsonBody(409, { error: "email_taken" })));
    await page.goto("/");
    await page.locator("#top").getByRole("button", { name: "Log in" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Work email").fill("asha@example.com");
    await dialog.getByLabel("Password", { exact: true }).fill("whatever-1234");
    await dialog.getByRole("button", { name: "Log in", exact: true }).last().click();
    await expect(dialog.getByRole("alert")).toHaveText("Incorrect email or password.");

    await dialog.getByRole("tab", { name: "Sign up" }).click();
    await dialog.getByLabel("Full name").fill("Asha Rao");
    await dialog.getByLabel("Password", { exact: true }).fill("correct-horse-42");
    await dialog.getByRole("button", { name: "Create account" }).click();
    await expect(dialog.getByText("An account with this email already exists. Try logging in.")).toBeVisible();
  });

  test("a successful login marks this tab and heads for the dashboard", async ({ page }) => {
    await page.route("**/api/auth/login", (route) => route.fulfill(jsonBody(200, { user: { name: "Asha", email: "asha@example.com" } })));
    await page.goto("/");
    await page.locator("#top").getByRole("button", { name: "Log in" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Work email").fill("asha@example.com");
    await dialog.getByLabel("Password", { exact: true }).fill("whatever-1234");
    const navigation = page.waitForRequest((request) => new URL(request.url()).pathname === "/dashboard");
    await dialog.getByRole("button", { name: "Log in", exact: true }).last().click();
    await navigation;
  });

  test("the dialog has no axe violations in either tab", async ({ page }) => {
    await page.goto("/");
    await page.locator("#top").getByRole("button", { name: "Log in" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    for (const tab of ["Log in", "Sign up"]) {
      await dialog.getByRole("tab", { name: tab }).click();
      const results = await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    }
  });
});

test.describe("route locking", () => {
  test("the dashboard redirects visitors without a session to the login form", async ({ page }) => {
    const response = await page.goto("/dashboard");
    expect(response?.url()).toContain("/?login=1");
    await expect(page.getByRole("dialog", { name: "Welcome back" })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test("a forged cookie does not open the dashboard", async ({ page, context, baseURL }) => {
    // The cookie is called __Host-obx_session in a production build and obx_session in dev. Plant both.
    await context.addCookies([
      { name: "obx_session", value: "forged-token", url: baseURL! },
      { name: "__Host-obx_session", value: "forged-token", domain: "localhost", path: "/", secure: true },
    ]);
    await page.goto("/dashboard");
    await expect(page.getByRole("dialog", { name: "Welcome back" })).toBeVisible();
    expect(page.url()).not.toContain("/dashboard");
  });

  test("the session endpoint says nobody is signed in, and is never cached", async ({ request }) => {
    const response = await request.get("/api/auth/session");
    expect(await response.json()).toEqual({ authenticated: false });
    expect(response.headers()["cache-control"]).toContain("no-store");
  });

  test("auth writes from another origin are refused", async ({ request }) => {
    const response = await request.post("/api/auth/logout", { headers: { origin: "https://evil.example" } });
    expect(response.status()).toBe(403);
  });

  test("the dashboard is sent with no-store", async ({ request }) => {
    const response = await request.get("/dashboard", { maxRedirects: 0 });
    expect(response.status()).toBeGreaterThanOrEqual(300);
    expect(response.headers()["cache-control"]).toContain("no-store");
  });
});
