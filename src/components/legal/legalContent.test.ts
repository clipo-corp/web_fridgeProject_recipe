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

  // Owner's legal answers (LEGAL-ANSWERS-1203.md), 2026-12-03.
  it("list every recipient abroad with the five statutory items (Q3, Art. 28-8)", () => {
    const fields = {
      ko: ["이전 항목", "이전 국가", "연락처", "이용 목적", "보유·이용 기간", "거부 방법과 효과"],
      en: ["Items", "Country", "Contact", "Purpose", "Retention", "How to refuse, and the effect"],
    } as const;
    for (const lang of ["ko", "en"] as const) {
      const text = legalSource.privacy[lang];
      const section = text.slice(text.indexOf("{#transfer}"), text.indexOf(lang === "ko" ? "## 제8조" : "## 8."));
      expect(section).toMatch(lang === "ko" ? /이전 시기와 방법/ : /when and how/);
      const recipients = section.split("\n### ").slice(1);
      expect(recipients.map((block) => block.split("\n")[0])).toEqual([
        "Render Services, Inc.",
        "Neon, Inc.",
        "Anthropic, PBC",
        "OpenAI, L.L.C.",
        "Google LLC",
        "Apple Inc.",
        "RevenueCat, Inc.",
        "Netlify, Inc.",
      ]);
      for (const block of recipients) {
        for (const field of fields[lang]) {
          expect(block, `${lang} ${block.split("\n")[0]} ${field}`).toContain(`- ${field}:`);
        }
      }
      expect(section).toMatch(lang === "ko" ? /싱가포르/ : /Singapore/);
      // AWS and Google's AI processing run in Seoul (2026-12-03 check): entrusted, not transferred.
      expect(section).not.toMatch(/### Amazon Web Services/);
      expect(section).not.toMatch(/us-central1|미국 동부|US East/);
      expect(text).toMatch(lang === "ko" ? /Vertex AI 서울 리전/ : /Vertex AI, Seoul region/);
    }
  });

  it("state the answers: optional sensitive consent, under-14 ban, retention, rights, breach, officer", () => {
    const ko = legalSource.privacy.ko;
    expect(ko).toMatch(/별도 동의\(선택\)/);
    expect(ko).toMatch(/가입과 레시피 열람 등 다른 기능은 그대로/);
    expect(ko).toMatch(/만 14세 미만이 이용할 수 없습니다/);
    expect(ko).toMatch(/분리 보관한 뒤 30일 안에 파기/);
    expect(ko).toMatch(/녹음 원본은 글로 받아쓴 직후 파기/);
    expect(ko).toMatch(/3개월 이상 ［확정 필요: 상한］/);
    expect(ko).toMatch(/표시·광고에 관한 기록 \| 6개월/);
    expect(ko).toMatch(/받은 날부터 10일 이내/);
    expect(ko).toMatch(/72시간 이내/);
    expect(ko).toMatch(/\| 성명·직책 \| 유현우, 대표 \|/);
    expect(ko).toMatch(/위치 좌표는 서버로 보내지 않고/);
    expect(ko).not.toMatch(/위도·경도/);
    const en = legalSource.privacy.en;
    expect(en).toMatch(/separate, optional consent/);
    expect(en).toMatch(/not available to children under 14/);
    expect(en).toMatch(/within 10 days/);
    expect(en).toMatch(/within 72 hours/);
    expect(en).toMatch(/Hyunwoo Yu, Representative/);
    expect(en).toMatch(/GDPR/);
    expect(en).toMatch(/CCPA/);
    expect(en).toMatch(/Coordinates are neither sent to nor stored/);
  });

  it("terms: age, auto-renewal, store refunds, allergy notice, AI notice, video, law and court (Q6, Q12–Q15)", () => {
    const ko = legalSource.terms.ko;
    expect(ko).toMatch(/만 14세 이상/);
    expect(ko).toMatch(/다음 결제일 최소 24시간 전까지/);
    expect(ko).toMatch(/각 앱 마켓\(Apple App Store, Google Play\)의 환불 정책/);
    expect(ko).toMatch(/의학적 조언이나 안전 보증이 아닙니다/);
    expect(ko).toMatch(/포장의 원재료/);
    expect(ko).toMatch(/최근 ［확정 필요: N］개월/);
    expect(ko).toMatch(/고의 또는 중대한 과실로 인한 손해.*적용하지 않습니다/);
    expect(ko).toMatch(/공식 임베드 플레이어로만 재생/);
    expect(ko).toMatch(/게시 중단을 요청/);
    expect(ko).toMatch(/서울중앙지방법원/);
    expect(ko).toMatch(/강행법규/);
    const en = legalSource.terms.en;
    expect(en).toMatch(/aged 14 or older/);
    expect(en).toMatch(/at least 24 hours before the next billing date/);
    expect(en).toMatch(/not medical advice or a safety guarantee/);
    expect(en).toMatch(/［TO CONFIRM: N］ months/);
    expect(en).toMatch(/official embedded player/);
    expect(en).toMatch(/Seoul Central District Court/);
    expect(en).toMatch(/mandatory laws of your country of residence/);
    // No mail-order sales report number yet: no row for it at all.
    for (const text of [ko, en, legalSource.privacy.ko, legalSource.privacy.en]) {
      expect(text).not.toMatch(/통신판매업|Mail-order/);
    }
  });

  it("keep Korean and English in step, section by section and recipient by recipient", () => {
    for (const doc of ["privacy", "terms"] as const) {
      const heads = (source: string, level: 2 | 3) =>
        parseLegalMarkdown(source).filter((block) => block.type === "heading" && block.level === level);
      expect(heads(legalSource[doc].en, 2).length).toBe(heads(legalSource[doc].ko, 2).length);
      expect(heads(legalSource[doc].en, 3).map((h) => h.type === "heading" && h.text)).toEqual(
        heads(legalSource[doc].ko, 3).map((h) => h.type === "heading" && h.text),
      );
      const ids = (source: string) =>
        parseLegalMarkdown(source).flatMap((block) => (block.type === "heading" && !block.id.startsWith("s-") ? [block.id] : []));
      expect(ids(legalSource[doc].en)).toEqual(ids(legalSource[doc].ko));
      // Same blanks on both sides.
      const blanks = (source: string) => (source.match(/［[^］]*］/g) ?? []).length;
      expect(blanks(legalSource[doc].en)).toBe(blanks(legalSource[doc].ko));
    }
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
