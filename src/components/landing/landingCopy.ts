import type { UiLanguage } from "../../lib/languageStorage";
import { company } from "../../lib/companyInfo";
import { siteMeta } from "../../lib/siteMeta";

/**
 * Company and product introduction copy.
 * Product numbers come from the credits fact sheet
 * (startup-credits/KEEPCOOK-CONTEXT-FOR-CREDITS.md, 2026-12-02). Food waste and emissions
 * figures come strictly from UNEP Food Waste Index Report 2024 (2022 data). Do not add user
 * counts, revenue, downloads or "launched" wording: the app has not had its public launch yet.
 */

export type StepState = "done" | "now" | "todo";

export type ScreenSlotId = "fridge" | "recipe" | "allergy" | "assistant" | "voice";

export type ScreenItem = {
  readonly id: ScreenSlotId;
  /** Relative path under `public/` (resolved via `publicAsset`), or null while awaiting capture. */
  readonly src: string | null;
  /** Optional dark-mode capture path under `public/`, used when dark theme is active. */
  readonly darkSrc?: string | null;
  readonly alt: string;
  readonly title: string;
  readonly caption: string;
  readonly placeholderEmoji?: string;
};

export type LandingCopy = {
  readonly meta: { readonly title: string; readonly description: string };
  readonly header: {
    readonly byline: string;
    readonly nav: readonly { readonly href: string; readonly label: string }[];
    readonly langButton: string;
    readonly langAria: string;
    readonly themeToDark: string;
    readonly themeToLight: string;
  };
  readonly hero: {
    readonly status: string;
    readonly titleLines: readonly string[];
    readonly body: string;
    readonly primary: string;
    /** In-page link to the app screens (recipe pages stay closed until launch). */
    readonly secondary: string;
    readonly fridgeTitle: string;
    readonly fridgeItems: readonly { readonly emoji: string; readonly name: string }[];
    readonly fridgeResult: string;
    readonly fridgeResultTitle: string;
    /** Relative path under `public/` for the hero device capture. */
    readonly phoneSrc: string;
    readonly phoneDarkSrc?: string | null;
    readonly phoneAlt: string;
    /** "Coming to" store labels. Plain text, no store logos or links until the app is live. */
    readonly storeBadges: readonly string[];
  };
  readonly mission: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly counterBadgeStatic: string;
    readonly counterBadgeLive: string;
    readonly counterScreenReaderSummary: string;
    readonly mealsCounter: {
      readonly label: string;
      readonly staticValue: string;
      readonly unit: string;
      readonly basis: string;
    };
    readonly tonnesCounter: {
      readonly label: string;
      readonly staticValue: string;
      readonly unit: string;
      readonly basis: string;
    };
    readonly stats: readonly { readonly value: string; readonly label: string }[];
    readonly sourcePrefix: string;
    readonly sourceTitle: string;
    readonly sourceNote: string;
  };
  readonly method: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly steps: readonly {
      readonly emoji: string;
      readonly title: string;
      readonly body: string;
    }[];
  };
  readonly factsLabel: string;
  readonly facts: readonly { readonly value: string; readonly label: string }[];
  readonly features: {
    readonly eyebrow: string;
    readonly title: string;
    readonly items: readonly {
      readonly emoji: string;
      readonly title: string;
      readonly body: string;
      readonly note?: string;
    }[];
  };
  readonly screens: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly items: readonly ScreenItem[];
    readonly placeholderText: string;
  };
  readonly languages: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly items: readonly { readonly native: string; readonly label: string; readonly lang: string }[];
  };
  readonly safety: {
    readonly eyebrow: string;
    readonly title: string;
    readonly cards: readonly {
      readonly emoji: string;
      readonly title: string;
      readonly points: readonly string[];
    }[];
  };
  readonly status: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly badge: string;
    readonly steps: readonly {
      readonly title: string;
      readonly detail: string;
      readonly state: StepState;
    }[];
    readonly stateLabels: Readonly<Record<StepState, string>>;
    readonly waitlist: {
      readonly title: string;
      readonly body: string;
      readonly emailLabel: string;
      readonly emailPlaceholder: string;
      readonly consentBefore: string;
      readonly consentLink: string;
      readonly consentAfter: string;
      readonly submit: string;
      readonly submitting: string;
      readonly sent: string;
      readonly failed: string;
      readonly invalidEmail: string;
      readonly needConsent: string;
      readonly honeypotLabel: string;
      /** Shown instead of the form while the sign-up is off (release A). */
      readonly fallbackBefore: string;
      readonly fallbackAfter: string;
    };
  };
  readonly about: {
    readonly eyebrow: string;
    readonly title: string;
    /** Founder note, one paragraph per line. */
    readonly body: readonly string[];
    readonly founderTitle: string;
    readonly founderWork: string;
    readonly founderExperience: string;
    readonly founderEducation: string;
    readonly founderLinkedInLabel: string;
    readonly companyLinkedInLabel: string;
  };
  readonly company: {
    readonly name: string;
    readonly nameLabel: string;
    readonly representativeLabel: string;
    /** null = not shown (English page until representativeEn is set). */
    readonly representative: string | null;
    readonly businessNumberLabel: string;
    readonly addressLabel: string;
    readonly address: string;
    readonly emailLabel: string;
  };
  readonly footer: {
    readonly appTerms: string;
    readonly note: string;
  };
};

/**
 * Public contact e-mail, shown in Korean and English as a `mailto:` link.
 * The company domain address, set by the owner on 2026-12-02 (late evening) to replace the
 * personal address used earlier that day. It is also the only address the public-bundle guard
 * allows (`scripts/public-bundle-forbidden.json` → `allowed`): change both together.
 * The value lives in `src/lib/companyInfo.ts` with the other company facts.
 */
export const LANDING_CONTACT_EMAIL: string = company.email;

const koAllergyNotice = "참고용 보조 도구이며 의학적 조언이 아닙니다. 포장지의 원재료를 직접 확인하세요.";

const ko: LandingCopy = {
  meta: {
    title: "KeepCook | Palmier Lab",
    // Same text as the static link-preview tags (src/lib/siteMeta.ts).
    description: siteMeta.ko.description,
  },
  header: {
    byline: "by Palmier Lab",
    nav: [
      { href: "#mission", label: "시작한 이유" },
      { href: "#how-it-works", label: "줄이는 방법" },
      { href: "#features", label: "기능" },
      { href: "#screens", label: "앱 화면" },
      { href: "#safety", label: "안전 원칙" },
      { href: "#about", label: "회사" },
    ],
    langButton: "EN",
    langAria: "Switch to English",
    themeToDark: "다크 모드로 보기",
    themeToLight: "라이트 모드로 보기",
  },
  hero: {
    status: "출시 준비 중",
    titleLines: ["집에서 버려지는 음식을", "냉장고에서부터 줄입니다"],
    body:
      "냉장고에서 먼저 상할 재료를 골라, 집에 있는 재료로 만들 레시피를 찾아보세요. KeepCook은 레시피 출처나 언어에 관계없이 같은 기준으로 알레르기 재료를 확인합니다. 유튜브 레시피는 요리 단계마다 원본 영상의 해당 장면만 재생합니다.",
    primary: "사용 방법 보기",
    secondary: "앱 화면 보기",
    fridgeTitle: "내 냉장고",
    fridgeItems: [
      { emoji: "🍗", name: "닭가슴살" },
      { emoji: "🥜", name: "캐슈넛" },
      { emoji: "🥒", name: "오이" },
      { emoji: "🥕", name: "당근" },
      { emoji: "🧅", name: "양파" },
    ],
    fridgeResult: "있는 재료로 바로 요리",
    fridgeResultTitle: "집에서 만드는 캐슈넛 닭고기 볶음",
    phoneSrc: "landing/recipe-source-ko.webp",
    phoneDarkSrc: null,
    phoneAlt: "KeepCook 앱의 레시피 상세 화면: 집에서 만드는 캐슈넛 닭고기 볶음",
    storeBadges: ["App Store 출시 예정", "Google Play 출시 예정"],
  },
  mission: {
    eyebrow: "시작한 이유",
    title: "버려지는 음식의 대부분은 집에서 나옵니다",
    body:
      "냉장고 안쪽에서 잊힌 재료를 버리면, 그 재료를 기르고 운반하는 데 쓴 물과 에너지도 낭비됩니다. KeepCook에서는 먼저 상할 재료부터 골라 집에 있는 재료로 만들 레시피를 찾을 수 있습니다.",
    counterBadgeStatic: "전 세계 가정 추정치",
    counterBadgeLive: "전 세계 가정 추정치 · 페이지를 연 뒤부터",
    counterScreenReaderSummary:
      "유엔환경계획(UNEP) 음식물 쓰레기 지수 보고서 2024 기준, 전 세계 가정에서는 하루 10억 끼 이상(초당 약 11,574끼 추정)과 연간 6억 3,100만 톤(초당 약 20.0톤 추정)의 음식이 버려집니다.",
    mealsCounter: {
      label: "가정에서 버려지는 끼니 (추정)",
      staticValue: "초당 약 11,574끼",
      unit: "끼니",
      basis: "전 세계 가정에서 하루 10억 끼 이상 낭비된다는 추정치 기준",
    },
    tonnesCounter: {
      label: "가정에서 버려지는 음식 무게 (추정)",
      staticValue: "초당 약 20.0톤",
      unit: "톤",
      basis: "전 세계 가정에서 연간 6억 3,100만 톤 낭비된다는 추정치 기준",
    },
    stats: [
      { value: "60%", label: "전 세계 음식 낭비 중 가정에서 발생하는 비중" },
      { value: "79kg", label: "집에서 한 사람이 1년에 버리는 음식 (평균)" },
      { value: "8–10%", label: "전 세계 온실가스 배출량 중 식품 공급망 전체의 음식 손실·낭비 비중" },
    ],
    sourcePrefix: "출처:",
    sourceTitle: "유엔환경계획(UNEP) 음식물 쓰레기 지수 보고서 2024",
    sourceNote: " (2022년 기준). 실시간 추정치는 공개된 일간·연간 평균에 페이지를 연 뒤 흐른 시간을 적용한 값입니다.",
  },
  method: {
    eyebrow: "어떻게 줄이나요",
    title: "사 온 재료, 남김없이 쓰는 세 단계",
    body: "음식 낭비를 줄이는 일은 지금 냉장고에 무엇이 있는지 보고, 기한 안에 쓸 레시피로 바로 이어지는 흐름에서 시작합니다.",
    steps: [
      {
        emoji: "🧊",
        title: "냉장고 재료 관리",
        body: "재료를 보관 칸과 유통기한별로 정리하고 먼저 쓸 재료를 확인하세요.",
      },
      {
        emoji: "🍳",
        title: "있는 재료로 만들 레시피",
        body: "냉장고에 있는 재료, 특히 먼저 써야 할 재료를 기준으로 지금 만들 수 있는 레시피를 찾습니다. 알레르기와 식단 기준도 함께 확인합니다.",
      },
      {
        emoji: "♻️",
        title: "있는 재료로 요리하기",
        body: "단계별 안내를 따라 요리하세요. 부족한 재료가 있으면 AI 요리 도우미에게 대체 재료를 물어보세요.",
      },
    ],
  },
  factsLabel: "KeepCook 한눈에",
  facts: [
    { value: "7개", label: "언어" },
    { value: "28가지", label: "알레르기 유발 식품" },
  ],
  features: {
    eyebrow: "핵심 기능",
    title: "냉장고 관리부터 식탁까지, 한 앱에서",
    items: [
      {
        emoji: "🧊",
        title: "냉장고 재료 관리 · 유통기한",
        body: "가진 재료를 보관 칸과 유통기한별로 정리해 두고, 먼저 써야 할 재료로 지금 만들 수 있는 레시피로 바로 이어집니다.",
      },
      {
        emoji: "🌍",
        title: "어디서 온 레시피든 같은 기준",
        body: "자체 레시피, 유튜브와 웹 레시피, AI가 만든 레시피 모두 지원하는 일곱 언어에서 같은 알레르기·식단 기준으로 확인합니다.",
      },
      {
        emoji: "🛡️",
        title: "알레르기·식단 필터",
        body: "28가지 알레르기 유발 식품 중 선택한 항목이 들어간 레시피는 숨기고, 들어갈 가능성이 있으면 알려 줍니다. 1인분 기준 영양 정보와 비건·고단백·할랄 친화 필터도 제공합니다. 할랄 친화 필터는 인증이 아닙니다.",
        note: koAllergyNotice,
      },
      {
        emoji: "🎙️",
        title: "AI 요리 도우미 · 음성 요리 모드",
        body: "대화로 레시피를 찾고 바꾸면 결과를 레시피 카드로 보여 줍니다. 요리 중에는 말로 묻고, 단계를 읽어 줍니다.",
      },
      {
        emoji: "▶️",
        title: "유튜브 단계 장면 재생",
        body: "요리 단계를 열면 유튜브 원본 영상에서 그 단계에 해당하는 장면만 재생합니다.",
      },
    ],
  },
  screens: {
    eyebrow: "앱 화면",
    title: "실제 앱 화면입니다",
    body: "현재 iOS 앱 화면입니다. 출시 전에 달라질 수 있습니다.",
    items: [
      {
        id: "fridge",
        src: "landing/fridge-ko.webp",
        darkSrc: null,
        placeholderEmoji: "🧊",
        alt: "냉장실 재료를 기한이 가까운 순서로 나열하고 재료마다 남은 일수를 표시한 화면",
        title: "냉장고 재료",
        caption: "남은 일수를 보고 먼저 쓸 재료를 고릅니다",
      },
      {
        id: "recipe",
        src: "landing/recipe-source-ko.webp",
        darkSrc: null,
        placeholderEmoji: "🍳",
        alt: "레시피 상세 화면. 집에서 만드는 캐슈넛 닭고기 볶음, 저탄수·고단백 1인분 기준 표시, 원문 표시, 재료 보기와 요리 시작 버튼",
        title: "레시피 상세",
        caption: "원 출처와 식단 표시를 함께 보여 줍니다",
      },
      {
        id: "allergy",
        src: "landing/allergy-warning-ko.webp",
        darkSrc: null,
        placeholderEmoji: "🛡️",
        alt: "레시피 상세 화면의 알레르기 경고. '내 알레르기 재료가 3개 있어요'(김밥·튀김가루·치즈의 우유)와 대체 재료 묻기 버튼, 재료 줄의 '내 알레르기: 우유' 표시",
        title: "알레르기 경고",
        caption: "레시피 속 내 알레르기 재료를 바로 알려 줍니다",
      },
      {
        id: "assistant",
        src: "landing/assistant-ko.webp",
        darkSrc: null,
        placeholderEmoji: "💬",
        // Re-shot 2026-12-03 (r3, app 2956c0f2).
        alt: "AI 요리 도우미 대화 화면. 김치찌개 레시피를 알려 달라는 요청에 알레르기로 맞지 않는 4개를 빼고 레시피 카드 세 개로 답하며, 우유 성분이 들어 있을 수 있다고 알림",
        title: "AI 요리 도우미",
        caption: "대화로 찾은 레시피를 알레르기에 맞춰 카드로 보여 줍니다",
      },
      {
        id: "voice",
        src: "landing/cooking-ko.webp",
        darkSrc: null,
        placeholderEmoji: "🎙️",
        alt: "요리 모드 화면. 큰 단계 번호와 문장, 아래에 이전·마이크·다음 버튼",
        title: "음성 요리 모드",
        caption: "단계를 크게 보여 주고 말로 묻습니다",
      },
    ],
    placeholderText: "새 화면 준비 중",
  },
  languages: {
    eyebrow: "7개 언어",
    title: "레시피 언어",
    body: "원하는 언어로 요리 단계를 확인하세요.",
    items: [
      { native: "한국어", label: "한국어", lang: "ko" },
      { native: "English", label: "영어", lang: "en" },
      { native: "日本語", label: "일본어", lang: "ja" },
      { native: "中文（香港）", label: "중국어(홍콩)", lang: "zh-HK" },
      { native: "Français", label: "프랑스어", lang: "fr" },
      { native: "Italiano", label: "이탈리아어", lang: "it" },
      { native: "ไทย", label: "태국어", lang: "th" },
    ],
  },
  safety: {
    eyebrow: "안전 원칙",
    title: "확실하지 않으면 숨기거나 먼저 묻습니다",
    cards: [
      {
        emoji: "🛡️",
        title: "알레르기·식단",
        points: [
          "선택한 알레르기 유발 식품이 재료에 있으면 레시피를 숨기고, 들어갈 가능성이 있으면 미리 알려 줍니다.",
          "우리 레시피든, 링크에서 가져온 레시피든, AI 가 만든 레시피든 같은 기준으로 확인합니다.",
          "알레르기 확인 기준은 사람이 직접 검토한 뒤에만 바꿉니다.",
          koAllergyNotice,
        ],
      },
      {
        emoji: "🎬",
        title: "크리에이터 존중",
        points: [
          "레시피마다 원 크리에이터를 표시하고 원본 바로가기를 답니다.",
          "유튜브 레시피는 단계마다 원본 영상의 해당 장면만 재생합니다.",
        ],
      },
    ],
  },
  status: {
    eyebrow: "출시 상태",
    title: "출시 준비 중입니다",
    body: "정식 출시 전입니다. 지금은 레시피 품질을 마지막으로 점검하고 있습니다.",
    badge: "출시 준비 중",
    steps: [
      {
        title: "레시피 품질 최종 점검",
        detail: "알레르기·식단 확인과 레시피 정보가 정확한지 마지막으로 점검하고 있습니다",
        state: "now",
      },
      {
        title: "App Store · Google Play 출시 예정",
        // The launch timing line appears only once companyInfo.launchTiming has a value.
        detail: company.launchTiming === null ? "" : `출시 시기: ${company.launchTiming}`,
        state: "todo",
      },
    ],
    stateLabels: { done: "완료", now: "진행 중", todo: "예정" },
    waitlist: {
      title: "출시 소식 받기",
      body: "App Store·Google Play 에 나오면 이메일로 알려 드립니다.",
      emailLabel: "이메일",
      emailPlaceholder: "이메일 주소",
      // Legal answers Q5 (2026-12-03): purpose, item, retention, right to refuse, Netlify (US).
      consentBefore:
        "출시 알림을 보내기 위해 이메일 주소를 수집·이용하며, 알림을 보낸 뒤 바로 파기합니다(그 전에 철회하면 그때 파기). 신청 내용은 미국의 Netlify 에 보관됩니다. 동의를 거부할 수 있으며, 거부하면 출시 알림을 받을 수 없습니다. 위 내용에 동의합니다(",
      consentLink: "개인정보 처리방침",
      consentAfter: "). (필수)",
      submit: "알림 받기",
      submitting: "보내는 중…",
      sent: "등록했습니다. 출시되면 알려 드릴게요.",
      failed: "지금은 등록하지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
      invalidEmail: "이메일 주소를 확인해 주세요.",
      needConsent: "이메일 수집·이용 동의가 필요합니다.",
      honeypotLabel: "이 칸은 비워 두세요",
      fallbackBefore: "출시 소식은 ",
      fallbackAfter: " 으로 문의해 주세요.",
    },
  },
  about: {
    eyebrow: "회사",
    title: "팔미에랩 (Palmier Lab)",
    // Founder note approved for publishing by the owner (2026-12-03, via the coordinator).
    body: [
      "팔미에랩(Palmier Lab)은 서울에서 KeepCook을 만드는 회사입니다. 창업자 유현우가 제품을 기획하고 앱과 서버를 직접 개발합니다.",
      "KeepCook은 집에 있는 재료로 식사를 준비하고 음식 낭비를 줄이도록 돕는 앱입니다.",
    ],
    founderTitle: "유현우 대표",
    founderWork: "KeepCook의 앱·서버·재료 맞추기 엔진을 직접 만듭니다.",
    founderExperience: "팔미에랩 전에는 알서포트에서 QA 엔지니어로 시험 케이스 작성과 Selenium 자동화를 맡았고, 프랑스 Coboct에서 프런트엔드 인턴을 했습니다.",
    founderEducation: "고려사이버대학교에서 소프트웨어를 공부했습니다.",
    founderLinkedInLabel: "유현우 대표 LinkedIn",
    companyLinkedInLabel: "팔미에랩 LinkedIn",
  },
  company: {
    name: "팔미에랩 (Palmier Lab)",
    nameLabel: "상호",
    representativeLabel: "대표",
    representative: company.representativeKo,
    businessNumberLabel: "사업자등록번호",
    addressLabel: "주소",
    address:
      company.addressKo.detail === null
        ? company.addressKo.district
        : `${company.addressKo.district} ${company.addressKo.detail}`,
    emailLabel: "이메일",
  },
  footer: {
    appTerms: "앱 이용약관은 출시 때 공개합니다.",
    note: "KeepCook은 팔미에랩(Palmier Lab)이 만드는 냉장고 재료 관리·레시피 앱입니다.",
  },
};

const enAllergyNotice = "For reference only. This is not medical advice. Always check the ingredients on the package.";

const en: LandingCopy = {
  meta: {
    title: "KeepCook | Palmier Lab",
    description: siteMeta.en.description,
  },
  header: {
    byline: "by Palmier Lab",
    nav: [
      { href: "#mission", label: "Why" },
      { href: "#how-it-works", label: "How it works" },
      { href: "#features", label: "Features" },
      { href: "#screens", label: "Screens" },
      { href: "#safety", label: "Principles" },
      { href: "#about", label: "Company" },
    ],
    langButton: "KO",
    langAria: "한국어로 보기",
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
  },
  hero: {
    status: "Preparing for launch",
    titleLines: ["Waste less food,", "starting in your fridge"],
    body:
      "KeepCook is built around one goal: wasting less food at home. Pick what needs using first and find a recipe for it. We check ingredients against your allergies across recipe sources and languages. For YouTube recipes, each step plays just its scene from the original video.",
    primary: "See how it works",
    secondary: "View app screens",
    fridgeTitle: "In your fridge",
    fridgeItems: [
      { emoji: "🍗", name: "Chicken breast" },
      { emoji: "🥜", name: "Cashews" },
      { emoji: "🥒", name: "Cucumber" },
      { emoji: "🥕", name: "Carrot" },
      { emoji: "🧅", name: "Onion" },
    ],
    fridgeResult: "Cook with what you have",
    fridgeResultTitle: "Homestyle Cashew Chicken",
    phoneSrc: "landing/recipe-en.webp",
    phoneDarkSrc: null,
    phoneAlt: "KeepCook recipe detail screen in English: Homestyle Cashew Chicken",
    storeBadges: ["Coming to the App Store", "Coming to Google Play"],
  },
  mission: {
    eyebrow: "Why we started",
    title: "Most food waste happens at home",
    body:
      "Every day, forgotten ingredients quietly expire at the back of the fridge. Growing and shipping that food takes water and energy and produces emissions. KeepCook helps you find recipes for what you already have, starting with what needs using first.",
    counterBadgeStatic: "Worldwide household estimate",
    counterBadgeLive: "Worldwide household estimate since you opened this page",
    counterScreenReaderSummary:
      "According to the UN Environment Programme Food Waste Index Report 2024, households worldwide waste at least 1 billion meals a day (an estimated 11,574 meals per second) and 631 million tonnes of food a year (an estimated 20.0 tonnes per second).",
    mealsCounter: {
      label: "Meals wasted at home (est.)",
      staticValue: "~11,574 / sec",
      unit: "meals",
      basis: "Based on at least 1 billion meals wasted at home per day",
    },
    tonnesCounter: {
      label: "Household food wasted (est.)",
      staticValue: "~20.0 t / sec",
      unit: "tonnes",
      basis: "Based on 631 million tonnes wasted at home per year",
    },
    stats: [
      { value: "60%", label: "of global food waste comes from households" },
      { value: "79 kg", label: "wasted at home per person every year" },
      { value: "8–10%", label: "of global greenhouse gas emissions come from food loss and waste across the whole food supply chain" },
    ],
    sourcePrefix: "Source:",
    sourceTitle: "UN Environment Programme (UNEP), Food Waste Index Report 2024",
    sourceNote: " (2022 data). The live estimates apply the published daily and annual averages to the time since you opened this page.",
  },
  method: {
    eyebrow: "How it works",
    title: "Three steps to use up what you buy",
    body: "Cutting food waste starts with seeing what you already have and turning it into tonight's meal before it spoils.",
    steps: [
      {
        emoji: "🧊",
        title: "Manage what's in your fridge",
        body: "Sort groceries by compartment and expiry date to see what needs using first.",
      },
      {
        emoji: "🍳",
        title: "Find recipes for what you have",
        body: "Start from the ingredients already at home — prioritizing what needs to be used first — while checking every recipe against your allergies and diet.",
      },
      {
        emoji: "♻️",
        title: "Cook with what you have",
        body: "Follow the steps as you cook. If something is missing, ask the AI cooking companion for substitutes.",
      },
    ],
  },
  factsLabel: "KeepCook at a glance",
  facts: [
    { value: "7", label: "languages" },
    { value: "28", label: "common food allergens" },
  ],
  features: {
    eyebrow: "Key features",
    title: "From fridge inventory to the table",
    items: [
      {
        emoji: "🧊",
        title: "Fridge inventory & expiry tracking",
        body: "Keep track of what you have by compartment and expiration date, then jump straight to recipes that use what should be cooked first.",
      },
      {
        emoji: "🌍",
        title: "One standard for every recipe",
        body: "Whether a recipe is ours, comes from YouTube or the web, or was created with AI, we check it against the same allergy and diet preferences in all seven supported languages.",
      },
      {
        emoji: "🛡️",
        title: "Allergy and diet filters",
        body: "Choose from 28 common allergens. We hide recipes with a known match and flag possible matches. You can also see nutrition per serving and filter for vegan, high-protein or halal-friendly recipes. The halal-friendly filter is not a certification.",
        note: enAllergyNotice,
      },
      {
        emoji: "🎙️",
        title: "AI cooking assistant & voice mode",
        body: "Find and adapt recipes by chatting, with results shown as recipe cards. While you cook, ask questions by voice and have each step read aloud.",
      },
      {
        emoji: "▶️",
        title: "YouTube scenes, step by step",
        body: "Open a cooking step to play just the matching scene in the original YouTube video.",
      },
    ],
  },
  screens: {
    eyebrow: "App screens",
    title: "Real screens from the app",
    body: "Screenshots from our current iOS build. Details may change before launch.",
    items: [
      {
        id: "fridge",
        src: "landing/fridge-en.webp",
        darkSrc: "landing/fridge-en-dark.webp",
        placeholderEmoji: "🧊",
        alt: "Fridge inventory sorted by expiry date, with the days remaining shown for each item",
        title: "Your fridge",
        caption: "See which ingredients to use first and how many days are left",
      },
      {
        id: "recipe",
        src: "landing/recipe-en.webp",
        darkSrc: null,
        placeholderEmoji: "🍳",
        alt: "Recipe detail screen in English: Homestyle Cashew Chicken with original-source mark, low-carb and high-protein per-serving labels, and Ingredients and Start cooking buttons",
        title: "Recipe detail",
        caption: "Original source and diet labels at a glance",
      },
      {
        id: "allergy",
        src: "landing/allergy-warning-en.webp",
        darkSrc: "landing/allergy-warning-en-dark.webp",
        placeholderEmoji: "🛡️",
        alt: "Allergy warning on an English recipe screen: '3 ingredients with your allergies' listing Gimbap Roll, Frying Mix and Cheese with milk notes, an 'Ask for substitutes' link, and 'May contain milk' badges on ingredient rows",
        title: "Allergy warning",
        caption: "Flags your allergens inside the recipe itself",
      },
      {
        id: "assistant",
        src: "landing/assistant-en.webp",
        darkSrc: "landing/assistant-en-dark.webp",
        placeholderEmoji: "💬",
        alt: "AI cooking assistant chat in English: asked 'Give me a kimchi stew recipe', it replies with recipe cards including Kimchi Stew, Hearty Tofu Kimchi Stew and Perfect Pork Kimchi Stew alongside missing-ingredient counts",
        title: "AI cooking assistant",
        caption: "Recipe cards show how many ingredients are missing from your fridge",
      },
      {
        id: "voice",
        src: "landing/cooking-en.webp",
        darkSrc: "landing/cooking-en-dark.webp",
        placeholderEmoji: "🎙️",
        alt: "Voice cooking mode in English for Homestyle Cashew Chicken step 1 of 6: step photo, large clear instructions, ingredient chips, and Previous, microphone and Next buttons",
        title: "Voice cooking mode",
        caption: "Large, clear steps — and you can ask by voice",
      },
    ],
    placeholderText: "English capture coming soon",
  },
  languages: {
    eyebrow: "7 languages",
    title: "Recipe languages",
    body: "Choose your preferred language for cooking instructions.",
    items: [
      { native: "한국어", label: "Korean", lang: "ko" },
      { native: "English", label: "English", lang: "en" },
      { native: "日本語", label: "Japanese", lang: "ja" },
      { native: "中文（香港）", label: "Chinese (Hong Kong)", lang: "zh-HK" },
      { native: "Français", label: "French", lang: "fr" },
      { native: "Italiano", label: "Italian", lang: "it" },
      { native: "ไทย", label: "Thai", lang: "th" },
    ],
  },
  safety: {
    eyebrow: "Our principles",
    title: "When in doubt, we hide it or ask you first",
    cards: [
      {
        emoji: "🛡️",
        title: "Allergies & diets",
        points: [
          "We hide recipes when a listed ingredient matches one of your selected allergens. If there’s a possible match, we warn you.",
          "Our own recipes, recipes imported from links and AI-generated recipes are all checked the same way.",
          "A person reviews every change to our allergy rules.",
          enAllergyNotice,
        ],
      },
      {
        emoji: "🎬",
        title: "Respect for creators",
        points: [
          "Every recipe credits its original creator and links to the source.",
          "For YouTube recipes, each step plays only its scene from the original video.",
        ],
      },
    ],
  },
  status: {
    eyebrow: "Launch status",
    title: "Preparing for launch",
    body: "We're doing final quality checks on our recipes before the public launch.",
    badge: "Preparing for launch",
    steps: [
      {
        title: "Final review of recipe quality",
        detail: "Making sure allergy and diet checks and recipe details are accurate",
        state: "now",
      },
      {
        title: "Coming to the App Store and Google Play",
        detail: company.launchTiming === null ? "" : `Launch timing: ${company.launchTiming}`,
        state: "todo",
      },
    ],
    stateLabels: { done: "Done", now: "In progress", todo: "Next" },
    waitlist: {
      title: "Get the launch news",
      body: "We'll e-mail you when KeepCook is on the App Store and Google Play.",
      emailLabel: "Email",
      emailPlaceholder: "Email address",
      consentBefore:
        "We use your email address only to send the launch notice, and delete it right after sending (or earlier, if you withdraw). Sign-ups are stored with Netlify in the United States. You may refuse, but then you won't get the launch notice. I agree to the above (",
      consentLink: "Privacy Policy",
      consentAfter: "). (Required)",
      submit: "Notify me",
      submitting: "Sending…",
      sent: "You're on the list. We'll let you know at launch.",
      failed: "We couldn't sign you up just now. Please try again shortly.",
      invalidEmail: "Please check your email address.",
      needConsent: "Please agree to the collection and use of your email address.",
      honeypotLabel: "Leave this field empty",
      fallbackBefore: "Questions about the launch? Email ",
      fallbackAfter: ".",
    },
  },
  about: {
    eyebrow: "Company",
    title: "Palmier Lab (팔미에랩)",
    // Founder note approved for publishing by the owner (2026-12-03, via the coordinator).
    body: [
      "Palmier Lab is the Seoul-based company behind KeepCook. Founder Hyunwoo Yu designs the product and builds the app and server.",
      "KeepCook helps home cooks use the ingredients they already have.",
    ],
    founderTitle: "Hyunwoo Yu, Founder",
    founderWork: "Hyunwoo builds KeepCook end to end: the app, the server and the ingredient-matching engine.",
    founderExperience: "Before Palmier Lab he worked as a QA engineer at Rsupport, writing test cases and Selenium automation, and as a front-end intern at Coboct in France.",
    founderEducation: "He studied software at Korea Cyber University.",
    founderLinkedInLabel: "Hyunwoo Yu on LinkedIn",
    companyLinkedInLabel: "Palmier Lab on LinkedIn",
  },
  company: {
    name: "Palmier Lab (팔미에랩)",
    nameLabel: "Company",
    representativeLabel: "Representative",
    // Hidden on the English page until an English spelling is given (never a guessed
    // romanization); the Korean page shows the name as written.
    representative: company.representativeEn,
    businessNumberLabel: "Business registration no.",
    addressLabel: "Address",
    address:
      company.addressEn.detail === null
        ? company.addressEn.district
        : `${company.addressEn.detail}, ${company.addressEn.district}`,
    emailLabel: "Email",
  },
  footer: {
    appTerms: "We will publish the app terms of service at launch.",
    note: "KeepCook is a fridge-management and cooking app made by Palmier Lab.",
  },
};

export const landingCopy: Readonly<Record<UiLanguage, LandingCopy>> = { ko, en };
