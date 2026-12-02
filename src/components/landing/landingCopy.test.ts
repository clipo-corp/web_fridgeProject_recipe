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
    expect(en.footer.pending).toHaveLength(ko.footer.pending.length);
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

  it("does not link to pages that are closed until launch", () => {
    // Catalog, install, privacy and support stay behind the pre-launch card for now.
    const text = allStrings(landingCopy).join("\n");
    expect(text).not.toMatch(/\/(recipe-catalog|install|app-download|privacy|support|help)\b/);
    for (const copy of Object.values(landingCopy)) {
      expect(copy.footer.pending.length).toBeGreaterThan(0);
    }
  });

  it("uses no YouTube creator frame among the app screens", () => {
    for (const copy of Object.values(landingCopy)) {
      expect(copy.screens.items.map((item) => item.src)).not.toContain("/landing/scene-ko.webp");
    }
  });

  it("shows only one launch state, and it is not finished", () => {
    for (const copy of Object.values(landingCopy)) {
      expect(copy.status.steps.filter((step) => step.state === "now")).toHaveLength(1);
      expect(copy.status.steps.at(-1)?.state).toBe("todo");
    }
  });

  it("uses only the owner-confirmed company contact address", () => {
    // Set by the owner 2026-12-02 (replaces the personal address). The bundle guard allows
    // exactly this address and no other.
    expect(LANDING_CONTACT_EMAIL).toBe("support@keep-cook.com");
  });
});
