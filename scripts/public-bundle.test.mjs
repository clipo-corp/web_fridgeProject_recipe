// Builds the real public bundle into a temp folder and checks it for strings that must not
// ship before launch (legacy contacts, unconfirmed store link, Render API calls). The one
// company contact address is allowed; the personal address, every gmail address and every
// other e-mail address (including look-alikes of the allowed one) are not.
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
const allowedContact = "support@keep-cook.com";
const gmailPattern = "[A-Za-z0-9._%+-]+@gmail\\.com";
const anyEmailPattern = "[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}";

const hitPatterns = (dir) => findForbidden(dir).hits.map((hit) => hit.pattern);
const checkerFails = (dir) => {
  try {
    execFileSync(process.execPath, [checker, dir], { stdio: "pipe" });
    return false;
  } catch {
    return true;
  }
};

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

  it("catches the personal address and every other gmail address", () => {
    const personal = plantedDist('const e="mailto:clipocor@gmail.com";');
    expect(hitPatterns(personal)).toEqual(expect.arrayContaining(["clipocor", gmailPattern]));
    expect(checkerFails(personal)).toBe(true);

    for (const address of ["someone@gmail.com", "support.keepcook@gmail.com", "SUPPORT@GMAIL.COM"]) {
      const dir = plantedDist(`const e="mailto:${address}";`);
      expect(hitPatterns(dir), address).toContain(gmailPattern);
      expect(checkerFails(dir), address).toBe(true);
    }
  });

  it("catches look-alikes of the allowed address", () => {
    for (const address of [
      "support@keep-cook.com.evil.io",
      "xsupport@keep-cook.com",
      "support@keep-cook.co",
      "support@keep-cook.com-mail.net",
      "help@keep-cook.com",
    ]) {
      // Next to the real address, so masking it must not hide the fake.
      const dir = plantedDist(`const ok="${allowedContact}";const e="mailto:${address}";`);
      expect(hitPatterns(dir), address).toContain(anyEmailPattern);
      expect(checkerFails(dir), address).toBe(true);
    }
  });

  it("keeps every other ban even right next to the allowed address", () => {
    const planted = {
      "010[-. ]?4233[-. ]?7306": "tel:01042337306",
      Palmeir: "by Palmeir Lab",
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

  it("allows unconfirmed privacy fields only in preview and keeps all other bans", () => {
    for (const marker of ["[확정 전]", "[Pending confirmation]"]) {
      const dir = plantedDist(marker);
      expect(checkerFails(dir)).toBe(true);
      expect(() => execFileSync(process.execPath, [checker, "--preview", dir])).not.toThrow();
      writeFileSync(join(dir, "index.html"), "clipocor@gmail.com");
      expect(() => execFileSync(process.execPath, [checker, "--preview", dir], { stdio: "pipe" })).toThrow();
    }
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
      const { files, hits } = findForbidden(outDir, { preview: true });
      expect(files).toBeGreaterThan(0);
      expect(hits).toEqual([]);
      // The company address really ships, and nothing of the personal address is left.
      const js = readdirSync(join(outDir, "assets"))
        .filter((name) => name.endsWith(".js"))
        .map((name) => readFileSync(join(outDir, "assets", name), "utf8"))
        .join("\n");
      expect(js).toContain(allowedContact);
      expect(js).not.toMatch(/clipocor/i);
      // Release A: no unfilled blank and none of the release-B code (policy drafts, sign-up).
      expect(js).not.toMatch(/［|TO CONFIRM|확정 필요/);
      // (Policy text and the sign-up form are compiled out; short copy labels may remain.)
      expect(js).not.toMatch(/launch-waitlist|bot-field|민감정보|sensitive information/);
    },
    120_000,
  );
});
