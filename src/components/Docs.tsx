export function Docs() {
  return (
    <article className="docs" id="docs">
      <div className="docs-inner">
        <div className="kicker">Technical notes</div>
        <h2>How MailSpile proofs HTML email when the clients will not cooperate</h2>
        <p>
          Coding HTML email still means writing for three rendering philosophies at once: a WebKit
          browser (Apple Mail), a locked-down WebView that rewrites colors (Gmail on Android and
          iOS), and a Microsoft Word engine that has not learned CSS2 layout (Outlook for Windows,
          2016 through Microsoft 365). MailSpile keeps the authoring surface in 2026 — divs, flex,
          Tailwind utilities — and compiles a 1997-shaped payload the moment you need to send.
          Everything below runs in your browser. No HTML is uploaded.
        </p>

        <h3 id="gmail-math">1. The math behind Gmail&apos;s dark mode inversion</h3>
        <p>
          Gmail does not honor <code>prefers-color-scheme</code> and it does not apply a CSS
          <code>filter: invert(1)</code> to the message. On Android in particular it walks painted
          colors, converts each to HSL, and rewrites lightness when the color would sit on the wrong
          side of a dark canvas. Relative luminance — the WCAG Y channel,{" "}
          <code>Y = 0.2126R + 0.7152G + 0.0722B</code> after sRGB linearization — is the switch.
        </p>
        <p>
          Pure white (<code>#ffffff</code>) has Y = 1.0 and HSL lightness L = 1.0. Gmail snaps that
          pair to a hard near-black surface, typically around <code>#1a1a1a</code> (Y ≈ 0.02). The
          snap is intentional: a full-bleed white page should become a full-bleed dark page. Off-white
          neutrals do not get the same treatment. Bootstrap&apos;s <code>#f8f9fa</code> and Tailwind&apos;s
          <code>zinc-100</code> (<code>#f4f4f5</code>) land at Y ≈ 0.95 with a whisper of hue. Gmail
          preserves that residual lift, mapping them to a muddy raised gray (Y ≈ 0.04–0.06) instead
          of the same black. A <code>#ffffff</code> card on a <code>#f8f9fa</code> page therefore
          becomes a black rectangle on a charcoal page — or the reverse, depending on which element
          Gmail classified as “canvas.” Either way, the contrast relationship you designed is gone.
        </p>
        <p>
          Brand colors with Y above ~0.45 are inverted into a compressed dark band: lightness
          becomes roughly <code>(1 − L) × 0.52 + 0.09</code>, saturation is pulled down, hue is kept.
          A pale indigo wash turns into a dim indigo slab. Dark body copy (Y &lt; 0.4) is lightened
          so it does not vanish against the new canvas. Images are <em>not</em> inverted, which is
          the transparent-logo trap: a charcoal PNG on a transparent background was designed to sit
          on white. After the canvas snaps to black, the mark is gone. MailSpile&apos;s Android and
          iOS previews apply these curves to every <code>color</code>, <code>background</code>,{" "}
          <code>bgcolor</code>, and hex in your markup, and leave <code>&lt;img&gt;</code> pixels
          alone — the same split Gmail actually performs.
        </p>
        <p className="callout">
          Practical rule: never assume <code>#ffffff</code> and <code>#f8f9fa</code> are
          interchangeable. Proof both. If you must keep a light card in dark mode, give it an
          explicit <code>bgcolor</code> and a matching halo around any transparent mark.
        </p>

        <h3 id="outlook-vml">2. Outlook VML guide (Word, 2016–2024)</h3>
        <p>
          Outlook for Windows still renders HTML with Microsoft Word&apos;s layout engine. Word never
          implemented flexbox, grid, <code>max-width</code>, <code>border-radius</code> on arbitrary
          boxes, or background images on <code>&lt;div&gt;</code>. What it does implement, stubbornly,
          is tables, the <code>bgcolor</code> attribute, and Vector Markup Language — VML — a 1998
          drawing language gated behind conditional comments. Those comments are the reason every
          serious email still contains <code>&lt;!--[if mso]&gt;</code>.
        </p>
        <p>
          A conditional comment is not a CSS hack. It is an HTML comment that Word&apos;s parser
          promotes to live markup and that every other client leaves as a comment.{" "}
          <code>&lt;!--[if mso]&gt; … &lt;![endif]--&gt;</code> therefore feeds Outlook a{" "}
          <code>&lt;v:roundrect&gt;</code> button with <code>fillcolor</code>, <code>arcsize</code>,
          and a locked <code>&lt;center&gt;</code> label, while Apple Mail and Gmail see only the
          paired <code>&lt;!--[if !mso]&gt;&lt;!--&gt;</code> HTML anchor. Background images follow
          the same split: a <code>&lt;v:rect&gt;</code> plus <code>&lt;v:fill type="frame"&gt;</code>{" "}
          for Word, a CSS <code>background-image</code> for everyone else. MailSpile emits both, and
          it also writes the Office XML preamble (<code>xmlns:v</code>, <code>xmlns:o</code>,{" "}
          <code>o:PixelsPerInch</code>) without which VML dimensions resolve at 72 dpi and every
          button lands 25% too small.
        </p>
        <p>
          Nested tables remain the only width system Word trusts. A centered <code>max-width: 600px;
          margin: 0 auto</code> column becomes an outer 100% table whose single cell is{" "}
          <code>align="center"</code>, wrapping an inner table with a pixel <code>width</code>. Flex
          rows become sibling <code>&lt;td&gt;</code> cells; flex columns become stacked rows;{" "}
          <code>gap</code> becomes spacer cells with an explicit pixel width. None of this is
          fashionable. It is the only shape that survives Outlook 2016, 2019, 2021, and Microsoft 365
          on Windows — the clients that still dominate US government and enterprise inboxes.
        </p>

        <h3 id="fonts">3. Web-safe fonts vs. Google Fonts in email</h3>
        <p>
          Web fonts in email are a permission, not a feature. Apple Mail (macOS and iOS) will load a
          Google Font linked in the <code>&lt;head&gt;</code>. Outlook.com sometimes will. Gmail web
          strips <code>@import</code> and most <code>&lt;link&gt;</code> tags; it will use a font only
          if the user already has it. Outlook for Windows ignores the stack entirely and substitutes
          Times New Roman unless you name a font that is installed on Windows and you hint it with{" "}
          <code>mso-font-alt</code>. That is why a carefully kerned display face becomes a serif
          disaster in the one client your finance team uses.
        </p>
        <table>
          <thead>
            <tr>
              <th>Family</th>
              <th>Apple Mail</th>
              <th>Gmail (web / Android / iOS)</th>
              <th>Outlook Win (Word)</th>
              <th>Safe fallback</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Arial / Helvetica</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Yes (Arial)</td>
              <td>
                <code>Arial, Helvetica, sans-serif</code>
              </td>
            </tr>
            <tr>
              <td>Georgia</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>
                <code>Georgia, 'Times New Roman', serif</code>
              </td>
            </tr>
            <tr>
              <td>Tahoma / Verdana / Trebuchet</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Name the Windows cut first</td>
            </tr>
            <tr>
              <td>Google Fonts (Inter, Roboto…)</td>
              <td>Yes, if linked</td>
              <td>Usually stripped</td>
              <td>Ignored → Times</td>
              <td>Always end on Arial or Georgia</td>
            </tr>
            <tr>
              <td>System UI / San Francisco</td>
              <td>Yes (native)</td>
              <td>Mapped inconsistently</td>
              <td>No</td>
              <td>Do not ship as the only face</td>
            </tr>
          </tbody>
        </table>
        <p>
          MailSpile flags Google Fonts links when it finds them and keeps your fallback stack on the
          compiled <code>&lt;td&gt;</code> so Word has something to paint. If a face is load-bearing
          for brand, rasterize the wordmark into a PNG and run it through the logo halo — that is
          the only path that looks identical in Word, Gmail, and Apple Mail.
        </p>
        <p>
          The compiler on this page is the proofing loop those three sections describe: write the
          modern HTML you wish Outlook understood, read the table-and-VML payload it actually
          requires, and watch Gmail&apos;s luminance math mutate the palette before a subscriber
          ever does.
        </p>
      </div>
    </article>
  );
}
