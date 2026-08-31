import { describe, expect, it } from "vitest";
import { compile } from "./transpile";

const SAMPLE = `<div class="max-w-[600px] mx-auto bg-white p-8">
  <img src="https://cdn.example/mark.png" alt="Mark" width="120" />
  <h1 style="color:#0f172a">Hello</h1>
  <div class="flex gap-4">
    <div class="w-1/2">Left</div>
    <div class="w-1/2">Right</div>
  </div>
  <a class="btn" href="https://example.com" style="display:inline-block;background-color:#4f46e5;color:#ffffff;padding:12px 24px;border-radius:6px;">Open</a>
</div>`;

describe("transpile", () => {
  it("emits nested tables, VML buttons, and a logo halo", () => {
    const result = compile(SAMPLE);
    expect(result.html).toContain('role="presentation"');
    expect(result.html).toContain("<table");
    expect(result.stats.tables).toBeGreaterThan(0);
    expect(result.html).toContain("<!--[if mso]>");
    expect(result.html).toContain("v:roundrect");
    expect(result.stats.vmlButtons).toBe(1);
    expect(result.html).toContain("drop-shadow");
    expect(result.stats.logoFixes).toBe(1);
    expect(result.html).toContain("xmlns:v=");
  });

  it("inlines Tailwind padding onto the compiled cell", () => {
    const result = compile(`<div class="p-4 bg-white">Hi</div>`);
    expect(result.html).toMatch(/padding:\s*16px/);
    expect(result.html).toMatch(/#ffffff/i);
  });

  it("strips scripts and javascript hrefs", () => {
    const result = compile(
      `<div><script>alert(1)</script><a href="javascript:alert(1)">x</a></div>`,
    );
    expect(result.html).not.toContain("<script");
    expect(result.html).not.toContain("javascript:");
  });

  it("builds distinct Gmail Android vs light previews", () => {
    const result = compile(`<div style="background-color:#ffffff;color:#111111;padding:8px">Hi</div>`);
    expect(result.gmailAndroidPreview).not.toBe(result.lightPreview);
    expect(result.gmailAndroidPreview.toLowerCase()).toContain("#1a1a1a");
    expect(result.colors.length).toBeGreaterThan(0);
  });

  it("can skip table conversion", () => {
    const result = compile(`<div class="card">Hello</div>`, { tables: false, vml: false, logoFix: false });
    expect(result.fragment).toContain("<div");
  });
});
