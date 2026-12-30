import nodemailer from "nodemailer";
import { HOTEL_INFO } from "@/lib/hotel-data";
import {
  calculateNights,
  formatDisplayDate,
  formatGuestSummary,
} from "@/lib/booking";
import type { BookingEnquiryInput } from "@/lib/validations";

export const RESERVATIONS_RECIPIENT_EMAIL = "mahadikparth.studyjams25@gmail.com";

export class EnquiryEmailError extends Error {
  readonly code: "NOT_CONFIGURED" | "DELIVERY_FAILED";

  constructor(code: "NOT_CONFIGURED" | "DELIVERY_FAILED", message: string) {
    super(message);
    this.name = "EnquiryEmailError";
    this.code = code;
  }
}

export interface EnquiryDeliveryResult {
  provider: "resend" | "smtp";
  messageId: string;
  recipient: string;
}

/** Strips CR/LF and control characters to prevent email header injection */
function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n\0]+/g, " ").trim();
}

/** Escapes HTML special characters for safe email body rendering */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getRecipientEmail(): string {
  const configured = process.env.ENQUIRY_TO_EMAIL?.trim();
  return configured || RESERVATIONS_RECIPIENT_EMAIL;
}

function getSenderEmail(provider: "resend" | "smtp"): string {
  const configured = process.env.ENQUIRY_FROM_EMAIL?.trim();
  if (configured) return sanitizeHeader(configured);
  if (provider === "smtp" && process.env.SMTP_USER?.trim()) {
    return sanitizeHeader(
      `Five Arrowz Hotel <${process.env.SMTP_USER.trim()}>`
    );
  }
  if (provider === "resend") {
    return "Five Arrowz Hotel <onboarding@resend.dev>";
  }
  return "Five Arrowz Hotel <reservations@hotelfivearrowz.com>";
}

export function buildEnquiryEmailContent(data: BookingEnquiryInput): {
  subject: string;
  text: string;
  html: string;
} {
  const nights = calculateNights(data.checkIn, data.checkOut);
  const checkInDisplay = formatDisplayDate(data.checkIn);
  const checkOutDisplay = formatDisplayDate(data.checkOut);
  const guestSummary = formatGuestSummary(data.adults, data.children);
  const submittedAtIst = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const safeName = sanitizeHeader(data.fullName);
  const safeRoom = sanitizeHeader(data.roomPreference);
  const safeMessage = data.message?.trim() ?? "";

  const subject = `New Stay Enquiry: ${safeRoom} (${checkInDisplay} – ${checkOutDisplay}) — ${safeName}`;

  const textLines = [
    `NEW STAY ENQUIRY — ${HOTEL_INFO.name.toUpperCase()}`,
    `Notice: Website enquiry only — no room has been reserved or paid online.`,
    ``,
    `GUEST DETAILS`,
    `Full Name: ${data.fullName}`,
    `Email Address: ${data.email}`,
    `Phone Number: ${data.phone}`,
    ``,
    `STAY DETAILS`,
    `Check-in Date: ${checkInDisplay} (${data.checkIn})`,
    `Check-out Date: ${checkOutDisplay} (${data.checkOut})`,
    `Duration: ${nights} ${nights === 1 ? "night" : "nights"}`,
    `Guests: ${guestSummary}`,
    `Selected Room Category: ${data.roomPreference}`,
    ``,
    `ADDITIONAL MESSAGE`,
    safeMessage || "(None provided)",
    ``,
    `Submitted At (IST): ${submittedAtIst}`,
  ];

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #e6dacc;color:#6b5c4f;font-size:13px;width:190px;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #e6dacc;color:#2b1b12;font-size:14px;font-weight:500;">${escapeHtml(value)}</td>
    </tr>`;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#faf0e6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2b1b12;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2d4c5;border-radius:6px;overflow:hidden;">
      <tr>
        <td style="background:#2b1b12;color:#faf0e6;padding:22px 24px;">
          <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#d6c3b0;">Five Arrowz Hotel · Mumbai</p>
          <h1 style="margin:0;font-size:20px;font-weight:600;color:#faf0e6;">New Website Stay Enquiry</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 24px 8px;">
          <p style="margin:0;padding:10px 14px;background:#faf0e6;border-left:3px solid #7d5a3b;font-size:12.5px;color:#4a3a2e;line-height:1.5;">
            <strong>Enquiry Only:</strong> No room has been automatically reserved and no online payment was collected. Reply directly to this email or call the guest to confirm availability and applicable tariffs.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 24px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            ${row("Guest Name", data.fullName)}
            ${row("Email Address", data.email)}
            ${row("Phone Number", data.phone)}
            ${row("Check-in Date", `${checkInDisplay} (${data.checkIn})`)}
            ${row("Check-out Date", `${checkOutDisplay} (${data.checkOut})`)}
            ${row("Duration", `${nights} ${nights === 1 ? "night" : "nights"}`)}
            ${row("Number of Guests", guestSummary)}
            ${row("Selected Room Category", data.roomPreference)}
            ${row("Additional Message", safeMessage || "None provided")}
            ${row("Submitted (IST)", submittedAtIst)}
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background:#f5ebe0;font-size:12px;color:#6b5c4f;">
          Sent from https://www.hotelfivearrowz.com · Reply directly to respond to ${escapeHtml(data.email)}.
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    subject,
    text: textLines.join("\n"),
    html,
  };
}

/**
 * Dispatches the stay enquiry via Resend (HTTPS API) or SMTP (nodemailer).
 * Throws `EnquiryEmailError` if no email provider is configured or delivery fails.
 * Never logs or exposes API keys or SMTP credentials.
 */
export async function sendEnquiryEmail(
  data: BookingEnquiryInput
): Promise<EnquiryDeliveryResult> {
  const recipient = getRecipientEmail();
  const replyTo = sanitizeHeader(data.email);
  const { subject, text, html } = buildEnquiryEmailContent(data);

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPortRaw = process.env.SMTP_PORT?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  // Provider 1: Resend HTTPS API (recommended for Vercel / Netlify / serverless)
  if (resendApiKey) {
    const sender = getSenderEmail("resend");
    let response: Response;
    try {
      response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: sender,
          to: [recipient],
          reply_to: replyTo,
          subject,
          text,
          html,
        }),
      });
    } catch {
      throw new EnquiryEmailError(
        "DELIVERY_FAILED",
        "Unable to reach the reservation email service right now."
      );
    }

    if (!response.ok) {
      throw new EnquiryEmailError(
        "DELIVERY_FAILED",
        "The reservation email service could not accept this enquiry."
      );
    }

    const payload = (await response.json().catch(() => ({}))) as {
      id?: string;
    };

    if (!payload.id) {
      throw new EnquiryEmailError(
        "DELIVERY_FAILED",
        "The reservation email service did not return a delivery receipt."
      );
    }

    return {
      provider: "resend",
      messageId: payload.id,
      recipient,
    };
  }

  // Provider 2: Direct SMTP (Gmail App Password, Google Workspace, Zoho Mail, SES, cPanel)
  if (smtpHost && smtpUser && smtpPass) {
    const sender = getSenderEmail("smtp");
    const port = Number.parseInt(smtpPortRaw || "587", 10);
    const secure =
      process.env.SMTP_SECURE === "true" || port === 465;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(port) ? port : 587,
      secure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    try {
      const info = await transporter.sendMail({
        from: sender,
        to: recipient,
        replyTo,
        subject,
        text,
        html,
      });

      if (!info.accepted || info.accepted.length === 0) {
        throw new EnquiryEmailError(
          "DELIVERY_FAILED",
          "The mail server did not accept the recipient address."
        );
      }

      return {
        provider: "smtp",
        messageId: info.messageId || "smtp-accepted",
        recipient,
      };
    } catch (err) {
      if (err instanceof EnquiryEmailError) throw err;
      throw new EnquiryEmailError(
        "DELIVERY_FAILED",
        "Unable to deliver your enquiry email right now."
      );
    }
  }

  throw new EnquiryEmailError(
    "NOT_CONFIGURED",
    "Online email delivery is not configured yet. Please reach our reservations desk by phone or WhatsApp."
  );
}
