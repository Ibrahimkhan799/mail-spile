/** Tailwind v3 default palette (subset used by email authors). */
export const TAILWIND_COLORS: Record<string, Record<string, string>> = {
  slate: {
    "50": "#f8fafc",
    "100": "#f1f5f9",
    "200": "#e2e8f0",
    "300": "#cbd5e1",
    "400": "#94a3b8",
    "500": "#64748b",
    "600": "#475569",
    "700": "#334155",
    "800": "#1e293b",
    "900": "#0f172a",
    "950": "#020617",
  },
  gray: {
    "50": "#f9fafb",
    "100": "#f3f4f6",
    "200": "#e5e7eb",
    "300": "#d1d5db",
    "400": "#9ca3af",
    "500": "#6b7280",
    "600": "#4b5563",
    "700": "#374151",
    "800": "#1f2937",
    "900": "#111827",
    "950": "#030712",
  },
  zinc: {
    "50": "#fafafa",
    "100": "#f4f4f5",
    "200": "#e4e4e7",
    "300": "#d4d4d8",
    "400": "#a1a1aa",
    "500": "#71717a",
    "600": "#52525b",
    "700": "#3f3f46",
    "800": "#27272a",
    "900": "#18181b",
    "950": "#09090b",
  },
  red: {
    "50": "#fef2f2",
    "500": "#ef4444",
    "600": "#dc2626",
    "700": "#b91c1c",
  },
  orange: {
    "50": "#fff7ed",
    "500": "#f97316",
    "600": "#ea580c",
  },
  amber: {
    "50": "#fffbeb",
    "400": "#fbbf24",
    "500": "#f59e0b",
    "600": "#d97706",
  },
  yellow: {
    "50": "#fefce8",
    "400": "#facc15",
    "500": "#eab308",
  },
  green: {
    "50": "#f0fdf4",
    "500": "#22c55e",
    "600": "#16a34a",
    "700": "#15803d",
  },
  emerald: {
    "50": "#ecfdf5",
    "500": "#10b981",
    "600": "#059669",
  },
  teal: {
    "50": "#f0fdfa",
    "500": "#14b8a6",
    "600": "#0d9488",
  },
  cyan: {
    "50": "#ecfeff",
    "500": "#06b6d4",
    "600": "#0891b2",
  },
  sky: {
    "50": "#f0f9ff",
    "500": "#0ea5e9",
    "600": "#0284c7",
  },
  blue: {
    "50": "#eff6ff",
    "500": "#3b82f6",
    "600": "#2563eb",
    "700": "#1d4ed8",
  },
  indigo: {
    "50": "#eef2ff",
    "500": "#6366f1",
    "600": "#4f46e5",
    "700": "#4338ca",
  },
  violet: {
    "50": "#f5f3ff",
    "500": "#8b5cf6",
    "600": "#7c3aed",
  },
  purple: {
    "50": "#faf5ff",
    "500": "#a855f7",
    "600": "#9333ea",
  },
  pink: {
    "50": "#fdf2f8",
    "500": "#ec4899",
    "600": "#db2777",
  },
  rose: {
    "50": "#fff1f2",
    "500": "#f43f5e",
    "600": "#e11d48",
  },
};

const SPACING: Record<string, string> = {
  "0": "0",
  px: "1px",
  "0.5": "2px",
  "1": "4px",
  "1.5": "6px",
  "2": "8px",
  "2.5": "10px",
  "3": "12px",
  "3.5": "14px",
  "4": "16px",
  "5": "20px",
  "6": "24px",
  "7": "28px",
  "8": "32px",
  "9": "36px",
  "10": "40px",
  "11": "44px",
  "12": "48px",
  "14": "56px",
  "16": "64px",
  "20": "80px",
  "24": "96px",
};

const FONT_SIZE: Record<string, string> = {
  xs: "12px",
  sm: "14px",
  base: "16px",
  lg: "18px",
  xl: "20px",
  "2xl": "24px",
  "3xl": "30px",
  "4xl": "36px",
  "5xl": "48px",
};

const FONT_WEIGHT: Record<string, string> = {
  thin: "100",
  extralight: "200",
  light: "300",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
};

const RADIUS: Record<string, string> = {
  none: "0",
  sm: "2px",
  DEFAULT: "4px",
  md: "6px",
  lg: "8px",
  xl: "12px",
  "2xl": "16px",
  "3xl": "24px",
  full: "9999px",
};

const MAX_WIDTH: Record<string, string> = {
  xs: "320px",
  sm: "384px",
  md: "448px",
  lg: "512px",
  xl: "576px",
  "2xl": "672px",
  "3xl": "768px",
  "4xl": "896px",
  "5xl": "1024px",
  "6xl": "1152px",
  "7xl": "1280px",
  full: "100%",
  prose: "600px",
};

const LINE_HEIGHT: Record<string, string> = {
  none: "1",
  tight: "1.25",
  snug: "1.375",
  normal: "1.5",
  relaxed: "1.625",
  loose: "2",
};

function arbitrary(value: string): string {
  return value.replace(/_/g, " ").replace(/\\/g, "");
}

function lookupColor(token: string): string | null {
  if (token === "white") return "#ffffff";
  if (token === "black") return "#000000";
  if (token === "transparent") return "transparent";
  if (token === "current") return "currentColor";
  const arb = token.match(/^\[(.+)\]$/);
  if (arb) return arbitrary(arb[1]);
  const m = token.match(/^([a-z]+)-(\d{2,3})$/);
  if (!m) return null;
  return TAILWIND_COLORS[m[1]]?.[m[2]] ?? null;
}

function space(token: string): string | null {
  const arb = token.match(/^\[(.+)\]$/);
  if (arb) return arbitrary(arb[1]);
  return SPACING[token] ?? null;
}

/**
 * Expand a single Tailwind utility into CSS declarations.
 * Layout utilities (flex, grid) are preserved so the table transpiler can read them.
 */
export function expandUtility(cls: string): Record<string, string> | null {
  const out: Record<string, string> = {};
  const set = (k: string, v: string) => {
    out[k] = v;
  };

  if (cls === "flex") set("display", "flex");
  else if (cls === "inline-flex") set("display", "inline-flex");
  else if (cls === "block") set("display", "block");
  else if (cls === "inline-block") set("display", "inline-block");
  else if (cls === "inline") set("display", "inline");
  else if (cls === "hidden") set("display", "none");
  else if (cls === "flex-row") set("flex-direction", "row");
  else if (cls === "flex-col") set("flex-direction", "column");
  else if (cls === "flex-wrap") set("flex-wrap", "wrap");
  else if (cls === "items-start") set("align-items", "flex-start");
  else if (cls === "items-center") set("align-items", "center");
  else if (cls === "items-end") set("align-items", "flex-end");
  else if (cls === "items-stretch") set("align-items", "stretch");
  else if (cls === "justify-start") set("justify-content", "flex-start");
  else if (cls === "justify-center") set("justify-content", "center");
  else if (cls === "justify-end") set("justify-content", "flex-end");
  else if (cls === "justify-between") set("justify-content", "space-between");
  else if (cls === "justify-around") set("justify-content", "space-around");
  else if (cls === "text-left") set("text-align", "left");
  else if (cls === "text-center") set("text-align", "center");
  else if (cls === "text-right") set("text-align", "right");
  else if (cls === "text-justify") set("text-align", "justify");
  else if (cls === "uppercase") set("text-transform", "uppercase");
  else if (cls === "lowercase") set("text-transform", "lowercase");
  else if (cls === "capitalize") set("text-transform", "capitalize");
  else if (cls === "underline") set("text-decoration", "underline");
  else if (cls === "line-through") set("text-decoration", "line-through");
  else if (cls === "no-underline") set("text-decoration", "none");
  else if (cls === "italic") set("font-style", "italic");
  else if (cls === "not-italic") set("font-style", "normal");
  else if (cls === "truncate") {
    set("overflow", "hidden");
    set("text-overflow", "ellipsis");
    set("white-space", "nowrap");
  } else if (cls === "w-full") set("width", "100%");
  else if (cls === "w-auto") set("width", "auto");
  else if (cls === "h-full") set("height", "100%");
  else if (cls === "h-auto") set("height", "auto");
  else if (cls === "min-w-full") set("min-width", "100%");
  else if (cls === "mx-auto") {
    set("margin-left", "auto");
    set("margin-right", "auto");
  } else if (cls === "my-auto") {
    set("margin-top", "auto");
    set("margin-bottom", "auto");
  } else if (cls === "border") {
    set("border-width", "1px");
    set("border-style", "solid");
  } else if (cls === "border-0") set("border-width", "0");
  else if (cls === "border-2") set("border-width", "2px");
  else if (cls === "rounded") set("border-radius", RADIUS.DEFAULT);
  else if (cls.startsWith("rounded-")) {
    const k = cls.slice("rounded-".length);
    const v = RADIUS[k];
    if (v) set("border-radius", v);
    else return null;
  } else if (cls.startsWith("p-")) {
    const v = space(cls.slice(2));
    if (!v) return null;
    set("padding", v);
  } else if (cls.startsWith("px-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("padding-left", v);
    set("padding-right", v);
  } else if (cls.startsWith("py-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("padding-top", v);
    set("padding-bottom", v);
  } else if (cls.startsWith("pt-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("padding-top", v);
  } else if (cls.startsWith("pr-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("padding-right", v);
  } else if (cls.startsWith("pb-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("padding-bottom", v);
  } else if (cls.startsWith("pl-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("padding-left", v);
  } else if (cls.startsWith("m-")) {
    const v = space(cls.slice(2));
    if (!v) return null;
    set("margin", v);
  } else if (cls.startsWith("mx-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("margin-left", v);
    set("margin-right", v);
  } else if (cls.startsWith("my-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("margin-top", v);
    set("margin-bottom", v);
  } else if (cls.startsWith("mt-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("margin-top", v);
  } else if (cls.startsWith("mr-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("margin-right", v);
  } else if (cls.startsWith("mb-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("margin-bottom", v);
  } else if (cls.startsWith("ml-")) {
    const v = space(cls.slice(3));
    if (!v) return null;
    set("margin-left", v);
  } else if (cls.startsWith("gap-")) {
    const v = space(cls.slice(4));
    if (!v) return null;
    set("gap", v);
  } else if (cls.startsWith("w-")) {
    const token = cls.slice(2);
    if (token === "1/2") set("width", "50%");
    else if (token === "1/3") set("width", "33.333%");
    else if (token === "2/3") set("width", "66.667%");
    else if (token === "1/4") set("width", "25%");
    else if (token === "3/4") set("width", "75%");
    else {
      const v = space(token);
      if (!v) return null;
      set("width", v);
    }
  } else if (cls.startsWith("h-")) {
    const v = space(cls.slice(2));
    if (!v) return null;
    set("height", v);
  } else if (cls.startsWith("max-w-")) {
    const token = cls.slice(6);
    const arb = token.match(/^\[(.+)\]$/);
    if (arb) set("max-width", arbitrary(arb[1]));
    else if (MAX_WIDTH[token]) set("max-width", MAX_WIDTH[token]);
    else return null;
  } else if (cls.startsWith("text-")) {
    const token = cls.slice(5);
    if (FONT_SIZE[token]) set("font-size", FONT_SIZE[token]);
    else {
      const c = lookupColor(token);
      if (c) set("color", c);
      else return null;
    }
  } else if (cls.startsWith("bg-")) {
    const c = lookupColor(cls.slice(3));
    if (!c) return null;
    set("background-color", c);
  } else if (cls.startsWith("border-")) {
    const token = cls.slice(7);
    if (token === "solid" || token === "dashed" || token === "none") {
      set("border-style", token);
    } else {
      const c = lookupColor(token);
      if (!c) return null;
      set("border-color", c);
    }
  } else if (cls.startsWith("font-")) {
    const token = cls.slice(5);
    if (FONT_WEIGHT[token]) set("font-weight", FONT_WEIGHT[token]);
    else if (token === "sans") set("font-family", "Arial, Helvetica, sans-serif");
    else if (token === "serif") set("font-family", "Georgia, 'Times New Roman', serif");
    else if (token === "mono") set("font-family", "Consolas, 'Courier New', monospace");
    else return null;
  } else if (cls.startsWith("leading-")) {
    const v = LINE_HEIGHT[cls.slice(8)];
    if (!v) return null;
    set("line-height", v);
  } else if (cls.startsWith("tracking-")) {
    const map: Record<string, string> = {
      tighter: "-0.05em",
      tight: "-0.025em",
      normal: "0",
      wide: "0.025em",
      wider: "0.05em",
      widest: "0.1em",
    };
    const v = map[cls.slice(9)];
    if (!v) return null;
    set("letter-spacing", v);
  } else if (cls.startsWith("opacity-")) {
    const n = parseInt(cls.slice(8), 10);
    if (Number.isNaN(n)) return null;
    set("opacity", String(n / 100));
  } else {
    return null;
  }

  return Object.keys(out).length ? out : null;
}

export function expandClassList(className: string): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const raw of className.split(/\s+/)) {
    const cls = raw.trim();
    if (!cls) continue;
    const decls = expandUtility(cls);
    if (decls) Object.assign(merged, decls);
  }
  return merged;
}
