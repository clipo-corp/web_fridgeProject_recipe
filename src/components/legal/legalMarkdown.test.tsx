import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LegalBlocks, parseLegalMarkdown } from "./legalMarkdown";

const html = (source: string) => renderToStaticMarkup(<LegalBlocks blocks={parseLegalMarkdown(source)} />);

describe("legal markdown", () => {
  it("renders the supported subset", () => {
    const out = html(`## A {#a}\n\nText with **bold** and [mail](mailto:support@keep-cook.com).\n\n- one\n- two\n\n1. first\n2. second\n\n| H1 | H2 |\n|---|---|\n| c1 | ［확정 필요］ |`);
    expect(out).toContain('<h2 id="a" class="lp-legal__h2">A</h2>');
    expect(out).toContain("<strong>bold</strong>");
    expect(out).toContain('href="mailto:support@keep-cook.com"');
    expect(out).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(out).toContain("<ol><li>first</li><li>second</li></ol>");
    expect(out).toContain('<th scope="col">H1</th>');
    expect(out).toContain('<span class="lp-tbc">［확정 필요］</span>');
  });

  it("does not render unsafe links or raw HTML", () => {
    const out = html(`[x](javascript:alert(1)) <script>alert(1)</script>`);
    expect(out).not.toContain("javascript:");
    expect(out).not.toContain("<script>");
    expect(out).toContain("&lt;script&gt;");
  });
});
