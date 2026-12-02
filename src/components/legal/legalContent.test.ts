import { describe, expect, it } from "vitest";
import { legalSource } from "./legalContent";
import { parseLegalMarkdown } from "./legalMarkdown";

const all = Object.values(legalSource).flatMap((doc) => Object.values(doc));

describe("legal pages", () => {
  it("fill in the company details and keep open items visible", () => {
    for (const text of all) {
      expect(text).toMatch(/팔미에랩/);
      expect(text).toMatch(/Palmier Lab/);
      expect(text).toMatch(/유현우/);
      expect(text).toMatch(/support@keep-cook\.com/);
      expect(text).toMatch(/［(확정 필요|TO CONFIRM)[^］]*］/);
      expect(text).not.toMatch(/Palmeir|Clipo|clipocor|01042337306|010-4233|webfridgerecipe|@gmail\.com/i);
    }
  });

  it("treat allergy and religious diets as sensitive data with separate consent", () => {
    expect(legalSource.privacy.ko).toMatch(/민감정보/);
    expect(legalSource.privacy.ko).toMatch(/별도 동의/);
    expect(legalSource.privacy.en).toMatch(/sensitive information/);
    expect(legalSource.privacy.en).toMatch(/separate consent/);
  });

  it("disclose international transfers and ask for consent", () => {
    expect(legalSource.privacy.ko).toMatch(/국외 이전/);
    expect(legalSource.privacy.ko).toMatch(/동의를 받아/);
    expect(legalSource.privacy.en).toMatch(/International transfers/);
    expect(legalSource.privacy.en).toMatch(/asks for your consent/);
  });

  it("describe the launch-news sign-up stored in Netlify Forms", () => {
    for (const lang of ["ko", "en"] as const) {
      expect(legalSource.privacy[lang]).toMatch(/Netlify Forms/);
      expect(legalSource.privacy[lang]).toMatch(/\{#waitlist\}/);
    }
  });

  it("parse into headings, tables and lists with stable anchors", () => {
    const blocks = parseLegalMarkdown(legalSource.privacy.ko);
    const headings = blocks.filter((block) => block.type === "heading");
    expect(headings[0]).toMatchObject({ level: 1, text: "개인정보 처리방침" });
    expect(headings.some((block) => block.type === "heading" && block.id === "waitlist")).toBe(true);
    expect(headings.some((block) => block.type === "heading" && block.id === "sensitive")).toBe(true);
    expect(blocks.some((block) => block.type === "table")).toBe(true);
    expect(blocks.some((block) => block.type === "list" && block.ordered)).toBe(true);
    // Korean and English have the same sections.
    const count = (source: string) =>
      parseLegalMarkdown(source).filter((block) => block.type === "heading" && block.level === 2).length;
    expect(count(legalSource.privacy.en)).toBe(count(legalSource.privacy.ko));
    expect(count(legalSource.terms.en)).toBe(count(legalSource.terms.ko));
  });
});
