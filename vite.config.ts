import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { applySiteMeta, switchSiteMetaLanguage } from "./src/lib/siteMeta";

/**
 * Writes the English link-preview tags into index.html and emits index.ko.html with the
 * Korean ones (served for `/?lang=ko` by public/_redirects). Crawlers do not run JS.
 */
function siteMetaPlugin(): Plugin {
  return {
    name: "keepcook-site-meta",
    enforce: "post",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => applySiteMeta(html, "en"),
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
    },
  };
}

const apiBaseUrl = "https://smart-fridge-server-dbvf.onrender.com";

export default defineConfig({
  plugins: [react(), siteMetaPlugin()],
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
