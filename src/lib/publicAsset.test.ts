import { describe, expect, it } from "vitest";
import { publicAsset } from "./publicAsset";

describe("publicAsset", () => {
  it("resolves paths at the root base", () => {
    expect(publicAsset("landing/fridge-ko.webp", "/")).toBe("/landing/fridge-ko.webp");
    expect(publicAsset("/landing/fridge-ko.webp", "/")).toBe("/landing/fridge-ko.webp");
    expect(publicAsset("/app-logo.png", "/")).toBe("/app-logo.png");
    expect(publicAsset("/", "/")).toBe("/");
  });

  it("prefixes subpath preview bases without double slashes", () => {
    expect(publicAsset("/landing/recipe-en.webp", "/2026-12-03-website-preview-r2/")).toBe(
      "/2026-12-03-website-preview-r2/landing/recipe-en.webp",
    );
    expect(publicAsset("app-logo.png", "/2026-12-03-website-preview-r2")).toBe(
      "/2026-12-03-website-preview-r2/app-logo.png",
    );
    expect(publicAsset("/", "/2026-12-03-website-preview-r2/")).toBe(
      "/2026-12-03-website-preview-r2/",
    );
  });
});
