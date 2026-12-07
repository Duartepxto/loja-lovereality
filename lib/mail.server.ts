import "server-only";

import { after } from "next/server";
import nodemailer from "nodemailer";

export function isMailEnabled() {
  const raw = process.env.SMTP_URL;
  if (!raw || !process.env.SMTP_FROM) return false;
  try { return ["smtp:", "smtps:"].includes(new URL(raw).protocol); } catch { return false; }
}

export function scheduleMail(to: string, subject: string, text: string) {
  if (!isMailEnabled()) return;
  const url = new URL(process.env.SMTP_URL!);
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  const secure = url.protocol === "smtps:";
  const transport = nodemailer.createTransport({
    host: url.hostname, port: url.port ? Number(url.port) : secure ? 465 : 587,
    secure, requireTLS: !local && !secure,
    auth: url.username ? { user: decodeURIComponent(url.username), pass: decodeURIComponent(url.password) } : undefined,
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000,
  });
  after(async () => {
    try { await transport.sendMail({ from: process.env.SMTP_FROM!, to, subject, text }); }
    catch { console.error("Could not deliver LoveReality mail."); }
    finally { transport.close(); }
  });
}

export function scheduleAuthMail(to: string, url: string, kind: "verify" | "reset") {
  const callback = new URL(url).searchParams.get("callbackURL");
  let locale = "pt";
  if (callback) {
    try { locale = new URL(callback, url).pathname.split("/")[1]; } catch {}
  }
  const messages = kind === "verify"
    ? { pt: "Confirma o teu email no LoveReality", en: "Verify your LoveReality email", es: "Verifica tu correo de LoveReality" }
    : { pt: "Recupera a palavra-passe do LoveReality", en: "Reset your LoveReality password", es: "Restablece tu contraseña de LoveReality" };
  const subject = messages[locale as keyof typeof messages] ?? messages.pt;
  scheduleMail(to, subject, subject + "\n\n" + url);
}
