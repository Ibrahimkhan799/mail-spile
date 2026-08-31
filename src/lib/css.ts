export type StyleMap = Record<string, string>;

export function parseStyle(style: string | null | undefined): StyleMap {
  const map: StyleMap = {};
  if (!style) return map;
  for (const decl of style.split(";")) {
    const idx = decl.indexOf(":");
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const value = decl.slice(idx + 1).trim();
    if (prop && value) map[prop] = value;
  }
  return map;
}

export function serializeStyle(map: StyleMap): string {
  return Object.entries(map)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
}

export function mergeStyles(...maps: Array<StyleMap | null | undefined>): StyleMap {
  const out: StyleMap = {};
  for (const m of maps) {
    if (!m) continue;
    Object.assign(out, m);
  }
  return out;
}

export function px(value: string | undefined): number | null {
  if (!value) return null;
  const m = value.trim().match(/^(-?[\d.]+)px$/i);
  if (m) return parseFloat(m[1]);
  if (value.trim() === "0") return 0;
  return null;
}

export function splitShorthand(value: string): [string, string, string, string] {
  const p = value.trim().split(/\s+/);
  if (p.length === 1) return [p[0], p[0], p[0], p[0]];
  if (p.length === 2) return [p[0], p[1], p[0], p[1]];
  if (p.length === 3) return [p[0], p[1], p[2], p[1]];
  return [p[0], p[1], p[2], p[3]];
}

export interface CssRule {
  selector: string;
  decls: StyleMap;
  media?: string;
}

export function parseStyleSheet(css: string): { rules: CssRule[]; mediaBlocks: string[] } {
  const rules: CssRule[] = [];
  const mediaBlocks: string[] = [];
  let rest = css.replace(/\/\*[\s\S]*?\*\//g, "");

  const mediaRe = /@media[^{]+\{[\s\S]*?\}/gi;
  rest = rest.replace(mediaRe, (block) => {
    mediaBlocks.push(block.trim());
    const header = block.match(/@media[^{]+/i)?.[0] ?? "";
    const body = block.slice(block.indexOf("{") + 1, block.lastIndexOf("}"));
    for (const rule of parseSimpleRules(body)) {
      rules.push({ ...rule, media: header.trim() });
    }
    return "";
  });

  for (const rule of parseSimpleRules(rest)) rules.push(rule);
  return { rules, mediaBlocks };
}

function parseSimpleRules(css: string): CssRule[] {
  const rules: CssRule[] = [];
  const re = /([^{}]+)\{([^{}]+)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    const selector = m[1].trim();
    if (!selector || selector.startsWith("@")) continue;
    rules.push({ selector, decls: parseStyle(m[2].replace(/\n/g, " ")) });
  }
  return rules;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function escapeAttr(text: string): string {
  return escapeHtml(text).replace(/'/g, "&#39;");
}
