// Builds the real public bundle into a temp folder and checks it for strings that must not
// ship before launch (legacy contacts, unconfirmed store link, Render API calls). The one
// owner-confirmed contact address is allowed; every other gmail address is not.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { describe, expect, it } from "vitest";
import { findForbidden } from "./check-public-bundle.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const checker = join(root, "scripts", "check-public-bundle.mjs");
const allowedContact = "clipocor@gmail.com";

function plantedDist(js) {
  const dir = mkdtempSync(join(tmpdir(), "kc-bundle-planted-"));
  mkdirSync(join(dir, "assets"));
  writeFileSync(join(dir, "index.html"), "<p>ok</p>");
  writeFileSync(join(dir, "assets", "x.js"), js);
  return dir;
}

describe("public bundle guard", () => {
  it("catches a planted legacy contact and a server call (negative control)", () => {
    const dir = plantedDist(
      'const a="mailto:clipocor@naver.com";fetch("https://smart-fridge-server-dbvf.onrender.com/api/recipe/load")',
    );
    const { hits } = findForbidden(dir);
    expect(hits.map((hit) => hit.pattern)).toEqual(
      expect.arrayContaining(["clipocor", "onrender\\.com", "smart-fridge-server"]),
    );
    expect(() => execFileSync(process.execPath, [checker, dir], { stdio: "pipe" })).toThrow();
  });

  it("lets exactly the confirmed contact address through", () => {
    const dir = plantedDist(
      `const e="${allowedContact}";const h=\`mailto:${allowedContact}\`;const t="Email ${allowedContact}.";`,
    );
    expect(findForbidden(dir).hits).toEqual([]);
    expect(() => execFileSync(process.execPath, [checker, dir], { stdio: "pipe" })).not.toThrow();
  });

  it("still catches any other gmail address, including look-alikes of the allowed one", () => {
    for (const address of ["someone@gmail.com", "x" + allowedContact, "clipocor.kr@gmail.com"]) {
      const dir = plantedDist(`const e="mailto:${address}";`);
      const patterns = findForbidden(dir).hits.map((hit) => hit.pattern);
      expect(patterns, address).toContain("[A-Za-z0-9._%+-]+@gmail\\.com");
      expect(() => execFileSync(process.execPath, [checker, dir], { stdio: "pipe" }), address).toThrow();
    }
  });

  it("keeps every other ban even right next to the allowed address", () => {
    const planted = {
      "010[-. ]?4233[-. ]?7306": "tel:01042337306",
      "\\bClipo\\b": "Clipo",
      "webfridgerecipe\\.netlify\\.app": "https://webfridgerecipe.netlify.app/",
      "keepcook\\.app": "https://keepcook.app",
      "onrender\\.com": "https://x.onrender.com",
      "/api/(recipe|support|public|auth|recipes)\\b": "/api/support/reports",
    };
    for (const [pattern, value] of Object.entries(planted)) {
      const dir = plantedDist(`const e="${allowedContact}";const v="${value}";`);
      expect(findForbidden(dir).hits.map((hit) => hit.pattern), value).toContain(pattern);
    }
    // Dashed phone form too.
    const dashed = plantedDist(`const e="${allowedContact} / 010-4233-7306";`);
    expect(findForbidden(dashed).hits.map((hit) => hit.pattern)).toContain("010[-. ]?4233[-. ]?7306");
  });

  it(
    "ships no legacy contact details, store link or server calls",
    async () => {
      const outDir = mkdtempSync(join(tmpdir(), "kc-bundle-"));
      await build({
        root,
        configFile: join(root, "vite.config.ts"),
        logLevel: "silent",
        build: { outDir, emptyOutDir: true },
      });
      const { files, hits } = findForbidden(outDir);
      expect(files).toBeGreaterThan(0);
      expect(hits).toEqual([]);
      // The confirmed contact address really ships (and is the only reason "clipocor" appears).
      const js = readdirSync(join(outDir, "assets"))
        .filter((name) => name.endsWith(".js"))
        .map((name) => readFileSync(join(outDir, "assets", name), "utf8"))
        .join("\n");
      expect(js).toContain(allowedContact);
    },
    120_000,
  );
});
