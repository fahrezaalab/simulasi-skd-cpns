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
  const subject = `Atur ulang password ${siteConfig.name}`;
  const text = `Halo ${name},\n\nKami menerima permintaan untuk mengatur ulang password akunmu.\nBuka tautan berikut (berlaku 1 jam):\n${url}\n\nJika kamu tidak meminta reset password, abaikan email ini.`;
  const html = `
  <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#0b1a3d">
    <h2 style="color:#17336d">Atur ulang password ${siteConfig.name}</h2>
    <p>Halo ${escapeHtml(name)},</p>
    <p>Kami menerima permintaan untuk mengatur ulang password akunmu. Klik tombol di bawah (berlaku 1 jam):</p>
    <p><a href="${url}" style="display:inline-block;background:#17336d;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Buat password baru</a></p>
    <p style="font-size:12px;color:#64748b">Jika kamu tidak meminta reset password, abaikan email ini.</p>
  </div>`;
  return { subject, text, html };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
