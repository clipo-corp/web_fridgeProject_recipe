import { createServer, defineConfig, type Plugin } from "vite";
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
  let base = "/";
  return {
    name: "keepcook-site-meta",
    enforce: "post",
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: "pre",
      handler: (html) => applySiteMeta(applyWaitlistForm(html, releaseFlags), "en"),
    },
    async generateBundle(_options, bundle) {
      const index = bundle["index.html"];
      if (index === undefined || index.type !== "asset") {
        this.error("index.html was not emitted; cannot write index.ko.html");
      }
      const template = String(index.source);
      // Other app routes keep their own client-rendered entry.
      this.emitFile({ type: "asset", fileName: "app.html", source: template });
      const renderer = await createServer({
        configFile: false,
        envDir: false,
        base,
        define: publicFlags,
        optimizeDeps: { noDiscovery: true },
        server: { middlewareMode: true, hmr: false, watch: null, ws: false },
      });
      try {
        const { renderPublicPage } = await renderer.ssrLoadModule("/src/components/landing/renderLanding.tsx");
        for (const language of ["en", "ko"] as const) {
          const name = language === "en" ? "index.html" : "index.ko.html";
          for (const page of ["home", "privacy"] as const) {
            const localized = switchSiteMetaLanguage(template, language, page);
            const html = localized.replace('<div id="root"></div>', () => `<div id="root">${renderPublicPage(language, page)}</div>`);
            if (html === localized) {
              this.error("Missing public page root in HTML template");
            }
            const fileName = page === "home" ? name : `privacy/${name}`;
            if (fileName === "index.html") {
              index.source = html;
            } else {
              this.emitFile({ type: "asset", fileName, source: html });
            }
          }
        }
      } finally {
        await renderer.close();
      }
      this.emitFile({ type: "asset", fileName: "_headers", source: renderHeadersFile(releaseFlags) });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap(releaseFlags, "2026-12-03") });
    },
  };
}

const apiBaseUrl = "https://smart-fridge-server-dbvf.onrender.com";

const publicFlags = {
  __KC_LEGAL_PAGES__: JSON.stringify(releaseFlags.legalPages),
  __KC_LAUNCH_WAITLIST__: JSON.stringify(releaseFlags.launchWaitlist),
};

export default defineConfig({
  plugins: [react(), siteMetaPlugin()],
  define: publicFlags,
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
