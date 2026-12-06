import "server-only";
import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

interface MailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Kirim email lewat SMTP (mis. Gmail App Password, Brevo, Resend SMTP).
 * Bila SMTP_HOST kosong (pengembangan lokal), isi email ditulis ke console server.
 */
export async function sendMail({ to, subject, html, text }: MailInput) {
  if (!process.env.SMTP_HOST) {
    console.info(`\n[email:dev] Kepada: ${to}\n[email:dev] Subjek: ${subject}\n${text}\n`);
    if (process.env.NODE_ENV === "production") {
      console.warn("[email] SMTP_HOST belum diisi: email tidak benar-benar dikirim.");
    }
    return;
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM ?? `${siteConfig.name} <no-reply@localhost>`,
    to,
    subject,
    html,
    text,
  });
}

export function resetPasswordEmail(name: string, url: string) {
  const brand = siteConfig.name;
  const subject = `Atur ulang password ${brand}`;
  const text = [
    `Halo ${name},`,
    "",
    `Kami menerima permintaan untuk mengatur ulang password akun ${brand} kamu.`,
    "Buka tautan berikut untuk membuat password baru:",
    url,
    "",
    "Tautan berlaku 1 jam dan hanya bisa dipakai sekali.",
    "Jika kamu tidak meminta ini, abaikan email ini. Password kamu tidak berubah dan tidak ada tindakan lain yang diperlukan.",
    "",
    `${brand} adalah platform latihan mandiri dan tidak berafiliasi dengan BKN atau instansi pemerintah mana pun.`,
  ].join("\n");

  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);
  const html = `<!doctype html>
<html lang="id"><body style="margin:0;padding:0;background:#f1f5f9">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 12px">
 <tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#0b1a3d">
   <tr><td style="background:#0b1f4d;padding:20px 28px;border-bottom:4px solid #d4a72c">
     <span style="font-size:20px;font-weight:bold;color:#ffffff;letter-spacing:.3px">${escapeHtml(brand)}</span>
     <span style="font-size:12px;color:#c9d6f2;margin-left:8px">Simulasi SKD CPNS</span>
   </td></tr>
   <tr><td style="padding:28px">
     <h1 style="margin:0 0 12px;font-size:20px;color:#0b1f4d">Atur ulang password</h1>
     <p style="margin:0 0 12px;font-size:15px;line-height:1.6">Halo ${safeName},</p>
     <p style="margin:0 0 20px;font-size:15px;line-height:1.6">Kami menerima permintaan untuk mengatur ulang password akun ${escapeHtml(brand)} kamu. Klik tombol di bawah untuk membuat password baru.</p>
     <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#17336d;border-radius:10px">
       <a href="${safeUrl}" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none">Atur ulang password</a>
     </td></tr></table>
     <p style="margin:20px 0 0;font-size:13px;line-height:1.6;color:#475569">Tautan berlaku <b>1 jam</b> dan hanya bisa dipakai sekali. Jika tombol tidak berfungsi, salin tautan ini ke browser:</p>
     <p style="margin:6px 0 0;font-size:12px;line-height:1.5;word-break:break-all"><a href="${safeUrl}" style="color:#17336d">${safeUrl}</a></p>
     <p style="margin:20px 0 0;font-size:13px;line-height:1.6;color:#475569">Jika kamu tidak meminta ini, abaikan email ini. Password kamu tidak berubah.</p>
   </td></tr>
   <tr><td style="background:#f8fafc;padding:16px 28px;font-size:11px;line-height:1.5;color:#64748b">
     ${escapeHtml(brand)} adalah platform latihan mandiri dan tidak berafiliasi dengan BKN atau instansi pemerintah mana pun.
   </td></tr>
  </table>
 </td></tr>
</table>
</body></html>`;
  return { subject, text, html };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
