/**
 * Company facts shown in the footer and the About section.
 * Set by the owner on 2026-12-03 (via the coordinator): 팔미에랩 (Palmier Lab), representative
 * 유현우, Songpa-gu, Seoul, support@keep-cook.com. `null` means "not given yet": that fact is
 * not shown at all (no placeholder, no guess) and appears by itself once a value is set.
 * The representative's name is public business information; personal phone numbers and
 * personal e-mail addresses must never be added here (the bundle guard fails the build).
 */
export const company = {
  nameKo: "팔미에랩",
  nameEn: "Palmier Lab",
  representativeKo: "유현우",
  /** English spelling given by the owner on 2026-12-03 (passport: surname YU, given name HYUNWOO). */
  representativeEn: "Hyunwoo Yu" as string | null,
  businessRegistrationNumber: null as string | null,
  addressKo: { district: "서울특별시 송파구", detail: null as string | null },
  addressEn: { district: "Songpa-gu, Seoul, Republic of Korea", detail: null as string | null },
  email: "support@keep-cook.com",
  github: "https://github.com/jacoong",
  /** Planned public launch on the App Store and Google Play: not given yet. */
  launchTiming: null as string | null,
} as const;
