import { escapeAttr } from "./css";

export interface LogoFixOptions {
  haloColor: string;
  padding: number;
  shadowColor?: string;
  shadowBlur?: number;
}

export const DEFAULT_LOGO_FIX: LogoFixOptions = {
  haloColor: "#ffffff",
  padding: 10,
  shadowColor: "rgba(255,255,255,.9)",
  shadowBlur: 2,
};

/**
 * Wrap a compiled <img> so a dark transparent PNG remains readable when Gmail
 * inverts the surrounding canvas to black. Email-safe pieces:
 *  1. A table cell with an explicit bgcolor (Outlook + Gmail respect bgcolor)
 *  2. A CSS drop-shadow filter for WebKit clients (Apple Mail, iOS)
 *  3. MSO conditionals so Word does not choke on the filter
 */
export function wrapImage(imgHtml: string, options: Partial<LogoFixOptions> = {}): string {
  const opts = { ...DEFAULT_LOGO_FIX, ...options };
  const filter = `drop-shadow(0 0 ${opts.shadowBlur}px ${opts.shadowColor}) drop-shadow(0 0 1px ${opts.shadowColor})`;
  const withFilter = imgHtml.replace(/style="([^"]*)"/, (_m, style: string) => {
    const cleaned = style.replace(/filter:[^;]*;?/gi, "").replace(/;+$/, "");
    return `style="${cleaned};filter:${filter};"`;
  });

  const pad = opts.padding;
  const color = opts.haloColor;

  return `<!--[if mso]>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" bgcolor="${escapeAttr(
    color,
  )}"><tr><td bgcolor="${escapeAttr(color)}" style="padding:${pad}px;background-color:${escapeAttr(
    color,
  )};">
<![endif]-->
<table role="presentation" cellpadding="0" cellspacing="0" border="0" bgcolor="${escapeAttr(
    color,
  )}" class="ms-logo-halo" style="background-color:${escapeAttr(
    color,
  )};border-collapse:collapse;"><tr><td bgcolor="${escapeAttr(
    color,
  )}" style="padding:${pad}px;background-color:${escapeAttr(color)};">
${withFilter}
</td></tr></table>
<!--[if mso]>
</td></tr></table>
<![endif]-->`;
}

export function logoSnippet(src: string, alt: string, width: number, options: Partial<LogoFixOptions> = {}): string {
  const opts = { ...DEFAULT_LOGO_FIX, ...options };
  const img = `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" width="${width}" style="display:block;border:0;outline:none;text-decoration:none;height:auto;" />`;
  return wrapImage(img, opts);
}
