// Send report PDF by email via Brevo (free tier). Needs Vercel env vars:
//   BREVO_API_KEY  - Brevo transactional API key (secret, Vercel env only)
//   SENDER_EMAIL   - a sender address verified in Brevo
//   SENDER_NAME    - optional display name
// Without them this returns 503 and the site falls back to share/mailto.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default {
  async fetch(req) {
    if (req.method !== "POST") return json({ error: "method-not-allowed" }, 405);
    const key = process.env.BREVO_API_KEY;
    const sender = process.env.SENDER_EMAIL;
    if (!key || !sender) return json({ error: "email-not-configured" }, 503);

    let body;
    try { body = await req.json(); } catch { return json({ error: "bad-json" }, 400); }
    const to = String(body.to || "").split(/[;,]/).map(s => s.trim()).filter(Boolean);
    if (!to.length || to.length > 5 || !to.every(e => EMAIL_RE.test(e)))
      return json({ error: "bad-recipient" }, 400);
    const pdf = String(body.pdfBase64 || "");
    if (!pdf || pdf.length > 11_000_000) return json({ error: "bad-pdf" }, 400); // ~8 MB PDF
    const filename = String(body.filename || "Site-Progress-Report.pdf").replace(/[^\w.\- ]/g, "").slice(0, 120);
    const subject = String(body.subject || "Site Progress Report").slice(0, 200);
    const text = String(body.text || "Please find the site progress report attached.").slice(0, 2000);

    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        sender: { email: sender, name: process.env.SENDER_NAME || "Site Progress" },
        to: to.map(email => ({ email })),
        subject,
        textContent: text,
        attachment: [{ content: pdf, name: filename }],
      }),
    });
    if (!r.ok) {
      const detail = (await r.text()).slice(0, 300);
      return json({ error: "send-failed", detail }, 502);
    }
    return json({ ok: true, to }, 200);
  },
};

function json(obj, status) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
}
