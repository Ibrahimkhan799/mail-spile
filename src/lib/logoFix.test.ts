import { describe, expect, it } from "vitest";
import { logoSnippet, wrapImage } from "./logoFix";

describe("logo fix", () => {
  it("injects bgcolor halo, padding, and drop-shadow filter", () => {
    const img = `<img src="logo.png" alt="Brand" width="140" style="display:block;" />`;
    const html = wrapImage(img, { haloColor: "#ffffff", padding: 8 });
    expect(html).toContain('bgcolor="#ffffff"');
    expect(html).toContain("padding:8px");
    expect(html).toContain("drop-shadow");
    expect(html).toContain("<!--[if mso]>");
    expect(html).toContain("ms-logo-halo");
  });

  it("builds a copy-paste snippet from a URL", () => {
    const snip = logoSnippet("https://cdn.example/logo.png", "Acme", 160);
    expect(snip).toContain("https://cdn.example/logo.png");
    expect(snip).toContain('alt="Acme"');
    expect(snip).toContain('width="160"');
  });
});
