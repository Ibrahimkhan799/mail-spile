import { describe, expect, it } from "vitest";
import { relativeLuminance, parseColor } from "./colors";
import { invertColor, invertCssValue, invertHex, mutationFor } from "./gmailInvert";

describe("Gmail Android inversion", () => {
  it("snaps pure white to a harder black than off-white", () => {
    const white = invertColor("#ffffff", "gmail-android")!;
    const off = invertColor("#f8f9fa", "gmail-android")!;
    expect(white.reason).toBe("pure-white-snap");
    expect(off.reason).toBe("off-white-lift");
    expect(white.invertedLuminance).toBeLessThan(off.invertedLuminance);
    expect(white.inverted).not.toBe(off.inverted);
    expect(relativeLuminance(parseColor(white.inverted)!)).toBeLessThan(0.05);
  });

  it("lifts dark body copy so it survives a dark canvas", () => {
    const text = invertColor("#0f172a", "gmail-android", "text")!;
    expect(text.reason).toBe("dark-text-lift");
    expect(text.invertedLuminance).toBeGreaterThan(0.5);
  });

  it("keeps white button labels light instead of snapping to canvas black", () => {
    const label = invertColor("#ffffff", "gmail-android", "text")!;
    expect(label.reason).toBe("light-text-keep");
    expect(label.invertedLuminance).toBeGreaterThan(0.8);
  });

  it("does not invert already-dark indigo as if it were a canvas", () => {
    const indigo = invertColor("#4f46e5", "gmail-android")!;
    expect(["passthrough", "dark-surface-lift"]).toContain(indigo.reason);
    expect(indigo.invertedLuminance).toBeLessThan(0.35);
  });

  it("treats Gmail iOS more gently than Android for white", () => {
    const android = invertHex("#ffffff", "gmail-android", "background");
    const ios = invertHex("#ffffff", "gmail-ios", "background");
    expect(android).not.toBe(ios);
    expect(relativeLuminance(parseColor(ios)!)).toBeGreaterThan(
      relativeLuminance(parseColor(android)!),
    );
  });
});

describe("mutation matrix", () => {
  it("warns when white will eat transparent logos", () => {
    const m = mutationFor("#ffffff")!;
    expect(m.warning).toMatch(/logos/i);
  });

  it("leaves drop-shadow filter colors alone so logo halos survive the preview", () => {
    const css = "drop-shadow(0 0 2px rgba(255,255,255,.9))";
    expect(invertCssValue(css, "gmail-android", "filter")).toBe(css);
  });
});
