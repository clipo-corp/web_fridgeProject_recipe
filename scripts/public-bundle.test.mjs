// Builds the real public bundle into a temp folder and checks it for strings that must not
// ship before launch (legacy contacts, unconfirmed store link, Render API calls).
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { describe, expect, it } from "vitest";
import { findForbidden } from "./check-public-bundle.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const checker = join(root, "scripts", "check-public-bundle.mjs");

describe("public bundle guard", () => {
  it("catches a planted legacy contact and a server call (negative control)", () => {
    const dir = mkdtempSync(join(tmpdir(), "kc-bundle-planted-"));
    mkdirSync(join(dir, "assets"));
    writeFileSync(join(dir, "index.html"), "<p>ok</p>");
    writeFileSync(
      join(dir, "assets", "x.js"),
      'const a="mailto:clipocor@gmail.com";fetch("https://smart-fridge-server-dbvf.onrender.com/api/recipe/load")',
    );
    const { hits } = findForbidden(dir);
    expect(hits.map((hit) => hit.pattern)).toEqual(
      expect.arrayContaining(["clipocor", "onrender\\.com", "smart-fridge-server"]),
    );
    expect(() => execFileSync(process.execPath, [checker, dir], { stdio: "pipe" })).toThrow();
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
    },
    120_000,
  );
});
