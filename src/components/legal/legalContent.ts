import type { UiLanguage } from "../../lib/languageStorage";
import privacyEn from "../../content/legal/privacy.en.md?raw";
import privacyKo from "../../content/legal/privacy.ko.md?raw";
import termsEn from "../../content/legal/terms.en.md?raw";
import termsKo from "../../content/legal/terms.ko.md?raw";

export type LegalDocument = "privacy" | "terms";

/**
 * Public policy texts, edited from the reviewed drafts in
 * startup-credits/website-1202/legal-draft/ (2026-12-02/03). Pre-effective drafts: every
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
    draftBody: "법무 검토 전 초안이며 아직 시행되지 않았습니다. ［확정 필요］ 로 표시한 칸은 정해지는 대로 채웁니다.",
    toc: "목차",
    back: "Keep Cook 소개로",
    other: { privacy: "개인정보 처리방침", terms: "이용약관" },
  },
  en: {
    draftTitle: "Draft, not yet in effect",
    draftBody: "This is a draft before legal review and is not in effect yet. Items marked ［TO CONFIRM］ will be filled in once decided.",
    toc: "Contents",
    back: "Back to Keep Cook",
    other: { privacy: "Privacy Policy", terms: "Terms of Service" },
  },
};
