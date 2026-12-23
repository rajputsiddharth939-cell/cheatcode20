import { queueMail } from "./_config.js";

// Send via Brevo when configured (from hello@houseofcheatcode.com),
// otherwise queue for the free CHEATCODE mailer, which sends within a minute.
export async function sendMail({ to, subject, text, html }) {
  if (process.env.BREVO_API_KEY) {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "CHEATCODE", email: process.env.MAIL_FROM_EMAIL || "hello@houseofcheatcode.com" },
        replyTo: { name: "CHEATCODE", email: "hello@houseofcheatcode.com" },
        to: [{ email: to }], subject, textContent: text, ...(html ? { htmlContent: html } : {}),
      }),
    }).catch(() => null);
    if (r && r.ok) return { sent: true, via: "brevo" };
  }
  await queueMail({ to, subject, text, html: html || "" });
  return { sent: false, queued: true };
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function welcomeMail(member) {
  const name = esc(member.name);
  const code = esc(member.memberCode);
  const referral = "https://houseofcheatcode.com/cheaters-club?ref=" + encodeURIComponent(member.memberCode);
  const subject = "You are in, " + member.name.split(" ")[0] + ". Your Cheaters Club code is inside";
  const text = [
    "Welcome to Cheaters Club, " + member.name + ".",
    "",
    "You are officially in. Save this email, your member code lives here:",
    "",
    member.memberCode,
    "",
    "How it works: every successful paid order on houseofcheatcode.com = 1 tick on your card, added automatically. Five ticks = 1 free tub. That is the whole cheat code.",
    "",
    "See your card: https://houseofcheatcode.com/cheaters-club/card",
    "Put your homie on: " + referral,
    "",
    "Cheat without regret.",
    "CHEATCODE",
  ].join("\n");
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>@import url("https://fonts.googleapis.com/css2?family=Anton&display=swap");.anton{font-family:Anton,Arial Black,Arial,sans-serif!important}</style></head><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;padding:40px 16px 48px"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:24px;overflow:hidden;border:0">
<tr><td style="background:#ffffff;padding:44px 40px 10px;text-align:left">
<img src="https://houseofcheatcode.com/logo.svg" alt="CHEATCODE" width="190" style="display:block;border:0;outline:none;text-decoration:none">
<p style="color:#FF0000;font-weight:bold;letter-spacing:3px;font-size:12px;margin:24px 0 8px">CHEATERS CLUB BY CHEATCODE</p>
<h1 class="anton" style="font-family:Anton,Arial Black,Arial,sans-serif;color:#111111;font-size:52px;line-height:1.02;margin:0;text-transform:uppercase">You are in,<br><span style="color:#FF0000">${name}.</span></h1>
<p style="color:#444444;font-size:16px;line-height:1.6;margin:18px 0 0">Welcome to the club, bestie. Save this email. Your member code lives here, safe and sound.</p>
</td></tr>
<tr><td style="padding:36px 40px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid #FF0000;border-top:12px solid #FF0000;border-radius:24px;background:#ffffff;box-shadow:0 24px 50px rgba(0,0,0,.14)">
<tr><td style="padding:34px 32px 10px">
<p style="margin:0;color:#FF0000;font-weight:bold;letter-spacing:3px;font-size:11px">CHEATERS CLUB</p>
<h2 class="anton" style="font-family:Anton,Arial Black,Arial,sans-serif;font-size:42px;line-height:1.05;margin:12px 0;text-transform:uppercase">5 orders.<br><span style="color:#FF0000">1 free tub.</span></h2>
<p style="font-size:34px;margin:6px 0 2px;color:#FF0000">○ ○ ○ ○ ○</p>
<p style="color:#666666;font-size:12px;letter-spacing:2px;margin:16px 0 4px">MEMBER</p>
<p style="font-size:18px;font-weight:bold;margin:0">${name}</p>
<p style="color:#666666;font-size:12px;letter-spacing:2px;margin:18px 0 4px">YOUR MEMBER CODE</p>
<p class="anton" style="font-family:Anton,Arial Black,Arial,sans-serif;font-size:38px;letter-spacing:2px;margin:0">${code}</p>
<p style="font-weight:bold;margin:22px 0 24px">CHEAT WITHOUT REGRET.</p>
</td></tr></table>
</td></tr>
<tr><td style="padding:30px 40px 8px;font-size:16px;line-height:1.7;color:#333333">
<p style="margin:0 0 14px"><b>How it works, no cap:</b> every successful paid order on houseofcheatcode.com adds 1 tick to your card automatically. Stack five ticks, unlock 1 free tub. That is the whole cheat code.</p>
<p style="margin:0 0 14px">Flex your member code when you order, and keep this email handy so your code is always one search away.</p>
</td></tr>
<tr><td align="center" style="padding:22px 40px 10px">
<a href="https://houseofcheatcode.com/cheaters-club/card" style="display:inline-block;background:#FF0000;color:#ffffff;font-weight:bold;font-size:16px;text-decoration:none;padding:16px 34px;border-radius:999px">See my card</a>
</td></tr>
<tr><td align="center" style="padding:14px 40px 44px;font-size:14px;line-height:1.7;color:#555555">
<p style="margin:0">Put your homie on: <a href="${referral}" style="color:#FF0000;font-weight:bold">share your referral link</a></p>
<p style="margin:14px 0 0"><a href="https://houseofcheatcode.com/shop" style="color:#111111;font-weight:bold">Order your cheat</a> &nbsp;·&nbsp; houseofcheatcode.com</p>
</td></tr>
</table>
<p style="color:#999999;font-size:12px;margin:18px 0 0">CHEATCODE · Better Indulgence · Ahmedabad</p>
</td></tr></table></body></html>`;
  return { subject, text, html };
}
