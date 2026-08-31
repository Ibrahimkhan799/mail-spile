import { parseColor, formatHex, rewriteColorsInCss } from "./colors";
import {
  escapeAttr,
  escapeHtml,
  mergeStyles,
  parseStyle,
  parseStyleSheet,
  px,
  serializeStyle,
  type StyleMap,
} from "./css";
import {
  applyGmailInvertToDocument,
  mutationFor,
  type ColorMutation,
} from "./gmailInvert";
import { wrapImage } from "./logoFix";
import { expandClassList } from "./tailwind";

export interface CompileOptions {
  tables: boolean;
  vml: boolean;
  logoFix: boolean;
  inlineCss: boolean;
  tailwind: boolean;
  darkModeMedia: boolean;
  wrapDocument: boolean;
  logoHaloColor: string;
  logoHaloPadding: number;
}

export const DEFAULT_OPTIONS: CompileOptions = {
  tables: true,
  vml: true,
  logoFix: true,
  inlineCss: true,
  tailwind: true,
  darkModeMedia: true,
  wrapDocument: true,
  logoHaloColor: "#ffffff",
  logoHaloPadding: 10,
};

export interface Diagnostic {
  level: "info" | "warn" | "error";
  code: string;
  message: string;
}

export interface CompileStats {
  tables: number;
  vmlButtons: number;
  vmlBackgrounds: number;
  images: number;
  logoFixes: number;
  colors: number;
}

export interface CompileResult {
  html: string;
  fragment: string;
  lightPreview: string;
  gmailAndroidPreview: string;
  gmailIosPreview: string;
  colors: ColorMutation[];
  diagnostics: Diagnostic[];
  stats: CompileStats;
}

const BLOCK_TAGS = new Set([
  "div",
  "section",
  "article",
  "header",
  "footer",
  "main",
  "nav",
  "aside",
]);

const VOID_TAGS = new Set(["br", "hr", "img", "input", "meta", "link"]);

interface Ctx {
  options: CompileOptions;
  diagnostics: Diagnostic[];
  stats: CompileStats;
}

function note(ctx: Ctx, level: Diagnostic["level"], code: string, message: string) {
  if (!ctx.diagnostics.some((d) => d.code === code && d.message === message)) {
    ctx.diagnostics.push({ level, code, message });
  }
}

export function compile(
  source: string,
  options: Partial<CompileOptions> = {},
): CompileResult {
  const opts: CompileOptions = { ...DEFAULT_OPTIONS, ...options };
  const ctx: Ctx = {
    options: opts,
    diagnostics: [],
    stats: {
      tables: 0,
      vmlButtons: 0,
      vmlBackgrounds: 0,
      images: 0,
      logoFixes: 0,
      colors: 0,
    },
  };

  const parser = new DOMParser();
  const doc = parser.parseFromString(source, "text/html");

  stripUnsafe(doc);
  if (opts.tailwind) applyTailwind(doc);
  const mediaBlocks = opts.inlineCss ? inlineStyles(doc) : collectMedia(doc);
  detectGoogleFonts(doc, ctx);

  const body = doc.body;
  const fragment = opts.tables
    ? Array.from(body.childNodes)
        .map((n) => renderNode(n, ctx))
        .join("")
    : serializeKeep(body, ctx);

  const html = opts.wrapDocument
    ? wrapEmailDocument(fragment, mediaBlocks, opts, body)
    : fragment;

  const colors = collectMutations(html);
  ctx.stats.colors = colors.length;

  if (colors.some((c) => c.android.reason === "pure-white-snap")) {
    note(
      ctx,
      "warn",
      "white-invert",
      "Pure white (#ffffff) snaps to near-black on Gmail Android. Off-white cards nearby will not match.",
    );
  }

  const lightPreview = previewDocument(html);
  return {
    html,
    fragment,
    lightPreview,
    gmailAndroidPreview: applyGmailInvertToDocument(lightPreview, "gmail-android"),
    gmailIosPreview: applyGmailInvertToDocument(lightPreview, "gmail-ios"),
    colors,
    diagnostics: ctx.diagnostics,
    stats: ctx.stats,
  };
}

function stripUnsafe(doc: Document) {
  for (const el of Array.from(
    doc.querySelectorAll("script, iframe, object, embed, form, input, button, textarea, select"),
  )) {
    el.remove();
  }
  for (const el of Array.from(doc.querySelectorAll("*"))) {
    for (const attr of Array.from(el.attributes)) {
      if (/^on/i.test(attr.name) || attr.name === "srcdoc") el.removeAttribute(attr.name);
      if (attr.name === "href" && /^\s*javascript:/i.test(attr.value)) {
        el.setAttribute("href", "#");
      }
    }
  }
}

function applyTailwind(doc: Document) {
  for (const el of Array.from(doc.querySelectorAll("[class]"))) {
    const cls = el.getAttribute("class") || "";
    const expanded = expandClassList(cls);
    if (Object.keys(expanded).length === 0) continue;
    const existing = parseStyle(el.getAttribute("style"));
    el.setAttribute("style", serializeStyle(mergeStyles(expanded, existing)));
  }
}

function collectMedia(doc: Document): string[] {
  return Array.from(doc.querySelectorAll("style")).map((s) => s.textContent || "");
}

function inlineStyles(doc: Document): string[] {
  const media: string[] = [];
  for (const styleEl of Array.from(doc.querySelectorAll("style"))) {
    const css = styleEl.textContent || "";
    const { rules, mediaBlocks } = parseStyleSheet(css);
    media.push(...mediaBlocks);
    for (const rule of rules) {
      if (rule.media) continue;
      let nodes: Element[] = [];
      try {
        nodes = Array.from(doc.querySelectorAll(rule.selector));
      } catch {
        continue;
      }
      for (const el of nodes) {
        const existing = parseStyle(el.getAttribute("style"));
        el.setAttribute("style", serializeStyle(mergeStyles(rule.decls, existing)));
      }
    }
    styleEl.remove();
  }
  return media;
}

function detectGoogleFonts(doc: Document, ctx: Ctx) {
  const links = Array.from(doc.querySelectorAll('link[href*="fonts.google"]'));
  const imports = Array.from(doc.querySelectorAll("style")).some((s) =>
    /fonts\.googleapis/i.test(s.textContent || ""),
  );
  if (links.length || imports) {
    note(
      ctx,
      "warn",
      "google-fonts",
      "Google Fonts are stripped by Outlook desktop and many Gmail web views. A web-safe fallback stack was preserved where possible.",
    );
  }
}

function stylesOf(el: Element): StyleMap {
  return parseStyle(el.getAttribute("style"));
}

function displayOf(styles: StyleMap): string {
  return (styles.display || "").toLowerCase();
}

function isFlex(styles: StyleMap): boolean {
  const d = displayOf(styles);
  return d === "flex" || d === "inline-flex";
}

function isColumn(styles: StyleMap): boolean {
  return (styles["flex-direction"] || "row").toLowerCase().startsWith("column");
}

function isButton(el: Element, styles: StyleMap): boolean {
  if (el.tagName.toLowerCase() !== "a") return false;
  const cls = (el.getAttribute("class") || "").toLowerCase();
  if (/\bbtn\b|\bbutton\b/.test(cls)) return true;
  const bg = styles["background-color"] || styles.background;
  const pad = styles.padding || styles["padding-top"];
  const display = displayOf(styles);
  return Boolean(bg && pad && (display === "inline-block" || display === "block" || cls.includes("cta")));
}

function renderNode(node: Node, ctx: Ctx): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return escapeHtml(node.textContent || "");
  }
  if (node.nodeType === Node.COMMENT_NODE) {
    return `<!--${node.textContent || ""}-->`;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (tag === "style" || tag === "script" || tag === "link") return "";

  const styles = stylesOf(el);

  if (tag === "img") return renderImg(el, styles, ctx);
  if (tag === "br") return "<br />";
  if (tag === "hr") return renderHr(styles);
  if (tag === "a" && ctx.options.vml && isButton(el, styles)) {
    return renderVmlButton(el, styles, ctx);
  }
  if (tag === "table" || tag === "tr" || tag === "td" || tag === "th" || tag === "tbody" || tag === "thead") {
    return renderKeep(el, styles, ctx);
  }
  if (ctx.options.tables && (BLOCK_TAGS.has(tag) || isFlex(styles))) {
    return renderAsTable(el, styles, ctx);
  }
  return renderKeep(el, styles, ctx);
}

function innerHtml(el: Element, ctx: Ctx): string {
  return Array.from(el.childNodes)
    .map((n) => renderNode(n, ctx))
    .join("");
}

function renderKeep(el: Element, styles: StyleMap, ctx: Ctx): string {
  const tag = el.tagName.toLowerCase();
  const attrs = keepAttrs(el, styles);
  if (VOID_TAGS.has(tag)) return `<${tag}${attrs} />`;
  return `<${tag}${attrs}>${innerHtml(el, ctx)}</${tag}>`;
}

function serializeKeep(body: HTMLElement, ctx: Ctx): string {
  return Array.from(body.childNodes)
    .map((n) => renderNode(n, ctx))
    .join("");
}

function keepAttrs(el: Element, styles: StyleMap): string {
  const skip = new Set(["style"]);
  let out = "";
  for (const attr of Array.from(el.attributes)) {
    if (skip.has(attr.name.toLowerCase())) continue;
    if (attr.name.toLowerCase() === "class") continue;
    out += ` ${attr.name}="${escapeAttr(attr.value)}"`;
  }
  const style = serializeStyle(styles);
  if (style) out += ` style="${escapeAttr(style)}"`;
  return out;
}

function tableAttrs(): string {
  return ` role="presentation" cellpadding="0" cellspacing="0" border="0"`;
}

function tdStyle(styles: StyleMap): StyleMap {
  const td: StyleMap = {};
  const take = [
    "padding",
    "padding-top",
    "padding-right",
    "padding-bottom",
    "padding-left",
    "background",
    "background-color",
    "background-image",
    "background-size",
    "background-repeat",
    "background-position",
    "text-align",
    "vertical-align",
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "line-height",
    "letter-spacing",
    "color",
    "border",
    "border-radius",
    "border-color",
    "border-width",
    "border-style",
    "width",
    "height",
  ];
  for (const k of take) {
    if (styles[k]) td[k] = styles[k];
  }
  return td;
}

function renderAsTable(el: Element, styles: StyleMap, ctx: Ctx): string {
  ctx.stats.tables += 1;
  if (styles["border-radius"] && ctx.options.vml) {
    note(
      ctx,
      "info",
      "radius",
      "border-radius is ignored by Outlook's Word engine. VML roundrects are emitted for buttons; container radii remain progressive-enhancement only.",
    );
  }

  if (isFlex(styles)) {
    return renderFlexTable(el, styles, ctx);
  }

  const maxW = styles["max-width"];
  const margin = styles.margin || "";
  const mxAuto =
    (styles["margin-left"] === "auto" && styles["margin-right"] === "auto") ||
    /auto/i.test(margin);
  const width = styles.width;
  const tdStyles = tdStyle(styles);
  const bgcolor = extractBgColor(styles);
  const bgImage = extractBgImage(styles);
  const align =
    mxAuto || styles["text-align"] === "center" || styles["margin-left"] === "auto"
      ? "center"
      : styles["text-align"] === "right"
        ? "right"
        : "left";

  const inner = innerHtml(el, ctx);
  let cell = `<td${bgcolor ? ` bgcolor="${escapeAttr(bgcolor)}"` : ""} valign="top"${
    tdStyles["text-align"] ? ` align="${escapeAttr(String(tdStyles["text-align"]))}"` : ""
  } style="${escapeAttr(serializeStyle(tdStyles))}">${inner}</td>`;

  if (bgImage && ctx.options.vml) {
    cell = wrapVmlBackground(cell, bgImage, bgcolor || "#000000", styles, ctx);
  }

  const tableWidth = width && width.endsWith("px") ? width.replace("px", "") : "100%";
  const innerTable = `<table${tableAttrs()} width="${escapeAttr(tableWidth)}" style="${escapeAttr(
    serializeStyle({
      width: width || "100%",
      "border-collapse": "collapse",
      "mso-table-lspace": "0pt",
      "mso-table-rspace": "0pt",
    }),
  )}"><tr>${cell}</tr></table>`;

  if (maxW && mxAuto) {
    const w = maxW.endsWith("px") ? maxW.replace("px", "") : "600";
    ctx.stats.tables += 1;
    return `<table${tableAttrs()} width="100%" style="width:100%;border-collapse:collapse;"><tr><td align="${align}">
<table${tableAttrs()} width="${escapeAttr(w)}" style="width:${escapeAttr(maxW)};max-width:${escapeAttr(
      maxW,
    )};border-collapse:collapse;"><tr>${cell}</tr></table>
</td></tr></table>`;
  }

  if (mxAuto && !maxW) {
    return `<table${tableAttrs()} width="100%"><tr><td align="center">${innerTable}</td></tr></table>`;
  }

  return innerTable;
}

function renderFlexTable(el: Element, styles: StyleMap, ctx: Ctx): string {
  const kids = Array.from(el.children);
  const gap = px(styles.gap) ?? 0;
  const column = isColumn(styles);
  note(
    ctx,
    "info",
    "flex-table",
    `Flex layout converted to a ${column ? "stacked" : `${Math.max(kids.length, 1)}-column`} table for Outlook.`,
  );

  if (column || kids.length <= 1) {
    const rows = kids.map((kid, i) => {
      const spacer =
        gap && i < kids.length - 1
          ? `<tr><td height="${gap}" style="font-size:0;line-height:0;height:${gap}px;">&nbsp;</td></tr>`
          : "";
      return `<tr><td valign="top">${renderNode(kid, ctx)}</td></tr>${spacer}`;
    });
    const tdStyles = tdStyle(styles);
    const bgcolor = extractBgColor(styles);
    return `<table${tableAttrs()} width="100%" style="${escapeAttr(
      serializeStyle({ width: "100%", "border-collapse": "collapse" }),
    )}"><tr><td${bgcolor ? ` bgcolor="${escapeAttr(bgcolor)}"` : ""} style="${escapeAttr(
      serializeStyle(tdStyles),
    )}"><table${tableAttrs()} width="100%">${rows.join("")}</table></td></tr></table>`;
  }

  const colW = `${(100 / kids.length).toFixed(2)}%`;
  const cells: string[] = [];
  kids.forEach((kid, i) => {
    if (gap && i > 0) {
      cells.push(
        `<td width="${gap}" style="width:${gap}px;font-size:0;line-height:0;">&nbsp;</td>`,
      );
    }
    cells.push(
      `<td valign="top" width="${colW}" style="width:${colW};vertical-align:${
        styles["align-items"] === "center" ? "middle" : "top"
      };">${renderNode(kid, ctx)}</td>`,
    );
  });
  const tdStyles = tdStyle(styles);
  const bgcolor = extractBgColor(styles);
  return `<table${tableAttrs()} width="100%" style="${escapeAttr(
    serializeStyle({ width: "100%", "border-collapse": "collapse" }),
  )}"><tr><td${bgcolor ? ` bgcolor="${escapeAttr(bgcolor)}"` : ""} style="${escapeAttr(
    serializeStyle(tdStyles),
  )}"><table${tableAttrs()} width="100%"><tr>${cells.join("")}</tr></table></td></tr></table>`;
}

function extractBgColor(styles: StyleMap): string | null {
  const raw = styles["background-color"] || "";
  if (raw) {
    const c = parseColor(raw);
    if (c && c.a > 0) return formatHex(c);
  }
  const bg = styles.background || "";
  const hex = bg.match(/#(?:[0-9a-fA-F]{3,8})\b/);
  if (hex) {
    const c = parseColor(hex[0]);
    if (c) return formatHex(c);
  }
  return null;
}

function extractBgImage(styles: StyleMap): string | null {
  const raw = styles["background-image"] || styles.background || "";
  const m = raw.match(/url\((['"]?)(.+?)\1\)/i);
  return m ? m[2] : null;
}

function wrapVmlBackground(
  cellHtml: string,
  src: string,
  fallback: string,
  styles: StyleMap,
  ctx: Ctx,
): string {
  ctx.stats.vmlBackgrounds += 1;
  const w = px(styles.width) ?? 600;
  const h = px(styles.height) ?? 200;
  return `<!--[if gte mso 9]>
<v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:${w}px;height:${h}px;">
<v:fill type="frame" src="${escapeAttr(src)}" color="${escapeAttr(fallback)}" />
<v:textbox inset="0,0,0,0">
<![endif]-->
${cellHtml}
<!--[if gte mso 9]>
</v:textbox>
</v:rect>
<![endif]-->`;
}

function renderVmlButton(el: Element, styles: StyleMap, ctx: Ctx): string {
  ctx.stats.vmlButtons += 1;
  const href = el.getAttribute("href") || "#";
  const label = (el.textContent || "Button").replace(/\s+/g, " ").trim();
  const bg = extractBgColor(styles) || "#4f46e5";
  const color = styles.color ? formatHex(parseColor(styles.color) || { r: 255, g: 255, b: 255, a: 1 }) : "#ffffff";
  const fontSize = px(styles["font-size"]) ?? 16;
  const padY = px(styles["padding-top"]) ?? px(styles.padding) ?? 12;
  const padX = px(styles["padding-left"]) ?? px(styles.padding) ?? 24;
  const height = Math.round((px(styles.height) ?? padY * 2 + fontSize + 4) );
  const width =
    px(styles.width) ??
    Math.round(Math.min(480, Math.max(120, label.length * fontSize * 0.62 + padX * 2)));
  const radius = px(styles["border-radius"]) ?? 6;
  const arc = Math.round((radius / Math.max(height, 1)) * 100);
  const fontFamily = styles["font-family"] || "Arial, Helvetica, sans-serif";
  const fontWeight = styles["font-weight"] || "bold";

  const anchorStyle = serializeStyle({
    ...styles,
    display: "inline-block",
    "text-decoration": styles["text-decoration"] || "none",
    "background-color": bg,
    color,
    "font-family": fontFamily,
    "font-size": `${fontSize}px`,
    "font-weight": fontWeight,
    "line-height": `${height}px`,
    padding: `0 ${padX}px`,
    "border-radius": `${radius}px`,
    "mso-hide": "all",
  });

  return `<div>
<!--[if mso]>
<v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${escapeAttr(
    href,
  )}" style="height:${height}px;v-text-anchor:middle;width:${width}px;" arcsize="${arc}%" stroke="f" fillcolor="${escapeAttr(
    bg,
  )}">
<w:anchorlock/>
<center style="color:${escapeAttr(color)};font-family:${escapeAttr(
    fontFamily,
  )};font-size:${fontSize}px;font-weight:${escapeAttr(fontWeight)};">${escapeHtml(label)}</center>
</v:roundrect>
<![endif]-->
<!--[if !mso]><!-->
<a href="${escapeAttr(href)}" style="${escapeAttr(anchorStyle)}">${escapeHtml(label)}</a>
<!--<![endif]-->
</div>`;
}

function renderImg(el: Element, styles: StyleMap, ctx: Ctx): string {
  ctx.stats.images += 1;
  const src = el.getAttribute("src") || "";
  const alt = el.getAttribute("alt") || "";
  const width = el.getAttribute("width") || (px(styles.width)?.toString() ?? "");
  const height = el.getAttribute("height") || (px(styles.height)?.toString() ?? "");
  const imgStyles = mergeStyles(
    {
      display: "block",
      border: "0",
      outline: "none",
      "text-decoration": "none",
      height: "auto",
    },
    styles,
  );
  let img = `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}"${
    width ? ` width="${escapeAttr(width)}"` : ""
  }${height ? ` height="${escapeAttr(height)}"` : ""} style="${escapeAttr(
    serializeStyle(imgStyles),
  )}" />`;

  const looksPng = /\.png(\?|$)/i.test(src) || src.startsWith("data:image/png") || src.startsWith("data:image/svg");
  if (ctx.options.logoFix && looksPng) {
    ctx.stats.logoFixes += 1;
    note(
      ctx,
      "warn",
      "transparent-logo",
      "Transparent PNG/SVG detected. A halo cell and drop-shadow filter were injected so the mark stays readable when Gmail forces a black canvas.",
    );
    img = wrapImage(img, {
      haloColor: ctx.options.logoHaloColor,
      padding: ctx.options.logoHaloPadding,
    });
  }
  return img;
}

function renderHr(styles: StyleMap): string {
  const color = extractBgColor(styles) || styles["border-color"] || "#e5e7eb";
  return `<table${tableAttrs()} width="100%"><tr><td height="1" style="font-size:0;line-height:0;border-top:1px solid ${escapeAttr(
    color,
  )};height:1px;background-color:${escapeAttr(color)};">&nbsp;</td></tr></table>`;
}

function wrapEmailDocument(
  fragment: string,
  mediaBlocks: string[],
  opts: CompileOptions,
  body: HTMLElement,
): string {
  const bodyStyles = parseStyle(body.getAttribute("style"));
  const bodyBg = extractBgColor(bodyStyles) || "#f4f4f5";
  const darkCss = opts.darkModeMedia
    ? `@media (prefers-color-scheme: dark) {
  body, .ms-body { background-color: #111111 !important; }
  .ms-card { background-color: #1a1a1a !important; }
}`
    : "";
  const extraCss = [...mediaBlocks, darkCss].filter(Boolean).join("\n");

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta http-equiv="X-UA-Compatible" content="IE=edge" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="light dark" />
<meta name="supported-color-schemes" content="light dark" />
<title>Email</title>
<!--[if mso]>
<noscript>
<xml>
<o:OfficeDocumentSettings>
<o:AllowPNG/>
<o:PixelsPerInch>96</o:PixelsPerInch>
</o:OfficeDocumentSettings>
</xml>
</noscript>
<![endif]-->
<style>
html, body { margin: 0 !important; padding: 0 !important; height: 100% !important; width: 100% !important; }
* { -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; }
table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
a { text-decoration: none; }
${extraCss}
</style>
</head>
<body class="ms-body" bgcolor="${escapeAttr(bodyBg)}" style="margin:0;padding:0;word-spacing:normal;background-color:${escapeAttr(
    bodyBg,
  )};">
<div style="display:none;font-size:1px;color:${escapeAttr(bodyBg)};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
</div>
${fragment}
</body>
</html>`;
}

function previewDocument(html: string): string {
  if (/^\s*<!DOCTYPE/i.test(html) || /<html[\s>]/i.test(html)) return html;
  return `<!DOCTYPE html><html><head><meta charset="utf-8" /></head><body style="margin:0;">${html}</body></html>`;
}

function collectMutations(html: string): ColorMutation[] {
  const seen = new Set<string>();
  const out: ColorMutation[] = [];
  rewriteColorsInCss(html, (hex) => {
    const key = hex.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      const m = mutationFor(hex);
      if (m) out.push(m);
    }
    return hex;
  });
  return out.sort((a, b) => b.android.luminance - a.android.luminance);
}
