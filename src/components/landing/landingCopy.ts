import type { UiLanguage } from "../../lib/languageStorage";
import { company } from "../../lib/companyInfo";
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
    /** "Coming to" store labels. Plain text, no store logos or links until the app is live. */
    readonly storeBadges: readonly string[];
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
      /** null = the screenshot is still being taken; a placeholder frame is shown. */
      readonly src: string | null;
      readonly alt: string;
      readonly title: string;
      readonly caption: string;
      readonly placeholderEmoji?: string;
    }[];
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
    readonly githubLabel: string;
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
    readonly legalLinks: readonly { readonly href: string; readonly label: string }[];
    readonly draftTag: string;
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

const ko: LandingCopy = {
  meta: {
    title: "Keep Cook | Palmier Lab",
    // Same text as the static link-preview tags (src/lib/siteMeta.ts).
    description: siteMeta.ko.description,
  },
  header: {
    byline: "by Palmier Lab",
    nav: [
      { href: "#features", label: "기능" },
      { href: "#screens", label: "앱 화면" },
      { href: "#safety", label: "안전 원칙" },
      { href: "#status", label: "출시 상태" },
      { href: "#about", label: "회사" },
    ],
    langButton: "EN",
    langAria: "Switch to English",
    themeToDark: "다크 모드로 보기",
    themeToLight: "라이트 모드로 보기",
  },
  hero: {
    status: "출시 준비 중",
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
    storeBadges: ["App Store 출시 예정", "Google Play 출시 예정"],
  },
  factsLabel: "Keep Cook 한눈에",
  facts: [
    { value: "7개", label: "언어" },
    { value: "28가지", label: "알레르기 유발 식품" },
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
          "냉장고에 있는 재료를 정확히 알아보고, 그 재료로 만들 수 있는 레시피를 찾아 줍니다.",
      },
      {
        emoji: "🥜",
        problem:
          "알레르기·종교·식단이 있으면 재료를 하나하나 확인해야 합니다. 레시피마다 재료 이름도 제각각입니다.",
        solution:
          "어떤 나라 말로 쓴 레시피든, 유튜브에서 가져온 레시피든 같은 기준으로 알레르기와 식단을 확인합니다.",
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
        body: "가진 재료를 기록해 두면, 그 재료로 지금 만들 수 있는 레시피를 보여 줍니다.",
      },
      {
        emoji: "🌍",
        title: "어디서 온 레시피든 같은 기준",
        body: "7개 언어 중 어느 말로 쓴 레시피든, 유튜브나 링크에서 가져온 레시피든, AI 가 만든 레시피든 같은 기준으로 재료를 읽고 확인합니다.",
      },
      {
        emoji: "🛡️",
        title: "알레르기·식단 안전",
        body: "28가지 알레르기 유발 식품을 확인해, 확실하면 걸러 내고 가능성이 있으면 미리 알려 줍니다. 할랄·비건·고단백 같은 식단 표시와 1인분 기준 영양도 보여 줍니다.",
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
        // Re-shot 2026-12-03 (r2, app 2956c0f2): storage "우리 집 냉장고", icons match the items.
        src: "/landing/fridge-ko.webp",
        placeholderEmoji: "🧊",
        alt: "냉장고 재료 화면. 우리 집 냉장고, 재료 7개(달걀·배추김치·양파·우유·사과·대파·두부)와 남은 보관 기간",
        title: "냉장고 재료",
        caption: "가진 재료와 유통기한을 한눈에 봅니다",
      },
      {
        src: "/landing/recipe-source-ko.webp",
        alt: "레시피 상세 화면. 집에서 만드는 캐슈넛 닭고기 볶음, 저탄수·고단백 1인분 기준 표시, 원문 표시, 재료 보기와 요리 시작 버튼",
        title: "레시피 상세",
        caption: "원 출처와 식단 표시를 함께 보여 줍니다",
      },
      {
        src: "/landing/allergy-warning-ko.webp",
        alt: "레시피 상세 화면의 알레르기 경고. '내 알레르기 재료가 3개 있어요'(김밥·튀김가루·치즈의 우유)와 대체 재료 묻기 버튼, 재료 줄의 '내 알레르기: 우유' 표시",
        title: "알레르기 경고",
        caption: "레시피 속 내 알레르기 재료를 바로 알려 줍니다",
      },
      {
        src: "/landing/assistant-ko.webp",
        // Re-shot 2026-12-03 (r3, app 2956c0f2).
        alt: "AI 요리 도우미 대화 화면. 김치찌개 레시피를 알려 달라는 요청에 알레르기로 맞지 않는 4개를 빼고 레시피 카드 세 개로 답하며, 우유 성분이 들어 있을 수 있다고 알림",
        title: "AI 요리 도우미",
        caption: "대화로 찾은 레시피를 알레르기에 맞춰 카드로 보여 줍니다",
      },
      {
        src: "/landing/cooking-ko.webp",
        alt: "요리 모드 화면. 큰 단계 번호와 문장, 아래에 이전·마이크·다음 버튼",
        title: "음성 요리 모드",
        caption: "단계를 크게 보여 주고 말로 묻습니다",
      },
    ],
    placeholderText: "새 화면 준비 중",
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
          "28가지 알레르기 유발 식품을 확인합니다. 확실하면 걸러 내고, 가능성이 있으면 미리 알려 줍니다.",
          "우리 레시피든, 링크에서 가져온 레시피든, AI 가 만든 레시피든 같은 기준으로 확인합니다.",
          "알레르기 확인 기준은 사람이 직접 검토한 뒤에만 바꿉니다.",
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
      "팔미에랩(Palmier Lab)은 유현우가 혼자 세운 회사입니다. 작더라도 분명한 가치를 세상에 더하는 일에 관심을 두고, 제품 기획부터 앱과 서버 개발까지 직접 합니다.",
      "Keep Cook 은 팔미에랩의 프로젝트로, 집에 있는 재료로 매일의 식사를 덜 고민하게 하자는 데서 출발했습니다.",
    ],
    githubLabel: "GitHub",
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
    legalLinks: [
      { href: "/privacy?lang=ko", label: "개인정보 처리방침" },
      { href: "/terms?lang=ko", label: "이용약관" },
    ],
    draftTag: "시행 전 초안",
    note: "Keep Cook 은 팔미에랩(Palmier Lab)이 만드는 요리 앱입니다.",
  },
};

const en: LandingCopy = {
  meta: {
    title: "Keep Cook | Palmier Lab",
    description: siteMeta.en.description,
  },

  header: {
    byline: "by Palmier Lab",
    nav: [
      { href: "#features", label: "Features" },
      { href: "#screens", label: "Screens" },
      { href: "#safety", label: "Principles" },
      { href: "#status", label: "Status" },
      { href: "#about", label: "Company" },
    ],
    langButton: "KO",
    langAria: "한국어로 보기",
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
  },
  hero: {
    status: "Preparing for launch",
    titleLines: ["Turn what's in your fridge", "into tonight's recipe"],
    body:
      "Keep Cook is a cooking app in seven languages that turns the ingredients you already have into recipes. It filters out recipes that don't fit your allergies or diet, and an AI cooking assistant walks you through every step.",
    primary: "Explore the product",
    secondary: "View app screens",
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
    storeBadges: ["Coming to the App Store", "Coming to Google Play"],
  },
  factsLabel: "Keep Cook at a glance",
  facts: [
    { value: "7", label: "languages" },
    { value: "28", label: "common food allergens" },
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
        problem: "Food at home goes to waste, and deciding what to cook means searching all over again, every time.",
        solution:
          "Keep Cook recognizes what's in your fridge and finds recipes you can make with it.",
      },
      {
        emoji: "🥜",
        problem:
          "People with allergies or religious and dietary restrictions have to check every ingredient by hand — and every recipe names ingredients differently.",
        solution:
          "Whatever language a recipe is written in, and wherever it comes from — including YouTube — Keep Cook checks it for allergies and diets the same way.",
      },
      {
        emoji: "🎬",
        problem: "Cooking videos are hard to follow, especially in a language you don't speak.",
        solution: "Each step plays only its matching scene from the video, and recipes are translated into seven languages.",
      },
    ],
  },
  features: {
    eyebrow: "Key features",
    title: "From fridge to table, in one app",
    items: [
      {
        emoji: "🧊",
        title: "From your fridge to recipes",
        body: "Keep track of what you have, and Keep Cook shows you what you can cook with it right now.",
      },
      {
        emoji: "🌍",
        title: "One standard for every recipe",
        body: "Recipes written in any of our seven languages, imported from YouTube or the web, or created with AI are all read and checked the same way.",
      },
      {
        emoji: "🛡️",
        title: "Allergy & diet safety",
        body: "Keep Cook checks for 28 common food allergens: it filters out recipes that definitely contain them and warns you when one might. Diet labels such as halal, vegan and high-protein, plus nutrition per serving.",
      },
      {
        emoji: "🎙️",
        title: "AI cooking assistant & voice mode",
        body: "Find and adapt recipes by chatting, with results shown as recipe cards. While you cook, ask questions by voice and have each step read aloud.",
      },
      {
        emoji: "▶️",
        title: "YouTube scenes, step by step",
        body: "For recipes based on YouTube videos, each step plays only its matching scene. Paste a video link and Keep Cook turns it into a recipe.",
      },
    ],
  },
  screens: {
    eyebrow: "App screens",
    title: "Real screens from the app",
    body: "iOS screenshots taken with recipe data from our development environment. Some screens are in Korean, and details may change before launch.",
    items: [
      {
        src: "/landing/fridge-ko.webp",
        placeholderEmoji: "🧊",
        alt: "Fridge screen in Korean: a home fridge with 7 ingredients (egg, napa cabbage kimchi, onion, milk, apple, green onion, tofu) and the days left for each",
        title: "Your fridge",
        caption: "What you have and when it expires, at a glance",
      },
      {
        src: "/landing/recipe-en.webp",
        alt: "Recipe detail screen with original-source mark, low-carb and high-protein labels, and Ingredients and Start cooking buttons",
        title: "Recipe detail",
        caption: "Original source and diet labels at a glance",
      },
      {
        src: "/landing/allergy-warning-ko.webp",
        alt: "Allergy warning on a recipe screen (Korean): 'three of your allergy ingredients are here' (milk in the gimbap, batter mix and cheese), an 'ask for substitutes' button, and the ingredient row marked 'my allergy: milk'",
        title: "Allergy warning",
        caption: "Flags your allergens inside the recipe itself",
      },
      {
        src: "/landing/assistant-ko.webp",
        alt: "AI assistant chat (Korean): asked for kimchi stew recipes, it leaves out 4 that don't fit the user's allergies, answers with three recipe cards and notes that some may contain milk",
        title: "AI cooking assistant",
        caption: "Recipes you find in chat appear as cards, with your allergies applied",
      },
      {
        src: "/landing/cooking-ko.webp",
        alt: "Cooking mode (Korean): a large step number and sentence, with Previous, microphone and Next buttons",
        title: "Voice cooking mode",
        caption: "Large, clear steps — and you can ask by voice",
      },
    ],
    placeholderText: "New screenshot coming",
  },
  languages: {
    eyebrow: "7 languages",
    title: "One recipe, seven languages",
    body: "Recipes are translated into seven languages, with English audio for about 47,000 cooking steps.",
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
    title: "When in doubt, we block or ask",
    cards: [
      {
        emoji: "🛡️",
        title: "Allergies & diets",
        points: [
          "We check for 28 common food allergens. If a recipe definitely contains one, we filter it out; if it might, we warn you first.",
          "Our own recipes, recipes imported from links and AI-generated recipes are all checked the same way.",
          "Allergy-check rules only change after a person has reviewed them.",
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
    body: "Keep Cook is preparing for its public launch, and we're doing a final review of recipe quality.",
    badge: "Preparing for launch",
    steps: [
      {
        title: "iOS and Android app",
        detail: "Built with React Native (Expo) · July 2026 build",
        state: "done",
      },
      {
        title: "Recipes in seven languages",
        detail: "About 7,063 in-house recipes and 666+ YouTube-based recipes, translated into seven languages",
        state: "done",
      },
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
      body: "We'll e-mail you when Keep Cook is on the App Store and Google Play.",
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
      fallbackBefore: "For launch updates, email ",
      fallbackAfter: ".",
    },
  },
  about: {
    eyebrow: "Company",
    title: "Palmier Lab (팔미에랩)",
    // Founder note approved for publishing by the owner (2026-12-03, via the coordinator).
    body: [
      "Palmier Lab is a one-person company in Seoul, founded by Hyunwoo Yu to build things that create real value. Everything from product design to the app and the server is built by the founder.",
      "Keep Cook is a Palmier Lab project. It started from an everyday question: what can I cook with what I already have?",
    ],
    githubLabel: "GitHub",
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
    legalLinks: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
    ],
    draftTag: "Draft, not yet in effect",
    note: "Keep Cook is a cooking app made by Palmier Lab.",
  },
};

export const landingCopy: Readonly<Record<UiLanguage, LandingCopy>> = { ko, en };
