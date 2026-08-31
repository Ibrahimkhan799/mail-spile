import { useMemo, useState, type KeyboardEvent } from "react";
import { AdSlot } from "./components/AdSlot";
import { Docs } from "./components/Docs";
import { invertColor } from "./lib/gmailInvert";
import { logoSnippet } from "./lib/logoFix";
import { SAMPLE_LOGO, TEMPLATES } from "./lib/templates";
import { compile, DEFAULT_OPTIONS, type CompileOptions } from "./lib/transpile";

type PreviewTab = "light" | "android" | "ios" | "html";

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#2b271f" />
      <path d="M8 11.5h16l-8 6.2L8 11.5z" fill="#e85d3a" />
      <path
        d="M8 11.5V21a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 24 21V11.5"
        fill="none"
        stroke="#f0e6d6"
        strokeWidth="1.6"
      />
      <circle cx="24.5" cy="8.5" r="3.2" fill="#c4a35a" />
    </svg>
  );
}

export default function App() {
  const [templateKey, setTemplateKey] = useState<string>("welcome");
  const [source, setSource] = useState(TEMPLATES.welcome.html);
  const [opts, setOpts] = useState<CompileOptions>(DEFAULT_OPTIONS);
  const [tab, setTab] = useState<PreviewTab>("android");
  const [copied, setCopied] = useState<"html" | "logo" | null>(null);
  const [probe, setProbe] = useState("#f8f9fa");
  const [logoUrl, setLogoUrl] = useState(SAMPLE_LOGO);
  const [halo, setHalo] = useState("#ffffff");
  const [haloPad, setHaloPad] = useState(10);

  const result = useMemo(
    () => compile(source, { ...opts, logoHaloColor: halo, logoHaloPadding: haloPad }),
    [source, opts, halo, haloPad],
  );

  const lineCount = Math.max(source.split("\n").length, 20);
  const probeAndroid = invertColor(probe, "gmail-android");
  const probeIos = invertColor(probe, "gmail-ios");
  const snippet = logoSnippet(logoUrl || SAMPLE_LOGO, "Logo", 140, {
    haloColor: halo,
    padding: haloPad,
  });

  const previewHtml =
    tab === "light"
      ? result.lightPreview
      : tab === "android"
        ? result.gmailAndroidPreview
        : tab === "ios"
          ? result.gmailIosPreview
          : result.html;

  function onTemplate(key: string) {
    setTemplateKey(key);
    const t = TEMPLATES[key];
    if (t) setSource(t.html);
  }

  function toggle<K extends keyof CompileOptions>(key: K) {
    setOpts((o) => ({ ...o, [key]: !o[key] }));
  }

  async function copy(text: string, which: "html" | "logo") {
    await navigator.clipboard.writeText(text);
    setCopied(which);
    window.setTimeout(() => setCopied(null), 1600);
  }

  function onEditorKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = `${source.slice(0, start)}  ${source.slice(end)}`;
    setSource(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + 2;
    });
  }

  function download() {
    const blob = new Blob([result.html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mailspile-compiled.html";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <Mark />
          <div>
            <h1>
              Mail<span>Spile</span>
            </h1>
            <p>HTML email dark-mode &amp; Outlook compiler — runs entirely in the browser.</p>
          </div>
        </div>
        <div className="header-meta">
          <span className="chip">No upload</span>
          <span className="chip">MSO VML</span>
          <span className="chip">Gmail invert</span>
          <a className="chip" href="#docs">
            Docs
          </a>
        </div>
      </header>

      <AdSlot label="Leaderboard" />

      <section className="canvas" aria-label="Compiler canvas">
        <div className="pane">
          <div className="pane-bar">
            <div className="pane-title">Source</div>
            <div className="toolbar">
              <select
                className="tool"
                value={templateKey}
                onChange={(e) => onTemplate(e.target.value)}
                aria-label="Load a sample template"
              >
                {Object.entries(TEMPLATES).map(([key, t]) => (
                  <option key={key} value={key}>
                    {t.label}
                  </option>
                ))}
              </select>
              <button
                className="tool ghost"
                type="button"
                onClick={() => setSource("")}
              >
                Clear
              </button>
            </div>
          </div>
          <div className="toggles">
            {(
              [
                ["tables", "Tables"],
                ["vml", "VML"],
                ["logoFix", "Logo halo"],
                ["tailwind", "Tailwind"],
                ["inlineCss", "Inline CSS"],
                ["darkModeMedia", "Dark @media"],
              ] as const
            ).map(([key, label]) => (
              <label className="toggle" key={key}>
                <input
                  type="checkbox"
                  checked={Boolean(opts[key])}
                  onChange={() => toggle(key)}
                />
                {label}
              </label>
            ))}
          </div>
          <div className="editor-wrap">
            <div className="gutter" aria-hidden="true">
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              className="editor"
              spellCheck={false}
              value={source}
              onChange={(e) => setSource(e.target.value)}
              onKeyDown={onEditorKey}
              aria-label="Email HTML source"
            />
          </div>
        </div>

        <div className="pane">
          <div className="pane-bar">
            <div className="pane-title">Proof</div>
            <div className="toolbar">
              <div className="preview-tabs" role="tablist">
                {(
                  [
                    ["light", "Light"],
                    ["android", "Gmail Android"],
                    ["ios", "Gmail iOS"],
                    ["html", "Compiled"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    className={tab === id ? "active" : ""}
                    aria-selected={tab === id}
                    onClick={() => setTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button className="tool primary" type="button" onClick={() => copy(result.html, "html")}>
                {copied === "html" ? "Copied" : "Copy HTML"}
              </button>
              <button className="tool" type="button" onClick={download}>
                Download
              </button>
            </div>
          </div>
          <div
            className={`preview-frame ${
              tab === "android" ? "dark-android" : tab === "ios" ? "dark-ios" : ""
            }`}
          >
            {tab === "html" ? (
              <pre>{result.html}</pre>
            ) : (
              <iframe
                title="Email preview"
                sandbox="allow-same-origin"
                srcDoc={previewHtml}
              />
            )}
          </div>
          <div className="stats-row">
            <span>
              Tables <b>{result.stats.tables}</b>
            </span>
            <span>
              VML buttons <b>{result.stats.vmlButtons}</b>
            </span>
            <span>
              VML fills <b>{result.stats.vmlBackgrounds}</b>
            </span>
            <span>
              Logo halos <b>{result.stats.logoFixes}</b>
            </span>
            <span>
              Colors tracked <b>{result.stats.colors}</b>
            </span>
          </div>
          {result.diagnostics.length > 0 && (
            <ul className="diag-list">
              {result.diagnostics.map((d) => (
                <li key={d.code + d.message} className={d.level}>
                  {d.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="labs">
        <div className="lab">
          <h2>Gmail color-inversion lab</h2>
          <p className="lead">
            Type a hex. Android snaps pure white harder than off-white — that gap is why brand
            palettes collapse.
          </p>
          <div className="field-row">
            <input
              type="text"
              value={probe}
              onChange={(e) => setProbe(e.target.value)}
              aria-label="Probe color"
            />
          </div>
          {probeAndroid && probeIos && (
            <div className="swatch">
              <div className="swatch-pair">
                <div style={{ background: probeAndroid.original }} title="Original" />
                <div style={{ background: probeAndroid.inverted }} title="Gmail Android" />
              </div>
              <div className="swatch-meta">
                <strong>
                  {probeAndroid.original} → {probeAndroid.inverted} ({probeAndroid.reason})
                </strong>
                Y {probeAndroid.luminance.toFixed(3)} → {probeAndroid.invertedLuminance.toFixed(3)}
                {" · "}
                iOS {probeIos.inverted}
              </div>
            </div>
          )}
          <div className="swatch-grid" style={{ marginTop: 14 }}>
            {result.colors.slice(0, 8).map((c) => (
              <div className="swatch" key={c.original}>
                <div className="swatch-pair">
                  <div style={{ background: c.original }} />
                  <div style={{ background: c.android.inverted }} />
                </div>
                <div className="swatch-meta">
                  <strong>
                    {c.original} → {c.android.inverted}
                  </strong>
                  {c.android.reason}
                  {c.warning ? <div className="warn">{c.warning}</div> : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lab">
          <h2>Transparent logo fix</h2>
          <p className="lead">
            Dark marks on transparent PNGs vanish when Gmail paints a black canvas. The halo is a
            bgcolor cell plus a WebKit drop-shadow.
          </p>
          <div className="field-row">
            <input
              type="url"
              value={logoUrl.startsWith("data:") ? "" : logoUrl}
              placeholder="https://…/logo.png (or use the sample mark)"
              onChange={(e) => setLogoUrl(e.target.value || SAMPLE_LOGO)}
              aria-label="Logo URL"
            />
            <input
              type="text"
              value={halo}
              onChange={(e) => setHalo(e.target.value)}
              aria-label="Halo color"
              style={{ maxWidth: 110 }}
            />
            <input
              type="number"
              min={0}
              max={32}
              value={haloPad}
              onChange={(e) => setHaloPad(Number(e.target.value) || 0)}
              aria-label="Halo padding"
              style={{ maxWidth: 72 }}
            />
            <button className="tool primary" type="button" onClick={() => copy(snippet, "logo")}>
              {copied === "logo" ? "Copied" : "Copy snippet"}
            </button>
          </div>
          <div className="logo-preview">
            <div className="logo-card light">
              <img src={logoUrl || SAMPLE_LOGO} alt="Logo on white" width={140} />
            </div>
            <div className="logo-card dark">
              <div
                style={{
                  background: halo,
                  padding: haloPad,
                  display: "inline-block",
                }}
              >
                <img
                  src={logoUrl || SAMPLE_LOGO}
                  alt="Logo with halo on Gmail black"
                  width={140}
                  style={{
                    display: "block",
                    filter: "drop-shadow(0 0 2px rgba(255,255,255,.9))",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Docs />
      <div className="docs">
        <div className="docs-inner">
          <AdSlot paper label="In-article" />
        </div>
      </div>

      <footer className="site-footer">
        <span>MailSpile compiles locally. Litmus-style proofs, without the invoice.</span>
        <span>Client-side · tables · VML · Gmail invert</span>
      </footer>
    </>
  );
}
