import { describe, expect, it } from "vitest";
import { LANDING_CONTACT_EMAIL, landingCopy } from "./landingCopy";

function allStrings(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(allStrings);
  }
  if (value !== null && typeof value === "object") {
    return Object.values(value).flatMap(allStrings);
  }
  return [];
}

describe("landing copy", () => {
  it("never claims the app has launched", () => {
    const text = allStrings(landingCopy).join("\n");
    expect(text).not.toMatch(/출시\s*완료|정식\s*출시했|now available|launched|available now/i);
  });

  it("states no user, download or revenue figures", () => {
    const text = allStrings(landingCopy).join("\n");
    expect(text).not.toMatch(/다운로드\s*수|사용자\s*수|매출|downloads|\busers\b|revenue|MAU|DAU/i);
  });

  it("keeps Korean and English in step section by section", () => {
    const { ko, en } = landingCopy;
    expect(en.header.nav.map((item) => item.href)).toEqual(ko.header.nav.map((item) => item.href));
    expect(en.facts).toHaveLength(ko.facts.length);
    expect(en.problem.rows.map((row) => row.emoji)).toEqual(ko.problem.rows.map((row) => row.emoji));
    expect(en.features.items.map((item) => item.emoji)).toEqual(
      ko.features.items.map((item) => item.emoji),
    );
    expect(en.screens.items).toHaveLength(ko.screens.items.length);
    expect(en.languages.items.map((item) => item.lang)).toEqual(
      ko.languages.items.map((item) => item.lang),
    );
    expect(en.status.steps.map((step) => step.state)).toEqual(ko.status.steps.map((step) => step.state));
    expect(en.footer.links.map((link) => link.href)).toEqual(ko.footer.links.map((link) => link.href));
  });

  it("lists exactly the seven supported languages", () => {
    expect(landingCopy.en.languages.items.map((item) => item.lang)).toEqual([
      "ko",
      "en",
      "ja",
      "zh-HK",
      "fr",
      "it",
      "th",
    ]);
  });

  it("keeps the existing recipe, install, support and privacy pages linked", () => {
    for (const copy of Object.values(landingCopy)) {
      expect(copy.footer.links.map((link) => link.href)).toEqual([
        "/recipe-catalog",
        "/install",
        "/support",
        "/privacy",
      ]);
    }
  });

  it("shows only one launch state, and it is not finished", () => {
    for (const copy of Object.values(landingCopy)) {
      expect(copy.status.steps.filter((step) => step.state === "now")).toHaveLength(1);
      expect(copy.status.steps.at(-1)?.state).toBe("todo");
    }
  });

  it("does not ship an invented contact address", () => {
    // Only a confirmed address may be set here; until then the page shows a placeholder.
    expect(LANDING_CONTACT_EMAIL).toBeNull();
  });
});
