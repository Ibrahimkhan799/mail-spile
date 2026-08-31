import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  formatHex,
  parseColor,
  relativeLuminance,
  rgbToHsl,
} from "./colors";

describe("parseColor", () => {
  it("parses hex, short hex, named, rgb, and hsl", () => {
    expect(formatHex(parseColor("#ffffff")!)).toBe("#ffffff");
    expect(formatHex(parseColor("#fff")!)).toBe("#ffffff");
    expect(formatHex(parseColor("white")!)).toBe("#ffffff");
    expect(formatHex(parseColor("rgb(248, 249, 250)")!)).toBe("#f8f9fa");
    expect(formatHex(parseColor("hsl(0, 0%, 100%)")!)).toBe("#ffffff");
  });

  it("returns null for garbage", () => {
    expect(parseColor("nope")).toBeNull();
    expect(parseColor("")).toBeNull();
  });
});

describe("luminance", () => {
  it("ranks white above off-white above indigo", () => {
    const white = relativeLuminance(parseColor("#ffffff")!);
    const off = relativeLuminance(parseColor("#f8f9fa")!);
    const indigo = relativeLuminance(parseColor("#4f46e5")!);
    expect(white).toBeGreaterThan(off);
    expect(off).toBeGreaterThan(0.85);
    expect(indigo).toBeLessThan(0.3);
  });

  it("gives WCAG contrast of 21 for black on white", () => {
    const ratio = contrastRatio(parseColor("#000")!, parseColor("#fff")!);
    expect(ratio).toBeCloseTo(21, 5);
  });
});

describe("hsl roundtrip", () => {
  it("preserves pure red", () => {
    const rgb = parseColor("#ff0000")!;
    const hsl = rgbToHsl(rgb);
    expect(hsl.h).toBeCloseTo(0, 0);
    expect(hsl.s).toBeCloseTo(1, 5);
    expect(hsl.l).toBeCloseTo(0.5, 5);
  });
});
