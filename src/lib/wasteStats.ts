/**
 * Verified public statistics on global household food waste and climate impact.
 *
 * Source: UN Environment Programme (UNEP), Food Waste Index Report 2024 (2022 data).
 * https://www.unep.org/resources/publication/food-waste-index-report-2024
 *
 * All figures come directly from the published report:
 * - Total food waste (2022): 1.05 billion tonnes (19% of food available to consumers)
 * - Household share: 631 million tonnes (60% of global food waste)
 * - Household meals wasted: at least 1 billion meals per day (conservative estimate)
 * - Household per-capita waste: 79 kg per person per year
 * - Climate impact: food loss and waste generate 8–10% of global greenhouse gas emissions
 *
 * No unsourced conversion multipliers (trees, cars, per-meal CO2 heuristics) are used.
 * Live counters simply convert the published daily / annual figures to per-second estimates.
 */

export const UNEP_FOOD_WASTE_2024_URL =
  "https://www.unep.org/resources/publication/food-waste-index-report-2024";

export const SECONDS_PER_DAY = 86_400;
export const SECONDS_PER_YEAR = 365 * SECONDS_PER_DAY;

/** Conservative global household figure from UNEP 2024: at least 1 billion meals/day. */
export const HOUSEHOLD_MEALS_PER_DAY = 1_000_000_000;
export const HOUSEHOLD_MEALS_PER_SECOND = HOUSEHOLD_MEALS_PER_DAY / SECONDS_PER_DAY;

/** Household food waste in 2022 from UNEP 2024: 631 million tonnes/year. */
export const HOUSEHOLD_TONNES_PER_YEAR = 631_000_000;
export const HOUSEHOLD_TONNES_PER_SECOND = HOUSEHOLD_TONNES_PER_YEAR / SECONDS_PER_YEAR;

export type WasteEstimate = {
  readonly meals: number;
  readonly tonnes: number;
};

/** Converts elapsed milliseconds into estimated global household food waste. */
export function estimateHouseholdWaste(elapsedMs: number): WasteEstimate {
  const seconds = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs / 1000 : 0);
  return {
    meals: Math.floor(seconds * HOUSEHOLD_MEALS_PER_SECOND),
    tonnes: seconds * HOUSEHOLD_TONNES_PER_SECOND,
  };
}

export function formatEstimatedMeals(meals: number, locale: string): string {
  return Math.max(0, Math.floor(meals)).toLocaleString(locale);
}

export function formatEstimatedTonnes(tonnes: number, locale: string): string {
  return Math.max(0, tonnes).toLocaleString(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}
