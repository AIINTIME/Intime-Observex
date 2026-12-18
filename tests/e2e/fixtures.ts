import { randomInt } from "node:crypto";
import { test as base, expect, type Page } from "@playwright/test";
import { Client } from "pg";

/** Each test gets its own client IP, so rate limit counters never overlap. */
export const test = base.extend<{ clientIp: string }>({
  clientIp: async ({}, use) => {
    await use(`10.${randomInt(0, 256)}.${randomInt(0, 256)}.${randomInt(1, 255)}`);
  },
  extraHTTPHeaders: async ({ clientIp }, use) => {
    await use({ "x-forwarded-for": clientIp });
  },
});

export { expect };

export const validValues = {
  name: "Asha Rao",
  company: "Example Builders",
  role: "Safety manager",
};

export async function fillValidForm(page: Page, email = `asha.${Date.now()}@example.com`) {
  await page.getByLabel("Name", { exact: true }).fill(validValues.name);
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Company").fill(validValues.company);
  await page.getByLabel("Role").fill(validValues.role);
  await page.getByLabel("Country").selectOption("India");
  await page.getByLabel("Site type").selectOption("Construction site");
  await page.getByLabel("Approximate camera count").selectOption("5 to 16");
  await page.getByLabel("Construction site monitoring").check();
  await page.getByLabel("I agree that INTIME IT Services").check();
  return email;
}

export async function queryDb<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    return (await client.query(sql, params)).rows as T[];
  } finally {
    await client.end();
  }
}

/** All rendered text nodes, including text that is clipped or skipped for painting. Scripts and styles are excluded. */
export async function pageText(page: Page): Promise<string> {
  return page.evaluate(() => {
    const parts: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) =>
        node.parentElement && ["SCRIPT", "STYLE", "NOSCRIPT"].includes(node.parentElement.tagName)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) parts.push(node.textContent ?? "");
    return parts.join(" ");
  });
}
