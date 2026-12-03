import { describe, expect, it } from "vitest";
import { siteMeta } from "../../lib/siteMeta";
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
    expect(en.mission.stats.map((stat) => stat.value.replace(/\s+/g, ""))).toEqual(
      ko.mission.stats.map((stat) => stat.value.replace(/\s+/g, "")),
    );
    expect(en.method.steps.map((step) => step.emoji)).toEqual(ko.method.steps.map((step) => step.emoji));
    expect(en.facts).toHaveLength(ko.facts.length);
    expect(en.features.items.map((item) => item.emoji)).toEqual(
      ko.features.items.map((item) => item.emoji),
    );
    expect(en.screens.items.map((item) => item.id)).toEqual(ko.screens.items.map((item) => item.id));
    expect(en.languages.items.map((item) => item.lang)).toEqual(
      ko.languages.items.map((item) => item.lang),
    );
    expect(en.status.steps.map((step) => step.state)).toEqual(ko.status.steps.map((step) => step.state));
    expect(en.footer.legalLinks.map((link) => link.href.split("?")[0])).toEqual(
      ko.footer.legalLinks.map((link) => link.href.split("?")[0]),
    );
    expect(en.hero.storeBadges).toHaveLength(ko.hero.storeBadges.length);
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
    // Catalog, install and support stay behind the pre-launch card for now.
    const text = allStrings(landingCopy).join("\n");
    expect(text).not.toMatch(/\/(recipe-catalog|install|app-download|support|help)\b/);
  });

  it("links the privacy policy and terms in both languages", () => {
    // Canonical forms: English without a lang parameter.
    expect(landingCopy.ko.footer.legalLinks.map((link) => link.href)).toEqual(["/privacy?lang=ko", "/terms?lang=ko"]);
    expect(landingCopy.en.footer.legalLinks.map((link) => link.href)).toEqual(["/privacy", "/terms"]);
  });

  it("spells the company Palmier Lab (팔미에랩) and names the representative", () => {
    const text = allStrings(landingCopy).join("\n");
    expect(text).not.toMatch(/Palmeir/i);
    expect(landingCopy.ko.company.name).toBe("팔미에랩 (Palmier Lab)");
    expect(landingCopy.en.company.name).toBe("Palmier Lab (팔미에랩)");
    expect(landingCopy.ko.company.representative).toBe("유현우");
  });

  it("shows store plans without store links or a launch date", () => {
    const text = allStrings(landingCopy).join("\n");
    expect(text).not.toMatch(/apps\.apple\.com|play\.google\.com/);
    expect(landingCopy.ko.hero.storeBadges).toEqual(["App Store 출시 예정", "Google Play 출시 예정"]);
    // Launch timing is not decided: the step says "coming" and shows no timing line at all.
    expect(landingCopy.ko.status.steps.at(-1)?.title).toBe("App Store · Google Play 출시 예정");
    expect(landingCopy.ko.status.steps.at(-1)?.detail).toBe("");
    expect(landingCopy.en.status.steps.at(-1)?.detail).toBe("");
  });

  it("describes what users get, not internal logic or AI model names (owner, 2026-12-03)", () => {
    const text = [allStrings(landingCopy), allStrings(siteMeta)].flat().join("\n");
    expect(text).not.toMatch(
      /마스터|고유 ID|표준 ID|표준 재료|엔진|보류|알레르기 코드|자체 개발|맞추기|관문|오연결|master ingredient|unique ID|standard ID|matching engine|in-house engine|holds back|allergen code|mismatch|release criteria|gemini|gpt-|claude|vertex ai|openai/i,
    );
    // The allergen count stays as in the fact sheet, in user words.
    expect(landingCopy.ko.facts).toContainEqual({ value: "28가지", label: "알레르기 유발 식품" });
    expect(landingCopy.en.facts).toContainEqual({ value: "28", label: "common food allergens" });
  });

  it("cites UNEP 2024 and marks live food-waste counters as estimates in both languages", () => {
    expect(landingCopy.en.mission.sourceTitle).toContain("UNEP");
    expect(landingCopy.en.mission.sourceTitle).toContain("2024");
    expect(landingCopy.en.mission.sourceNote).toMatch(/estimate/i);
    expect(landingCopy.en.mission.counterBadgeLive).toMatch(/estimate/i);
    expect(landingCopy.ko.mission.sourceTitle).toContain("UNEP");
    expect(landingCopy.ko.mission.sourceTitle).toContain("2024");
    expect(landingCopy.ko.mission.sourceNote).toContain("추정");
    expect(landingCopy.ko.mission.counterBadgeLive).toContain("추정");
  });

  it("never shows an unfilled blank (release A shows confirmed facts only)", () => {
    const text = allStrings(landingCopy).join("\n");
    expect(text).not.toMatch(/［|TO CONFIRM|확정 필요/);
  });

  it("uses the owner-given English spelling of the representative, Korean as written", () => {
    // Owner, 2026-12-03: passport YU / HYUNWOO, shown as "Hyunwoo Yu" on the English page.
    expect(landingCopy.en.company.representative).toBe("Hyunwoo Yu");
    expect(landingCopy.ko.company.representative).toBe("유현우");
    // Owner, 2026-12-03 03:5x: full business address, no postal code.
    expect(landingCopy.ko.company.address).toBe("서울특별시 송파구 마천로21길 9, 302호 (오금동)");
    expect(landingCopy.en.company.address).toBe("302-ho, 9 Macheon-ro 21-gil, Songpa-gu, Seoul, Republic of Korea");
  });

  it("asks for explicit consent in the launch-news form, in both languages", () => {
    // Legal answers Q5: purpose, item, retention, the right to refuse and its effect, Netlify (US).
    const ko = landingCopy.ko.status.waitlist.consentBefore;
    for (const part of ["출시 알림", "이메일 주소", "바로 파기", "철회", "미국의 Netlify", "거부할 수 있으며", "받을 수 없습니다"]) {
      expect(ko).toContain(part);
    }
    const en = landingCopy.en.status.waitlist.consentBefore;
    for (const part of ["launch notice", "email address", "delete it right after", "withdraw", "Netlify in the United States", "You may refuse", "won't get"]) {
      expect(en).toContain(part);
    }
    expect(landingCopy.ko.status.waitlist.consentAfter).toContain("필수");
    expect(landingCopy.en.status.waitlist.consentAfter).toContain("Required");
  });

  it("keeps language-specific app screenshots separated (EN uses English captures, KO uses Korean captures)", () => {
    // Korean page has all 5 real Korean captures.
    expect(landingCopy.ko.screens.items[0]?.src).toBe("landing/fridge-ko.webp");
    expect(landingCopy.ko.screens.items.every((item) => item.src !== null && item.src.endsWith("-ko.webp"))).toBe(true);
    expect(landingCopy.ko.hero.phoneSrc).toBe("landing/recipe-source-ko.webp");

    // English page has all 5 real English captures (and dark variants where captured), never -ko.webp.
    expect(landingCopy.en.hero.phoneSrc).toBe("landing/recipe-en.webp");
    expect(landingCopy.en.screens.items[0]?.src).toBe("landing/fridge-en.webp");
    expect(landingCopy.en.screens.items.every((item) => item.src !== null && item.src.endsWith("-en.webp"))).toBe(true);
    for (const item of landingCopy.en.screens.items) {
      if (item.darkSrc) {
        expect(item.darkSrc).toMatch(/-en-dark\.webp$/);
      }
    }
  });

  it("uses no YouTube creator frame among the app screens", () => {
    for (const copy of Object.values(landingCopy)) {
      expect(copy.screens.items.map((item) => item.src)).not.toContain("landing/scene-ko.webp");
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
