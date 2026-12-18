import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out));
  else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) if (key !== "href") collectStrings(item, out);
  }
  return out;
}

const strings = collectStrings(content);
const all = strings.join("\n");

describe("copy rules", () => {
  it("has copy to check", () => {
    expect(strings.length).toBeGreaterThan(100);
  });

  it("has no em dash, en dash, asterisk or hashtag", () => {
    expect(all).not.toMatch(/[\u2014\u2013*#]/);
  });

  it("contains the required labels", () => {
    for (const label of ["[TO CONFIRM]", "[TO CONFIRM by legal]", "Roadmap", "Planned"]) {
      expect(all).toContain(label);
    }
  });

  it("marks thermal hotspots and biosensor fusion as Roadmap", () => {
    const agriculture = content.useCases.items[2];
    const roadmap = agriculture?.points.filter((point) => "badge" in point && point.badge === "Roadmap").map((point) => point.label);
    expect(roadmap).toEqual(["Thermal hotspots", "Biosensor fusion"]);
  });

  it("marks Hi and Hello and BossAI and ExecuCore as Roadmap", () => {
    const roadmap = content.related.items.filter((item) => item.badge === "Roadmap").map((item) => item.title);
    expect(roadmap).toEqual(["Hi and Hello", "BossAI and ExecuCore"]);
  });

  it("states the Platform AI rule", () => {
    const card = content.platform.items.find((item) => item.title === "Platform AI");
    expect(card?.body).toMatch(/never counts and never decides/);
  });

  it("lists all eighteen platform pages", () => {
    expect(content.platform.items).toHaveLength(18);
  });

  it("does not claim the product is live or certified", () => {
    expect(all).not.toMatch(/\b(ISO|SOC 2|certified)\b/i);
  });
});
