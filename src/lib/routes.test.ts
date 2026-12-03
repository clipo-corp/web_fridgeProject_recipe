import { describe, expect, it } from "vitest";
import { appRouteForPath, detailPathForRecipe } from "./routes";

describe("appRouteForPath", () => {
  it("opens the company and product introduction at the root", () => {
    expect(appRouteForPath("/")).toEqual({ kind: "home" });
    expect(appRouteForPath("/anything-else")).toEqual({ kind: "home" });
  });

  it("keeps the existing recipe, install, privacy and support pages reachable", () => {
    expect(appRouteForPath("/recipe-catalog")).toEqual({ kind: "catalog" });
    expect(appRouteForPath("/recipe-catalog/")).toEqual({ kind: "catalog" });
    expect(appRouteForPath("/recipe-catalog/seed_china_beverage")).toEqual({
      kind: "recipe-detail",
      recipeId: "seed_china_beverage",
    });
    expect(appRouteForPath("/install")).toEqual({ kind: "install" });
    expect(appRouteForPath("/app-download")).toEqual({ kind: "install" });
    for (const path of ["/privacy", "/privacy/", "/privacy/index.html", "/privacy/index.ko.html"]) {
      expect(appRouteForPath(path)).toEqual({ kind: "privacy" });
    }
    expect(appRouteForPath("/privacy-policy")).toEqual({ kind: "privacy" });
    expect(appRouteForPath("/terms")).toEqual({ kind: "terms" });
    expect(appRouteForPath("/terms-of-service")).toEqual({ kind: "terms" });
    expect(appRouteForPath("/support")).toEqual({ kind: "support" });
    expect(appRouteForPath("/help")).toEqual({ kind: "support" });
  });

  it("does not treat look-alike paths as the catalog", () => {
    expect(appRouteForPath("/recipe-catalogue")).toEqual({ kind: "home" });
  });
});

describe("detailPathForRecipe", () => {
  it("encodes recipe ids for direct recipe detail pages", () => {
    expect(detailPathForRecipe("mock id/with slash")).toBe(
      "/recipe-catalog/mock%20id%2Fwith%20slash",
    );
  });

  it("falls back to the catalog path when the recipe id is empty", () => {
    expect(detailPathForRecipe("")).toBe("/recipe-catalog");
  });
});
