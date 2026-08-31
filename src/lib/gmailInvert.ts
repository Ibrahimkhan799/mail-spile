import {
  type RGB,
  clamp,
  contrastRatio,
  formatHex,
  hslToRgb,
  parseColor,
  relativeLuminance,
  rgbToHsl,
  rewriteColorsInCss,
} from "./colors";

export type InvertProfile = "gmail-android" | "gmail-ios";

export interface InvertResult {
  original: string;
  inverted: string;
  luminance: number;
  hslLightness: number;
  reason: string;
  invertedLuminance: number;
}

/**
 * Approximate Gmail's unpublished dark-mode remapping.
 *
 * Gmail Android does not apply a CSS `filter: invert()`. It inspects each
 * painted color, converts it to HSL, and rewrites lightness when the color
 * would sit on the wrong side of a dark canvas. Pure white (#ffffff, Y=1.0)
 * is snapped to a near-black surface. Off-white neutrals such as #f8f9fa
 * (Y≈0.95) keep a residual lift so cards do not collapse into the same
 * black as the page — which is why logos and hairlines "disappear" against
 * one and look muddy against the other.
 */
export function invertColor(
  input: string,
  profile: InvertProfile = "gmail-android",
  role: "auto" | "background" | "text" = "auto",
): InvertResult | null {
  const rgb = parseColor(input);
  if (!rgb || rgb.a === 0) return null;
  const original = formatHex(rgb);
  const Y = relativeLuminance(rgb);
  const hsl = rgbToHsl(rgb);
  const resolvedRole =
    role === "auto"
      ? Y >= 0.45 || hsl.s >= 0.25
        ? "background"
        : "text"
      : role;

  let inverted: RGB;
  let reason: string;

  if (profile === "gmail-android") {
    ({ inverted, reason } = androidInvert(rgb, hsl, Y, resolvedRole));
  } else {
    ({ inverted, reason } = iosInvert(rgb, hsl, Y, resolvedRole));
  }

  return {
    original,
    inverted: formatHex(inverted),
    luminance: Y,
    hslLightness: hsl.l,
    reason,
    invertedLuminance: relativeLuminance(inverted),
  };
}

function androidInvert(
  rgb: RGB,
  hsl: ReturnType<typeof rgbToHsl>,
  Y: number,
  role: "background" | "text",
): { inverted: RGB; reason: string } {
  // Pure white / near-white canvas: Gmail snaps to a hard dark surface.
  // Button labels and other light text must NOT follow the canvas snap.
  if (Y >= 0.985) {
    if (role === "text") {
      return {
        inverted: { r: 245, g: 245, b: 245, a: rgb.a },
        reason: "light-text-keep",
      };
    }
    return {
      inverted: { r: 26, g: 26, b: 26, a: rgb.a },
      reason: "pure-white-snap",
    };
  }

  // Off-white neutrals: lifted dark gray, hue faintly preserved.
  // #f8f9fa lands here — NOT the same black as #ffffff.
  if (Y >= 0.88 && hsl.s < 0.18) {
    if (role === "text") {
      return {
        inverted: hslToRgb({ h: hsl.h, s: hsl.s * 0.2, l: 0.9, a: rgb.a }),
        reason: "light-text-keep",
      };
    }
    const lift = (0.985 - Y) * 2.8;
    const l = clamp(0.145 + lift, 0.14, 0.22);
    return {
      inverted: hslToRgb({ h: hsl.h || 220, s: Math.min(hsl.s * 1.4, 0.06), l, a: rgb.a }),
      reason: "off-white-lift",
    };
  }

  if (role === "text" && Y < 0.4) {
    // Dark text on a soon-to-be-dark canvas must be lightened.
    const l = clamp(1 - hsl.l * 0.22, 0.78, 0.94);
    return {
      inverted: hslToRgb({ h: hsl.h, s: hsl.s * 0.35, l, a: rgb.a }),
      reason: "dark-text-lift",
    };
  }

  if (Y >= 0.45) {
    // Light brand / pastel surfaces: invert lightness into a compressed dark band.
    const l = clamp((1 - hsl.l) * 0.52 + 0.09, 0.08, 0.36);
    const s = clamp(hsl.s * (hsl.s > 0.4 ? 0.85 : 0.55), 0, 0.75);
    return {
      inverted: hslToRgb({ h: hsl.h, s, l, a: rgb.a }),
      reason: "light-surface-invert",
    };
  }

  // Already-dark brand colors: slight desaturated lift so they do not crush.
  if (Y < 0.12) {
    return {
      inverted: hslToRgb({
        h: hsl.h,
        s: hsl.s * 0.8,
        l: clamp(hsl.l + 0.06, 0, 0.22),
        a: rgb.a,
      }),
      reason: "dark-surface-lift",
    };
  }

  return { inverted: rgb, reason: "passthrough" };
}

function iosInvert(
  rgb: RGB,
  hsl: ReturnType<typeof rgbToHsl>,
  Y: number,
  role: "background" | "text",
): { inverted: RGB; reason: string } {
  // Gmail iOS is milder: it tints the canvas rather than snapping to black.
  if (Y >= 0.985) {
    if (role === "text") {
      return {
        inverted: { r: 242, g: 242, b: 242, a: rgb.a },
        reason: "ios-light-text-keep",
      };
    }
    return {
      inverted: { r: 32, g: 33, b: 36, a: rgb.a },
      reason: "ios-white-dim",
    };
  }
  if (Y >= 0.88 && hsl.s < 0.18) {
    if (role === "text") {
      return {
        inverted: hslToRgb({ h: 220, s: 0.04, l: 0.88, a: rgb.a }),
        reason: "ios-light-text-keep",
      };
    }
    const l = clamp(0.18 + (0.985 - Y) * 1.6, 0.17, 0.26);
    return {
      inverted: hslToRgb({ h: 220, s: 0.05, l, a: rgb.a }),
      reason: "ios-off-white-dim",
    };
  }
  if (role === "text" && Y < 0.4) {
    const l = clamp(1 - hsl.l * 0.35, 0.7, 0.9);
    return {
      inverted: hslToRgb({ h: hsl.h, s: hsl.s * 0.4, l, a: rgb.a }),
      reason: "ios-text-lift",
    };
  }
  if (Y >= 0.55) {
    const l = clamp((1 - hsl.l) * 0.4 + 0.16, 0.14, 0.42);
    return {
      inverted: hslToRgb({ h: hsl.h, s: hsl.s * 0.6, l, a: rgb.a }),
      reason: "ios-surface-dim",
    };
  }
  return { inverted: rgb, reason: "passthrough" };
}

export function invertHex(
  input: string,
  profile: InvertProfile = "gmail-android",
  role: "auto" | "background" | "text" = "auto",
): string {
  return invertColor(input, profile, role)?.inverted ?? input;
}

const BG_PROPS = new Set([
  "background",
  "background-color",
  "border-color",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "outline-color",
]);

const SKIP_INVERT_PROPS = new Set(["filter", "background-image", "-ms-filter"]);

export function invertCssValue(
  css: string,
  profile: InvertProfile,
  prop?: string,
): string {
  const name = prop?.toLowerCase() ?? "";
  if (SKIP_INVERT_PROPS.has(name)) return css;
  const role: "auto" | "background" | "text" =
    BG_PROPS.has(name)
      ? "background"
      : name === "color"
        ? "text"
        : "auto";
  return rewriteColorsInCss(css, (_hex, rgb) => {
    const result = invertColor(formatHex(rgb), profile, role);
    return result?.inverted ?? formatHex(rgb);
  });
}

export interface ColorMutation {
  original: string;
  android: InvertResult;
  ios: InvertResult;
  contrastOnAndroidCanvas: number;
  warning: string | null;
}

export function mutationFor(
  original: string,
  canvasAndroid = "#1a1a1a",
): ColorMutation | null {
  const android = invertColor(original, "gmail-android");
  const ios = invertColor(original, "gmail-ios");
  if (!android || !ios) return null;
  const inverted = parseColor(android.inverted);
  const canvas = parseColor(canvasAndroid);
  const contrast =
    inverted && canvas ? contrastRatio(inverted, canvas) : 1;
  let warning: string | null = null;
  if (android.reason === "pure-white-snap") {
    warning =
      "Pure white becomes a hard black canvas — transparent dark logos vanish.";
  } else if (android.reason === "off-white-lift") {
    warning =
      "Off-white does not snap to the same black as #ffffff; cards float as muddy gray.";
  } else if (contrast < 2.5 && android.luminance > 0.4) {
    warning = "Inverted surface sits close to Gmail's canvas — edges will crush.";
  }
  return {
    original: android.original,
    android,
    ios,
    contrastOnAndroidCanvas: contrast,
    warning,
  };
}

const ANDROID_CANVAS = "#1a1a1a";

export function applyGmailInvertToDocument(
  html: string,
  profile: InvertProfile,
): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const rewriteAttr = (value: string, role: "auto" | "background" | "text") =>
    rewriteColorsInCss(value, (_hex, rgb) => invertHex(formatHex(rgb), profile, role));

  const walk = (el: Element) => {
    const style = el.getAttribute("style");
    if (style) {
      const rewritten = style
        .split(";")
        .map((decl) => {
          const idx = decl.indexOf(":");
          if (idx === -1) return decl;
          const prop = decl.slice(0, idx).trim();
          const value = decl.slice(idx + 1);
          return `${prop}:${invertCssValue(value, profile, prop)}`;
        })
        .join(";");
      el.setAttribute("style", rewritten);
    }
    for (const attr of ["bgcolor", "color"]) {
      const v = el.getAttribute(attr);
      if (v) {
        el.setAttribute(
          attr,
          rewriteAttr(v, attr === "bgcolor" ? "background" : "text"),
        );
      }
    }
    const border = el.getAttribute("bordercolor");
    if (border) el.setAttribute("bordercolor", rewriteAttr(border, "background"));
    for (const child of Array.from(el.children)) walk(child);
  };

  if (doc.body) walk(doc.body);
  if (doc.documentElement) {
    const existing = doc.body.getAttribute("style") || "";
    if (!/background/i.test(existing)) {
      const canvas = invertHex("#ffffff", profile, "background");
      doc.body.setAttribute(
        "style",
        `background-color:${canvas};${existing}`.replace(/;+$/, ";"),
      );
      doc.body.setAttribute("bgcolor", canvas);
    }
  }
  return `<!DOCTYPE html>${doc.documentElement.outerHTML}`;
}

export function canvasFor(profile: InvertProfile): string {
  return invertHex("#ffffff", profile, "background");
}

export { ANDROID_CANVAS };
