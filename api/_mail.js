import { queueMail } from "./_config.js";

// Transactional mail via Brevo from hello@houseofcheatcode.com.
// Keep these emails plain and personal: Gmail puts marketing-style
// templates (many links, offer words, big buttons) in Promotions.
export async function sendMail({ to, subject, text, html, tag }) {
  const cleanTo = String(to || "").trim().toLowerCase();
  if (process.env.BREVO_API_KEY) {
    // Two attempts: one transient Brevo/network failure must not lose the
    // member code mail. Log the Brevo status so failures are visible in
    // Vercel logs instead of silently queueing.
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const r = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" },
          body: JSON.stringify({
            sender: { name: "CHEATCODE", email: process.env.MAIL_FROM_EMAIL || "hello@houseofcheatcode.com" },
            replyTo: { name: "CHEATCODE", email: "hello@houseofcheatcode.com" },
            to: [{ email: cleanTo }],
            subject,
            textContent: text,
            ...(html ? { htmlContent: html } : {}),
            ...(tag ? { tags: [tag] } : {}),
            headers: { "X-Entity-Ref-ID": (tag || "cheatcode-transactional") + "-" + Date.now() },
          }),
        });
        const data = await r.json().catch(() => ({}));
        if (r.ok) return { sent: true, via: "brevo", messageId: data.messageId || "" };
        console.error("brevo send failed", r.status, data.code || data.message || "", "to", cleanTo, "tag", tag || "");
        // A 4xx (bad address, blocklisted) will not fix itself on retry.
        if (r.status >= 400 && r.status < 500) break;
      } catch (e) {
        console.error("brevo send error", e?.message || e, "to", cleanTo, "tag", tag || "");
      }
    }
  } else {
    console.error("BREVO_API_KEY missing, queueing mail to", cleanTo);
  }
  await queueMail({ to: cleanTo, subject, text, html: html || "" });
  return { sent: false, queued: true };
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function welcomeMail(member) {
  const first = String(member.name || "").trim().split(/\s+/)[0] || "there";
  const name = esc(member.name);
  const code = esc(member.memberCode);
  const subject = "Your Cheaters Club member code, " + first;
  const text = [
    "Hi " + first + ",",
    "",
    "Thanks for joining Cheaters Club. This email is your record of your member code:",
    "",
    member.memberCode,
    "",
    "Name on the card: " + member.name,
    "",
    "Each paid order on houseofcheatcode.com adds one tick to your card automatically. After five ticks, your next tub is on us.",
    "",
    "Your card: https://houseofcheatcode.com/cheaters-club/card",
    "",
    "If you did not join Cheaters Club, reply to this email and we will remove your details.",
    "",
    "CHEATCODE",
    "hello@houseofcheatcode.com",
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#111111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff"><tr><td align="center" style="padding:40px 20px">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%">
<tr><td style="padding:0 0 28px"><img src="https://houseofcheatcode.com/logo-black.svg" alt="CHEATCODE" width="150" style="display:block;border:0"></td></tr>
<tr><td style="font-size:16px;line-height:1.65;color:#222222">
<p style="margin:0 0 16px">Hi ${esc(first)},</p>
<p style="margin:0 0 24px">Thanks for joining Cheaters Club. This email is your record of your member code.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e5e5;border-top:6px solid #FF0000;border-radius:16px">
<tr><td style="padding:26px 28px">
<p style="margin:0;color:#FF0000;font-size:11px;font-weight:bold;letter-spacing:2.5px">CHEATERS CLUB</p>
<p style="margin:14px 0 4px;color:#777777;font-size:11px;letter-spacing:2px">MEMBER</p>
<p style="margin:0;font-size:17px;font-weight:bold">${name}</p>
<p style="margin:18px 0 4px;color:#777777;font-size:11px;letter-spacing:2px">MEMBER CODE</p>
<p style="margin:0;font-size:30px;font-weight:bold;letter-spacing:1.5px">${code}</p>
</td></tr></table>
<p style="margin:24px 0 16px">Each paid order on houseofcheatcode.com adds one tick to your card automatically. After five ticks, your next tub is on us.</p>
<p style="margin:0 0 24px">Your card: <a href="https://houseofcheatcode.com/cheaters-club/card" style="color:#D60000">houseofcheatcode.com/cheaters-club/card</a></p>
<p style="margin:0 0 16px;color:#555555;font-size:14px">If you did not join Cheaters Club, reply to this email and we will remove your details.</p>
<p style="margin:0">CHEATCODE<br><span style="color:#555555">hello@houseofcheatcode.com</span></p>
</td></tr></table>
</td></tr></table></body></html>`;
  return { subject, text, html, tag: "cheaters-club-welcome" };
}
