import { describe, expect, it } from "vitest";
import {
  HOUSEHOLD_MEALS_PER_DAY,
  HOUSEHOLD_MEALS_PER_SECOND,
  HOUSEHOLD_TONNES_PER_SECOND,
  HOUSEHOLD_TONNES_PER_YEAR,
  SECONDS_PER_DAY,
  SECONDS_PER_YEAR,
  estimateHouseholdWaste,
  formatEstimatedMeals,
  formatEstimatedTonnes,
} from "./wasteStats";

describe("UNEP 2024 household waste estimates", () => {
  it("derives per-second rates directly from published daily and annual figures", () => {
    expect(HOUSEHOLD_MEALS_PER_SECOND).toBeCloseTo(11_574.074, 2);
    expect(HOUSEHOLD_TONNES_PER_SECOND).toBeCloseTo(20.0089, 3);
    expect(HOUSEHOLD_MEALS_PER_SECOND * SECONDS_PER_DAY).toBeCloseTo(HOUSEHOLD_MEALS_PER_DAY, 0);
    expect(HOUSEHOLD_TONNES_PER_SECOND * SECONDS_PER_YEAR).toBeCloseTo(HOUSEHOLD_TONNES_PER_YEAR, 0);
  });

  it("estimates elapsed waste monotonically and clamps invalid values to zero", () => {
    expect(estimateHouseholdWaste(0)).toEqual({ meals: 0, tonnes: 0 });
    expect(estimateHouseholdWaste(-500)).toEqual({ meals: 0, tonnes: 0 });
    expect(estimateHouseholdWaste(Number.NaN)).toEqual({ meals: 0, tonnes: 0 });

    const at1s = estimateHouseholdWaste(1000);
    const at10s = estimateHouseholdWaste(10_000);
    expect(at1s.meals).toBe(11_574);
    expect(at1s.tonnes).toBeCloseTo(20.0, 1);
    expect(at10s.meals).toBe(115_740);
    expect(at10s.tonnes).toBeCloseTo(200.1, 1);
  });

  it("formats meals as integers and tonnes with one decimal place", () => {
    expect(formatEstimatedMeals(11_574.9, "en-US")).toBe("11,574");
    expect(formatEstimatedMeals(115_740, "ko-KR")).toBe("115,740");
    expect(formatEstimatedTonnes(20.04, "en-US")).toBe("20.0");
    expect(formatEstimatedTonnes(1200.56, "ko-KR")).toBe("1,200.6");
  });
});
