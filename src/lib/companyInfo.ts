/**
 * Company facts shown in the footer, the About section and the legal pages.
 * Set by the owner on 2026-12-03 (via the coordinator): 팔미에랩 (Palmier Lab), representative
 * 유현우, Songpa-gu, Seoul, support@keep-cook.com. `null` means "not given yet": the pages
 * show a visible ［확정 필요］ / ［TO CONFIRM］ mark instead of inventing a value.
 * The representative's name is public business information; personal phone numbers and
 * personal e-mail addresses must never be added here (the bundle guard fails the build).
 */
export const company = {
  nameKo: "팔미에랩",
  nameEn: "Palmier Lab",
  representativeKo: "유현우",
  /** English spelling of the representative's name: not given yet. */
  representativeEn: null as string | null,
  businessRegistrationNumber: null as string | null,
  addressKo: { district: "서울특별시 송파구", detail: null as string | null },
  addressEn: { district: "Songpa-gu, Seoul, Republic of Korea", detail: null as string | null },
  email: "support@keep-cook.com",
  github: "https://github.com/jacoong",
  /** Planned public launch on the App Store and Google Play: not given yet. */
  launchTiming: null as string | null,
} as const;

export const toConfirmMark = { ko: "［확정 필요］", en: "［TO CONFIRM］" } as const;
