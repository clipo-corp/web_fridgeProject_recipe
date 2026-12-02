import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { releaseFlags } from "./src/lib/releaseFlags";
import { applySiteMeta, switchSiteMetaLanguage } from "./src/lib/siteMeta";
import { applyWaitlistForm, renderHeadersFile, renderSitemap } from "./src/lib/sitePublishing";

/**
 * Writes the English link-preview tags into index.html and emits index.ko.html with the
 * Korean ones (served for `/?lang=ko` by public/_redirects). Crawlers do not run JS.
 * Also applies the release flags: keeps or drops the hidden Netlify form and writes
 * `_headers` (noindex) and `sitemap.xml` for exactly the pages this release shows.
 */
function siteMetaPlugin(): Plugin {
  return {
    name: "keepcook-site-meta",
    enforce: "post",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => applySiteMeta(applyWaitlistForm(html, releaseFlags), "en"),
    },
    generateBundle(_options, bundle) {
      const index = bundle["index.html"];
      if (index === undefined || index.type !== "asset") {
        this.error("index.html was not emitted; cannot write index.ko.html");
      }
      this.emitFile({
        type: "asset",
        fileName: "index.ko.html",
        source: switchSiteMetaLanguage(String(index.source), "ko"),
      });
      this.emitFile({ type: "asset", fileName: "_headers", source: renderHeadersFile(releaseFlags) });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap(releaseFlags, "2026-12-03") });
    },
  };
}

const apiBaseUrl = "https://smart-fridge-server-dbvf.onrender.com";

export default defineConfig({
  plugins: [react(), siteMetaPlugin()],
  define: {
    __KC_LEGAL_PAGES__: JSON.stringify(releaseFlags.legalPages),
    __KC_LAUNCH_WAITLIST__: JSON.stringify(releaseFlags.launchWaitlist),
  },
  server: {
    port: 8091,
    proxy: {
      "/api": {
        target: apiBaseUrl,
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", apiBaseUrl);
          });
        },
      },
    },
  },
});
