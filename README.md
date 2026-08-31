# MailSpile

Client-side **HTML email dark-mode & Outlook compiler**. Paste modern HTML, CSS, or Tailwind utilities and proof the result against Gmail’s color inversion and Outlook’s Word/VML engine — in the browser, with nothing uploaded.

## Why it exists

HTML email still requires nested `<table>` layouts and `<!--[if mso]>` VML for desktop Outlook, while Gmail on Android silently remaps light backgrounds and leaves transparent PNG logos stranded on a black canvas. Existing suites either charge enterprise prices or only inline CSS.

MailSpile is a free compiler canvas:

- **Gmail dark-mode inversion engine** — approximates Android vs iOS luminance rewrites (`#ffffff` does not become the same black as `#f8f9fa`).
- **Auto-table & VML transpiler** — flex/div/Tailwind → presentation tables, bulletproof `v:roundrect` buttons, VML background fills.
- **Transparent logo halo** — `bgcolor` cell + drop-shadow so dark marks survive Gmail’s canvas snap.

## Run locally

```bash
npm install
npm run dev
```

```bash
npm test
npm run build
```

Open the printed local URL (default `http://localhost:5173`). All compilation happens on the page.

## How the engines work

- **Colors** — sRGB → linear → WCAG relative luminance. Surfaces with Y ≥ 0.985 snap to near-black on Android; off-whites keep a residual lift. Dark text is lightened. Images are not inverted.
- **Tables** — `display:flex` rows become sibling `<td>`s; stacked flex becomes rows; `max-width` + `margin: auto` becomes a centered 600px table. Scripts and `javascript:` hrefs are stripped.
- **VML** — CTA anchors with padding + background emit MSO `roundrect` siblings. `background-image` emits `v:rect` / `v:fill`.
- **Docs** — the page includes a long-form writeup of the inversion math, Outlook’s Word engine, and a web-safe vs Google Fonts matrix.

## License

MIT
