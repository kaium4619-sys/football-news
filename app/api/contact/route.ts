export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_TRACKED_IPS = 1000;
const rateLimitStore = new Map<string, number[]>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  if (rateLimitStore.size > MAX_TRACKED_IPS) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        rateLimitStore.delete(key);
      } else {
        rateLimitStore.set(key, active);
      }
    }
  }

  const recent = (rateLimitStore.get(ip) ?? []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateLimitStore.set(ip, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  rateLimitStore.set(ip, recent);
  return { allowed: true };
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a few minutes before trying again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds ?? 60) },
      }
    );
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Honeypot spam check (hidden field should remain empty for human visitors)
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ error: "Unable to process submission." }, { status: 400 });
  }

  const rawName = typeof body.name === "string" ? body.name : "";
  const rawEmail = typeof body.email === "string" ? body.email : "";
  const rawSubject = typeof body.subject === "string" ? body.subject : "";
  const rawMessage = typeof body.message === "string" ? body.message : "";

  if (/[\r\n]/.test(rawEmail)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const name = stripHeaderBreaks(rawName);
  const email = rawEmail.trim();
  const subject = stripHeaderBreaks(rawSubject);
  const message = rawMessage.trim();

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { error: "Please enter your name (2 to 100 characters)." },
      { status: 400 }
    );
  }

  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  if (subject.length < 2 || subject.length > 120) {
    return NextResponse.json(
      { error: "Please select or enter a valid subject (2 to 120 characters)." },
      { status: 400 }
    );
  }

  if (message.length < 10 || message.length > 5000) {
    return NextResponse.json(
      { error: "Please enter a message between 10 and 5000 characters." },
      { status: 400 }
    );
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPortRaw = process.env.SMTP_PORT?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpAppPassword = process.env.SMTP_APP_PASSWORD;
  const contactToEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const smtpPort = smtpPortRaw ? Number.parseInt(smtpPortRaw, 10) : NaN;

  if (
    !smtpHost ||
    !Number.isInteger(smtpPort) ||
    smtpPort <= 0 ||
    !smtpUser ||
    !smtpAppPassword ||
    !contactToEmail
  ) {
    console.error("[ContactAPI] SMTP environment variables are not fully configured.");
    return NextResponse.json(
      { error: "Contact form email delivery is currently unavailable. Please try again later." },
      { status: 503 }
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpAppPassword,
      },
    });

    const safeHtmlName = escapeHtml(name);
    const safeHtmlEmail = escapeHtml(email);
    const safeHtmlSubject = escapeHtml(subject);
    const safeHtmlMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");

    await transporter.sendMail({
      from: {
        name: "Football Pulse Contact",
        address: smtpUser,
      },
      to: contactToEmail,
      replyTo: {
        name,
        address: email,
      },
      subject: `[Football Pulse Contact] ${subject}`,
      text: [
        "New contact form submission from Football Pulse",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        "",
        "Message:",
        message,
      ].join("\n"),
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#0f172a;max-width:600px;">
          <h2 style="margin:0 0 16px;">New Contact Form Message</h2>
          <p style="margin:0 0 8px;"><strong>Name:</strong> ${safeHtmlName}</p>
          <p style="margin:0 0 8px;"><strong>Email:</strong> ${safeHtmlEmail}</p>
          <p style="margin:0 0 16px;"><strong>Subject:</strong> ${safeHtmlSubject}</p>
          <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
            <p style="margin:0 0 6px;"><strong>Message:</strong></p>
            <p style="margin:0;">${safeHtmlMessage}</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json(
      { success: true, message: "Thank you! Your message has been sent." },
      { status: 200 }
    );
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: unknown }).code)
        : "UNKNOWN";
    console.error("[ContactAPI] Failed to deliver contact email:", code);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again later." },
      { status: 502 }
    );
  }
}
