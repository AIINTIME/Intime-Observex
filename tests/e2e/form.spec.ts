import { expect, fillValidForm, queryDb, test } from "./fixtures";

const submit = (page: import("@playwright/test").Page) => page.getByRole("button", { name: "Book a discovery call" }).last();

test.describe("discovery call form", () => {
  test("shows inline errors for an empty form and sends nothing", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/discovery-requests", async (route) => {
      calls += 1;
      await route.continue();
    });
    await page.goto("/#discovery-call");
    await submit(page).click();
    await expect(page.getByText("Enter your name.")).toBeVisible();
    await expect(page.getByText("Enter a valid work email.")).toBeVisible();
    await expect(page.getByText("Select at least one use case.")).toBeVisible();
    await expect(page.getByText("Consent is needed to send the form.")).toBeVisible();
    await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
    await expect(page.getByLabel("Name", { exact: true })).toHaveAttribute("aria-invalid", "true");
    expect(calls).toBe(0);
  });

  test("rejects a malformed email inline", async ({ page }) => {
    await page.goto("/#discovery-call");
    await fillValidForm(page);
    await page.getByLabel("Work email").fill("not-an-email");
    await submit(page).click();
    await expect(page.getByText("Enter a valid work email.")).toBeVisible();
    await expect(page.getByTestId("reference-id")).toHaveCount(0);
  });

  test("submits a valid form, shows a reference ID and stores a hashed IP", async ({ page, clientIp }) => {
    await page.goto("/?utm_source=newsletter&utm_campaign=pilot#discovery-call");
    const email = await fillValidForm(page);
    await page.getByLabel("Message").fill("We run three sites.");
    await submit(page).click();
    const reference = page.getByTestId("reference-id");
    await expect(reference).toHaveText(/^OBX-[0-9A-F]{8}$/);
    await expect(page.getByRole("status")).toContainText("Request received");

    const rows = await queryDb<{ ipHash: string; status: string; utmSource: string | null; utmCampaign: string | null; useCases: string[]; consentTextVersion: string }>(
      `SELECT "ipHash", status::text, "utmSource", "utmCampaign", "useCases", "consentTextVersion" FROM "DiscoveryRequest" WHERE email = $1`,
      [email.toLowerCase()],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ status: "new", utmSource: "newsletter", utmCampaign: "pilot", useCases: ["Construction site monitoring"] });
    expect(rows[0]?.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(rows[0]?.ipHash).not.toContain(clientIp);
    expect(rows[0]?.consentTextVersion).toBeTruthy();
  });

  test("shows a loading state while the request is in flight", async ({ page }) => {
    await page.route("**/api/discovery-requests", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ referenceId: "OBX-00000000" }) });
    });
    await page.goto("/#discovery-call");
    await fillValidForm(page);
    await submit(page).click();
    const busy = page.getByRole("button", { name: "Sending" });
    await expect(busy).toBeDisabled();
    await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
    await expect(page.getByTestId("reference-id")).toHaveText("OBX-00000000");
  });

  test("shows a failure state and retries", async ({ page }) => {
    let attempts = 0;
    await page.route("**/api/discovery-requests", async (route) => {
      attempts += 1;
      if (attempts === 1) {
        await route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "server_error" }) });
      } else {
        await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ referenceId: "OBX-ABCDEF12" }) });
      }
    });
    await page.goto("/#discovery-call");
    await fillValidForm(page);
    await submit(page).click();
    const alert = page.locator("form").getByRole("alert");
    await expect(alert).toContainText("The request did not send");
    await expect(page.getByLabel("Company")).toHaveValue("Example Builders");
    await alert.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByTestId("reference-id")).toHaveText("OBX-ABCDEF12");
    expect(attempts).toBe(2);
  });

  test("shows a failure state when the network is down", async ({ page }) => {
    await page.route("**/api/discovery-requests", (route) => route.abort("failed"));
    await page.goto("/#discovery-call");
    await fillValidForm(page);
    await submit(page).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("The request did not send");
  });

  test("maps server side validation errors to fields", async ({ page }) => {
    await page.route("**/api/discovery-requests", (route) =>
      route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "invalid_request", fields: { company: "Enter your company." } }) }),
    );
    await page.goto("/#discovery-call");
    await fillValidForm(page);
    await submit(page).click();
    await expect(page.getByText("Enter your company.")).toBeVisible();
    await expect(page.getByLabel("Company")).toBeFocused();
  });

  test("honeypot hits look like success but are not stored", async ({ page }) => {
    await page.goto("/#discovery-call");
    const email = await fillValidForm(page, `bot.${Date.now()}@example.com`);
    await page.locator('input[name="website"]').fill("http://spam.example", { force: true });
    await submit(page).click();
    await expect(page.getByTestId("reference-id")).toHaveText(/^OBX-[0-9A-F]{8}$/);
    const rows = await queryDb(`SELECT id FROM "DiscoveryRequest" WHERE email = $1`, [email]);
    expect(rows).toHaveLength(0);
  });

  test("rate limits repeated requests from one IP", async ({ page, request, baseURL }) => {
    const headers = { origin: baseURL ?? "" };
    for (let i = 0; i < 5; i += 1) {
      const response = await request.post("/api/discovery-requests", { headers, data: { name: "x" } });
      expect(response.status()).toBe(400);
    }
    const blocked = await request.post("/api/discovery-requests", { headers, data: { name: "x" } });
    expect(blocked.status()).toBe(429);
    expect(blocked.headers()["retry-after"]).toBeTruthy();

    await page.goto("/#discovery-call");
    await fillValidForm(page);
    await submit(page).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("Too many requests from this network. Try again later.");
  });
});

test.describe("discovery API guards", () => {
  test("rejects a cross-origin request", async ({ request }) => {
    const response = await request.post("/api/discovery-requests", { headers: { origin: "https://evil.example" }, data: {} });
    expect(response.status()).toBe(403);
  });

  test("rejects a request without an origin", async ({ request }) => {
    const response = await request.post("/api/discovery-requests", { data: {} });
    expect(response.status()).toBe(403);
  });

  test("rejects an oversized body", async ({ request, baseURL }) => {
    const response = await request.post("/api/discovery-requests", { headers: { origin: baseURL ?? "" }, data: { message: "x".repeat(20_000) } });
    expect(response.status()).toBe(413);
  });
});
