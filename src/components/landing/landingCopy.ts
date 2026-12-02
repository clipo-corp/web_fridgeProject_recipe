import type { UiLanguage } from "../../lib/languageStorage";
import { siteMeta } from "../../lib/siteMeta";

/**
 * Company and product introduction copy.
 * Every number and claim here comes from the credits fact sheet
 * (startup-credits/KEEPCOOK-CONTEXT-FOR-CREDITS.md, 2026-12-02). Do not add user counts,
 * revenue, downloads or "launched" wording: the app has not had its public launch yet.
 */

export type StepState = "done" | "now" | "todo";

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
    readonly phoneAlt: string;
  };
  readonly factsLabel: string;
  readonly facts: readonly { readonly value: string; readonly label: string }[];
  readonly problem: {
    readonly eyebrow: string;
    readonly title: string;
    readonly problemLabel: string;
    readonly solutionLabel: string;
    readonly rows: readonly {
      readonly emoji: string;
      readonly problem: string;
      readonly solution: string;
    }[];
  };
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
    readonly items: readonly {
      readonly src: string;
      readonly alt: string;
      readonly title: string;
      readonly caption: string;
    }[];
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
  };
  readonly contact: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly companyLabel: string;
    readonly company: string;
    readonly emailLabel: string;
    readonly emailPending: string;
    readonly websiteLabel: string;
  };
  readonly footer: {
    /**
     * Pages that exist but are not public yet. Shown as plain text with a "being prepared"
     * tag, never as links, until their content is confirmed.
     */
    readonly pending: readonly string[];
    readonly pendingTag: string;
    readonly note: string;
  };
};

/**
 * Public contact e-mail, shown in Korean and English as a `mailto:` link.
 * The company domain address, set by the owner on 2026-12-02 (late evening) to replace the
 * personal address used earlier that day. It is also the only address the public-bundle guard
 * allows (`scripts/public-bundle-forbidden.json` → `allowed`): change both together.
 * Set to null to fall back to the "being prepared" placeholder.
 */
export const LANDING_CONTACT_EMAIL: string | null = "support@keep-cook.com";

const ko: LandingCopy = {
  meta: {
    title: "Keep Cook | Palmeir Lab",
    // Same text as the static link-preview tags (src/lib/siteMeta.ts).
    description: siteMeta.ko.description,
  },
  header: {
    byline: "by Palmeir Lab",
    nav: [
      { href: "#features", label: "기능" },
      { href: "#screens", label: "앱 화면" },
      { href: "#safety", label: "안전 원칙" },
      { href: "#status", label: "출시 상태" },
      { href: "#contact", label: "연락" },
    ],
    langButton: "EN",
    langAria: "Switch to English",
    themeToDark: "다크 모드로 보기",
    themeToLight: "라이트 모드로 보기",
  },
  hero: {
    status: "출시 준비 중 · iOS · Android",
    titleLines: ["냉장고 속 재료가", "오늘의 레시피가 됩니다"],
    body:
      "Keep Cook 은 냉장고에 있는 재료로 무엇을 만들지 알려 주는 7개 언어 요리 앱입니다. 알레르기·식단에 맞지 않는 레시피는 거르고, AI 요리 도우미가 단계마다 함께합니다.",
    primary: "제품 살펴보기",
    secondary: "앱 화면 보기",
    fridgeTitle: "내 냉장고",
    fridgeItems: [
      { emoji: "🍗", name: "닭가슴살" },
      { emoji: "🥜", name: "캐슈넛" },
      { emoji: "🥒", name: "오이" },
      { emoji: "🥕", name: "당근" },
      { emoji: "🧅", name: "양파" },
    ],
    fridgeResult: "이 재료로 만들 수 있어요",
    fridgeResultTitle: "집에서 만드는 캐슈넛 닭고기 볶음",
    phoneAlt: "Keep Cook 앱의 레시피 상세 화면: 집에서 만드는 캐슈넛 닭고기 볶음",
  },
  factsLabel: "Keep Cook 한눈에",
  facts: [
    { value: "7개", label: "언어" },
    { value: "28개", label: "알레르기 코드" },
    { value: "약 7,063편", label: "자체 레시피" },
    { value: "666편+", label: "유튜브 기반 레시피" },
  ],
  problem: {
    eyebrow: "문제와 해결",
    title: "요리를 막는 세 가지를 풉니다",
    problemLabel: "문제",
    solutionLabel: "Keep Cook",
    rows: [
      {
        emoji: "🥬",
        problem: "집에 있는 재료는 남아서 버려지고, 무엇을 만들지 매번 검색해야 합니다.",
        solution:
          "냉장고 재료를 표준 ‘마스터 재료’로 저장하고, 가진 재료로 만들 수 있는 레시피를 찾아 줍니다.",
      },
      {
        emoji: "🥜",
        problem:
          "알레르기·종교·식단이 있으면 재료를 하나하나 확인해야 합니다. 레시피마다 재료 이름도 제각각입니다.",
        solution:
          "재료를 이름이 아니라 표준 ID 로 다뤄, 언어와 출처에 상관없이 같은 기준으로 알레르기·식단을 판정합니다.",
      },
      {
        emoji: "🎬",
        problem: "요리 영상은 따라 하기 어렵고, 언어 장벽이 있습니다.",
        solution: "단계마다 해당 장면만 재생하고, 레시피를 7개 언어로 번역해 보여 줍니다.",
      },
    ],
  },
  features: {
    eyebrow: "핵심 기능",
    title: "냉장고에서 식탁까지, 한 앱에서",
    items: [
      {
        emoji: "🧊",
        title: "냉장고 재료 → 레시피",
        body: "가진 재료를 표준 ‘마스터 재료’(고유 ID)에 연결해 저장하고, 그 재료로 만들 수 있는 레시피를 보여 줍니다.",
      },
      {
        emoji: "🧩",
        title: "재료 맞추기 엔진",
        body: "레시피·URL·AI 가 쓴 자유 문장의 재료를 표준 재료에 연결합니다. 7개 언어를 지원하고, 틀리게 붙이느니 보류합니다. 자체 개발했습니다.",
        note: "출시 관문: 언어별 정확도 98% 이상 · 알레르기 오연결 0건 — 최종 검증 중",
      },
      {
        emoji: "🛡️",
        title: "알레르기·식단 안전",
        body: "28개 알레르기 코드로 판정해 확실하면 막고, 가능성이 있으면 경고합니다. 할랄·비건·고단백 같은 식단 표시와 1인분 기준 영양도 보여 줍니다.",
      },
      {
        emoji: "🎙️",
        title: "AI 요리 도우미 · 음성 요리 모드",
        body: "대화로 레시피를 찾고 바꾸면 결과를 레시피 카드로 보여 줍니다. 요리 중에는 말로 묻고, 단계를 읽어 줍니다.",
      },
      {
        emoji: "▶️",
        title: "유튜브 단계 장면 재생",
        body: "유튜브 레시피는 단계마다 해당 장면만 재생합니다. 영상 URL 을 넣으면 레시피로 바꿔 줍니다.",
      },
    ],
  },
  screens: {
    eyebrow: "앱 화면",
    title: "실제 앱 화면입니다",
    body: "개발 환경의 레시피 데이터로 찍은 iOS 화면입니다. 출시 전이라 바뀔 수 있습니다.",
    items: [
      {
        src: "/landing/recipe-ko.webp",
        alt: "레시피 상세 화면. 원본 표시, 저탄수·고단백 식단 표시, 재료 보기와 요리 시작 버튼",
        title: "레시피 상세",
        caption: "원 출처와 식단 표시를 함께 보여 줍니다",
      },
      {
        src: "/landing/assistant-ko.webp",
        alt: "AI 요리 도우미 대화 화면. 김치찌개 레시피를 찾아 달라는 요청에 레시피 카드 세 개로 답함",
        title: "AI 요리 도우미",
        caption: "대화로 찾은 레시피를 카드로 보여 줍니다",
      },
      {
        src: "/landing/allergy-ko.webp",
        alt: "알레르기 필터 화면. 셀러리 알레르기로 확인 안 된 레시피 1개를 빼 두고 이번만 보일지 묻는 화면",
        title: "알레르기 필터",
        caption: "확인할 수 없는 레시피는 빼 두고 묻습니다",
      },
      {
        src: "/landing/cooking-ko.webp",
        alt: "요리 모드 화면. 큰 단계 번호와 문장, 아래에 이전·마이크·다음 버튼",
        title: "음성 요리 모드",
        caption: "단계를 크게 보여 주고 말로 묻습니다",
      },
      {
        src: "/landing/steps-ko.webp",
        alt: "요리 모드 6/8 단계 화면. 진행 막대, 단계 문장, 그 단계의 재료 마늘·말린 붉은 고추",
        title: "단계별 진행",
        caption: "지금 몇 번째 단계인지와 그 단계의 재료를 함께 봅니다",
      },
    ],
  },
  languages: {
    eyebrow: "7개 언어",
    title: "일곱 언어로 같은 레시피를",
    body: "레시피를 7개 언어로 번역하고, 약 4만 7천 개 요리 단계에 영어 음성을 제공합니다.",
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
    title: "모르면 막거나, 묻습니다",
    cards: [
      {
        emoji: "🛡️",
        title: "알레르기·식단",
        points: [
          "28개 알레르기 코드로 판정합니다. 확실하면 차단하고, 가능성이 있으면 경고 문구를 붙입니다.",
          "재료를 표준 ID 로 다뤄 자체 레시피·URL·AI 어디서 온 레시피든 같은 기준을 씁니다.",
          "알레르기 판정을 푸는 변경은 사람이 승인합니다.",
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
    body: "정식 출시(마케팅·운영 전환) 전입니다. 지금은 재료 맞추기 엔진을 최종 검증하고 있습니다.",
    badge: "출시 준비 중",
    steps: [
      {
        title: "iOS · Android 앱",
        detail: "React Native(Expo) 앱 · 2026년 7월 빌드",
        state: "done",
      },
      {
        title: "레시피와 7개 언어",
        detail: "자체 레시피 약 7,063편, 유튜브 기반 666편 이상, 7개 언어 번역",
        state: "done",
      },
      {
        title: "재료 맞추기 엔진 최종 검증",
        detail: "관문: 언어별 정확도 98% 이상, 알레르기 오연결 0건",
        state: "now",
      },
      {
        title: "정식 출시",
        detail: "시기는 확정되면 이 페이지에 알립니다",
        state: "todo",
      },
    ],
    stateLabels: { done: "완료", now: "진행 중", todo: "예정" },
  },
  contact: {
    eyebrow: "연락",
    title: "Palmeir Lab 에 문의하기",
    body: "제품·제휴 문의는 아래 이메일로 보내 주세요.",
    companyLabel: "회사",
    company: "Palmeir Lab",
    emailLabel: "이메일",
    emailPending: "문의 주소 준비 중",
    websiteLabel: "웹사이트",
  },
  footer: {
    pending: ["개인정보 처리방침", "고객 지원"],
    pendingTag: "준비 중",
    note: "Keep Cook 은 Palmeir Lab 이 만드는 요리 앱입니다.",
  },
};

const en: LandingCopy = {
  meta: {
    title: "Keep Cook | Palmeir Lab",
    description: siteMeta.en.description,
  },

  header: {
    byline: "by Palmeir Lab",
    nav: [
      { href: "#features", label: "Features" },
      { href: "#screens", label: "Screens" },
      { href: "#safety", label: "Principles" },
      { href: "#status", label: "Status" },
      { href: "#contact", label: "Contact" },
    ],
    langButton: "KO",
    langAria: "한국어로 보기",
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
  },
  hero: {
    status: "Preparing for launch · iOS · Android",
    titleLines: ["Turn what's in your fridge", "into tonight's recipe"],
    body:
      "Keep Cook is a cooking app in 7 languages that turns the ingredients you already have into recipes — filtering for allergies and diets — with an AI cooking companion that guides you step by step.",
    primary: "See the product",
    secondary: "See the app screens",
    fridgeTitle: "My fridge",
    fridgeItems: [
      { emoji: "🍗", name: "Chicken breast" },
      { emoji: "🥜", name: "Cashews" },
      { emoji: "🥒", name: "Cucumber" },
      { emoji: "🥕", name: "Carrot" },
      { emoji: "🧅", name: "Onion" },
    ],
    fridgeResult: "You can cook",
    fridgeResultTitle: "Homestyle Cashew Chicken",
    phoneAlt: "Keep Cook recipe detail screen: Homestyle Cashew Chicken",
  },
  factsLabel: "Keep Cook at a glance",
  facts: [
    { value: "7", label: "languages" },
    { value: "28", label: "allergen codes" },
    { value: "~7,063", label: "in-house recipes" },
    { value: "666+", label: "YouTube-based recipes" },
  ],
  problem: {
    eyebrow: "Problem & solution",
    title: "Three things that keep people from cooking",
    problemLabel: "Problem",
    solutionLabel: "Keep Cook",
    rows: [
      {
        emoji: "🥬",
        problem: "Ingredients at home go to waste, and deciding what to cook means searching every time.",
        solution:
          "Keep Cook stores your fridge as standard “master ingredients” and finds recipes you can make with what you have.",
      },
      {
        emoji: "🥜",
        problem:
          "Allergies, religious and dietary needs mean checking every ingredient by hand — and every recipe names ingredients differently.",
        solution:
          "Ingredients are handled by standard ID, not by name, so allergy and diet checks follow the same rule in every language and source.",
      },
      {
        emoji: "🎬",
        problem: "Cooking videos are hard to follow, and language gets in the way.",
        solution: "Each step plays just its scene from the video, and recipes are translated into 7 languages.",
      },
    ],
  },
  features: {
    eyebrow: "Key features",
    title: "From fridge to table, in one app",
    items: [
      {
        emoji: "🧊",
        title: "Fridge ingredients → recipes",
        body: "Ingredients you own are linked to standard master ingredients (each with a unique ID), so Keep Cook can show the recipes you can make with them.",
      },
      {
        emoji: "🧩",
        title: "Ingredient matching engine",
        body: "Links ingredients written in recipes, URLs and AI-generated text to standard ingredients across 7 languages — and holds back rather than guess wrong. Built in-house.",
        note: "Release gate: ≥98% accuracy per language · zero allergen mismatches — in final validation",
      },
      {
        emoji: "🛡️",
        title: "Allergy & diet safety",
        body: "28 allergen codes: certain matches are blocked, possible ones carry a warning. Diet labels such as halal, vegan and high-protein, plus per-serving nutrition.",
      },
      {
        emoji: "🎙️",
        title: "AI cooking assistant · voice mode",
        body: "Find and adapt recipes in conversation, with results shown as recipe cards. While cooking, ask by voice and hear each step read aloud.",
      },
      {
        emoji: "▶️",
        title: "YouTube step scenes",
        body: "For YouTube recipes, each step plays only its scene. Paste a video URL and Keep Cook turns it into a recipe.",
      },
    ],
  },
  screens: {
    eyebrow: "App screens",
    title: "Real screens from the app",
    body: "iOS screens captured with recipe data from our development environment. Some are shown in Korean; details may change before launch.",
    items: [
      {
        src: "/landing/recipe-en.webp",
        alt: "Recipe detail screen with original-source mark, low-carb and high-protein labels, and Ingredients and Start cooking buttons",
        title: "Recipe detail",
        caption: "Original source and diet labels, side by side",
      },
      {
        src: "/landing/assistant-ko.webp",
        alt: "AI assistant chat (Korean): asked for kimchi stew recipes, it answers with three recipe cards",
        title: "AI cooking assistant",
        caption: "Recipes found in chat come back as cards",
      },
      {
        src: "/landing/allergy-en.webp",
        alt: "Allergy filter screen: with a celery allergy, one unchecked recipe is left out and the app asks whether to show it just once",
        title: "Allergy filter",
        caption: "Recipes it can't verify are left out — and it asks",
      },
      {
        src: "/landing/cooking-ko.webp",
        alt: "Cooking mode (Korean): a large step number and sentence, with Previous, microphone and Next buttons",
        title: "Voice cooking mode",
        caption: "Large steps, and you can ask by voice",
      },
      {
        src: "/landing/steps-ko.webp",
        alt: "Cooking mode (Korean), step 6 of 8: a progress bar, the step sentence and that step's ingredients, garlic and dried red chili",
        title: "Step by step",
        caption: "See which step you're on and what it needs",
      },
    ],
  },
  languages: {
    eyebrow: "7 languages",
    title: "One recipe, seven languages",
    body: "Recipes are translated into 7 languages, with English voice for about 47,000 cooking steps.",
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
    title: "When unsure, we block or ask",
    cards: [
      {
        emoji: "🛡️",
        title: "Allergies & diets",
        points: [
          "28 allergen codes. Certain matches are blocked; possible ones carry a warning.",
          "Ingredients are handled by standard ID, so in-house, URL and AI recipes all follow the same rule.",
          "Any change that loosens an allergy decision needs human approval.",
        ],
      },
      {
        emoji: "🎬",
        title: "Respect for creators",
        points: [
          "Every recipe credits its original creator and links to the original.",
          "For YouTube recipes, each step plays only its scene from the original video.",
        ],
      },
    ],
  },
  status: {
    eyebrow: "Launch status",
    title: "Preparing for launch",
    body: "Keep Cook has not had its public launch (marketing and operations) yet. The ingredient matching engine is in final validation.",
    badge: "Preparing for launch",
    steps: [
      {
        title: "iOS & Android app",
        detail: "React Native (Expo) app · July 2026 build",
        state: "done",
      },
      {
        title: "Recipes in 7 languages",
        detail: "About 7,063 in-house recipes, 666+ YouTube-based recipes, translated into 7 languages",
        state: "done",
      },
      {
        title: "Final validation of the matching engine",
        detail: "Gate: ≥98% accuracy per language, zero allergen mismatches",
        state: "now",
      },
      {
        title: "Public launch",
        detail: "We'll announce the date here once it is set",
        state: "todo",
      },
    ],
    stateLabels: { done: "Done", now: "In progress", todo: "Next" },
  },
  contact: {
    eyebrow: "Contact",
    title: "Contact Palmeir Lab",
    body: "For product or partnership questions, email us.",
    companyLabel: "Company",
    company: "Palmeir Lab",
    emailLabel: "Email",
    emailPending: "Contact address coming soon",
    websiteLabel: "Website",
  },
  footer: {
    pending: ["Privacy policy", "Support"],
    pendingTag: "coming soon",
    note: "Keep Cook is a cooking app made by Palmeir Lab.",
  },
};

export const landingCopy: Readonly<Record<UiLanguage, LandingCopy>> = { ko, en };
