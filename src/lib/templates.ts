/** Dark "ACME" wordmark on a transparent canvas — the classic Gmail dark-mode casualty. */
export const SAMPLE_LOGO =
  "data:image/svg+xml," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="36" viewBox="0 0 160 36">
  <text x="0" y="27" font-family="Georgia, serif" font-size="26" font-weight="700" fill="#111111" letter-spacing="4">ACME</text>
</svg>`);

export const TEMPLATES: Record<string, { label: string; html: string }> = {
  welcome: {
    label: "Welcome (flex + CTA)",
    html: `<style>
  .wrap { background-color: #f4f4f5; padding: 32px 16px; }
  .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; }
  .hero { background-color: #0f172a; padding: 28px 40px; text-align: center; }
  .body { padding: 40px; font-family: Georgia, 'Times New Roman', serif; }
  .btn { display: inline-block; background-color: #4f46e5; color: #ffffff; padding: 14px 28px; border-radius: 6px; font-family: Arial, Helvetica, sans-serif; font-weight: 700; font-size: 16px; text-decoration: none; }
  .muted { color: #475569; font-size: 16px; line-height: 1.6; font-family: Arial, Helvetica, sans-serif; }
  h1 { color: #0f172a; font-size: 28px; margin: 0 0 12px; }
</style>
<div class="wrap">
  <div class="card">
    <div class="hero">
      <img src="${SAMPLE_LOGO}" alt="Acme" width="140" />
    </div>
    <div class="body">
      <h1>Your workspace is ready</h1>
      <p class="muted">Thanks for joining Acme. We compiled this note with modern CSS on purpose — MailSpile will unfold it into nested tables, VML buttons, and a Gmail dark-mode proof before it ever hits Outlook.</p>
      <p style="margin: 28px 0 8px; text-align: left;">
        <a class="btn" href="https://example.com/app">Open dashboard</a>
      </p>
      <p class="muted" style="font-size: 13px; color: #94a3b8; margin-top: 32px;">If the button fails, paste https://example.com/app into a browser.</p>
    </div>
  </div>
</div>`,
  },
  tailwind: {
    label: "Tailwind utilities",
    html: `<div class="bg-zinc-100 p-8">
  <div class="max-w-[600px] mx-auto bg-white p-10 rounded-xl">
    <p class="text-sm tracking-widest uppercase text-indigo-600 font-bold">Invoice 1042</p>
    <h1 class="text-3xl font-serif font-bold text-slate-900">$248.00 due May 12</h1>
    <p class="text-slate-600 leading-relaxed mt-4">A two-column flex row becomes a bulletproof table. The indigo chip and off-white page (#f4f4f5 vs #ffffff) invert differently in Gmail — watch the color matrix.</p>
    <div class="flex gap-4 mt-8">
      <div class="w-1/2 bg-slate-50 p-4 rounded-lg">
        <p class="text-xs text-slate-500 uppercase">Plan</p>
        <p class="text-lg font-bold text-slate-900">Studio</p>
      </div>
      <div class="w-1/2 bg-slate-50 p-4 rounded-lg">
        <p class="text-xs text-slate-500 uppercase">Seats</p>
        <p class="text-lg font-bold text-slate-900">8</p>
      </div>
    </div>
    <a class="btn inline-block bg-indigo-600 text-white px-6 py-3 rounded-md font-bold no-underline mt-8" href="https://example.com/pay">Pay invoice</a>
  </div>
</div>`,
  },
  newsletter: {
    label: "Newsletter hero",
    html: `<div style="background-color:#f8f9fa;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background-color:#ffffff;">
    <div style="background-image:url('https://placehold.co/600x200/0f172a/f8fafc?text=Spring+Drop');background-color:#0f172a;height:200px;padding:48px 32px;text-align:center;color:#ffffff;">
      <p style="letter-spacing:0.2em;text-transform:uppercase;font-size:12px;color:#ffffff;">Volume 12</p>
      <h1 style="font-family:Georgia,serif;font-size:32px;color:#ffffff;margin:8px 0;">Cloth, grain, and daylight</h1>
    </div>
    <div style="padding:32px;">
      <p style="color:#334155;font-size:16px;line-height:1.6;">Hero images need a VML fill for desktop Outlook, which still paints with Word. The off-white page color (#f8f9fa) is the Gmail trap: it will not invert to the same black as a #ffffff card.</p>
      <a class="btn" href="https://example.com/read" style="display:inline-block;background-color:#c4452c;color:#ffffff;padding:12px 24px;border-radius:999px;font-weight:700;text-decoration:none;">Read the issue</a>
    </div>
  </div>
</div>`,
  },
};
