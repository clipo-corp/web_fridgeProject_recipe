import type { UiLanguage } from "../../lib/languageStorage";
import privacyEn from "../../content/legal/privacy.en.md?raw";
import privacyKo from "../../content/legal/privacy.ko.md?raw";
import termsEn from "../../content/legal/terms.en.md?raw";
import termsKo from "../../content/legal/terms.ko.md?raw";

export type LegalDocument = "privacy" | "terms";

/**
 * Public policy texts, edited from the reviewed drafts in
 * startup-credits/website-1202/legal-draft/ (2026-12-02/03) and completed from the owner's
 * legal answers (startup-credits/website-1203/LEGAL-ANSWERS-1203.md, Q1–Q15). Pre-effective drafts: every
 * open item stays visible as ［확정 필요］ / ［TO CONFIRM］ until the owner and counsel fill it.
 */
export const legalSource: Readonly<Record<LegalDocument, Readonly<Record<UiLanguage, string>>>> = {
  privacy: { ko: privacyKo, en: privacyEn },
  terms: { ko: termsKo, en: termsEn },
};

export const legalChrome: Readonly<
  Record<UiLanguage, { readonly draftTitle: string; readonly draftBody: string; readonly toc: string; readonly back: string; readonly other: Readonly<Record<LegalDocument, string>> }>
> = {
  ko: {
    draftTitle: "시행 전 초안",
    draftBody:
      "아직 시행되지 않은 초안입니다. 앱의 동의 화면과 위치 처리가 이 문서와 맞게 바뀐 뒤 시행일을 정해 시행합니다. ［확정 필요］ 로 표시한 칸은 정해지는 대로 채웁니다.",
    toc: "목차",
    back: "Keep Cook 소개로",
    other: { privacy: "개인정보 처리방침", terms: "이용약관" },
  },
  en: {
    draftTitle: "Draft, not yet in effect",
    draftBody:
      "This is a draft and not in effect yet. It will take effect, on a date set then, once the app's consent screens and location handling match it. Items marked ［TO CONFIRM］ will be filled in once decided.",
    toc: "Contents",
    back: "Back to Keep Cook",
    other: { privacy: "Privacy Policy", terms: "Terms of Service" },
  },
};
