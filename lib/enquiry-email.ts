import nodemailer from "nodemailer";
import { CANONICAL_PRODUCTION_URL, HOTEL_INFO } from "@/lib/hotel-data";
import {
  calculateNights,
  formatDisplayDate,
  formatGuestSummary,
} from "@/lib/booking";
import type { BookingEnquiryInput } from "@/lib/validations";

export const RESERVATIONS_RECIPIENT_EMAIL = "hotelfivearrowz@gmail.com";
const DEFAULT_VERIFIED_SENDER =
  "Five Arrowz Hotel <enquiries@hotelfivearrowz.com>";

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
  return DEFAULT_VERIFIED_SENDER;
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
  const telHref = `tel:${data.phone.replace(/[^+\d]/g, "")}`;
  const logoUrl = `${CANONICAL_PRODUCTION_URL}/assets/images/logo.png`;

  const subject = `New Stay Enquiry: ${safeRoom} (${checkInDisplay} – ${checkOutDisplay}) — ${safeName}`;

  const textLines = [
    `NEW STAY ENQUIRY — ${HOTEL_INFO.name.toUpperCase()}`,
    `Notice: Website enquiry only — no room has been reserved or paid online.`,
    ``,
    `GUEST DETAILS`,
    `Guest Name: ${data.fullName}`,
    `Email Address: ${data.email}`,
    `Phone Number: ${data.phone}`,
    ``,
    `STAY DETAILS`,
    `Check-in Date: ${checkInDisplay} (${data.checkIn})`,
    `Check-out Date: ${checkOutDisplay} (${data.checkOut})`,
    `Duration: ${nights} ${nights === 1 ? "night" : "nights"}`,
    `Number of Guests: ${guestSummary}`,
    `Room Preference: ${data.roomPreference}`,
    ``,
    `MESSAGE`,
    safeMessage || "(None provided)",
    ``,
    `Submitted At (IST): ${submittedAtIst}`,
    `Website: ${CANONICAL_PRODUCTION_URL}/`,
  ];

  const row = (label: string, valueHtml: string) => `
    <tr>
      <td style="padding:11px 16px;border-bottom:1px solid #eadfd2;color:#6e5e50;font-size:12.5px;font-weight:600;letter-spacing:0.03em;width:185px;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:11px 16px;border-bottom:1px solid #eadfd2;color:#2b1b12;font-size:14px;font-weight:500;line-height:1.5;">${valueHtml}</td>
    </tr>`;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px 14px;background:#faf0e6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2b1b12;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2d4c5;border-radius:6px;overflow:hidden;">
      <tr>
        <td style="background:#2b1b12;color:#faf0e6;padding:24px 26px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="vertical-align:middle;">
                <p style="margin:0 0 4px;font-size:10.5px;letter-spacing:0.18em;text-transform:uppercase;color:#c9ab81;font-weight:600;">Five Arrowz Hotel · Close to International Airport, Mumbai</p>
                <h1 style="margin:0;font-size:21px;font-weight:600;color:#faf0e6;line-height:1.25;">New Website Stay Enquiry</h1>
              </td>
              <td style="text-align:right;vertical-align:middle;width:84px;">
                <img src="${logoUrl}" alt="Five Arrowz Hotel" width="68" height="54" style="display:block;margin-left:auto;height:46px;width:auto;object-fit:contain;" />
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 26px 6px;">
          <p style="margin:0;padding:11px 14px;background:#faf0e6;border-left:3px solid #9a7b56;font-size:12.5px;color:#4a3a2e;line-height:1.55;">
            <strong>Enquiry Only:</strong> No room has been automatically reserved and no online payment was collected. Hit <strong>Reply</strong> to email the guest directly at ${escapeHtml(data.email)} or call them to confirm availability and tariffs.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 26px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid #eadfd2;">
            ${row("Guest Name", escapeHtml(data.fullName))}
            ${row(
              "Email Address",
              `<a href="mailto:${escapeHtml(data.email)}" style="color:#5c3d28;text-decoration:underline;">${escapeHtml(data.email)}</a>`
            )}
            ${row(
              "Phone Number",
              `<a href="${escapeHtml(telHref)}" style="color:#5c3d28;text-decoration:none;font-weight:600;">${escapeHtml(data.phone)}</a>`
            )}
            ${row("Check-in Date", `${escapeHtml(checkInDisplay)} <span style="color:#6e5e50;font-size:12.5px;">(${escapeHtml(data.checkIn)})</span>`)}
            ${row("Check-out Date", `${escapeHtml(checkOutDisplay)} <span style="color:#6e5e50;font-size:12.5px;">(${escapeHtml(data.checkOut)})</span>`)}
            ${row("Stay Duration", `${nights} ${nights === 1 ? "night" : "nights"}`)}
            ${row("Number of Guests", escapeHtml(guestSummary))}
            ${row("Room Preference", escapeHtml(data.roomPreference))}
            ${row(
              "Additional Message",
              safeMessage
                ? escapeHtml(safeMessage).replace(/\n/g, "<br />")
                : '<span style="color:#8a7b6e;font-weight:400;">None provided</span>'
            )}
            ${row("Submitted (IST)", escapeHtml(submittedAtIst))}
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 26px;background:#f5ebe0;border-top:1px solid #e6dacc;font-size:12px;color:#6b5c4f;line-height:1.5;">
          Sent securely from <a href="${CANONICAL_PRODUCTION_URL}/" style="color:#2b1b12;font-weight:600;text-decoration:none;">www.hotelfivearrowz.com</a> · ${escapeHtml(HOTEL_INFO.address)}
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
 * Dispatches the stay enquiry via Resend (transactional HTTPS API, recommended)
 * or an optional transactional SMTP relay configured via environment variables.
 * Never requires or exposes a Gmail account password.
 * Throws `EnquiryEmailError` if unconfigured or rejected by the email provider.
 */
export async function sendEnquiryEmail(
  data: BookingEnquiryInput
): Promise<EnquiryDeliveryResult> {
  const recipient = getRecipientEmail();
  const replyTo = sanitizeHeader(data.email);
  const { subject, text, html } = buildEnquiryEmailContent(data);

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const resendEndpoint =
    process.env.RESEND_API_BASE_URL?.trim() || "https://api.resend.com";
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPortRaw = process.env.SMTP_PORT?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  // Provider 1 (Primary): Resend Transactional Email API
  if (resendApiKey) {
    const sender = getSenderEmail("resend");
    let response: Response;
    try {
      response = await fetch(`${resendEndpoint.replace(/\/+$/, "")}/emails`, {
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
        signal: AbortSignal.timeout(10000),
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

  // Provider 2 (Optional fallback): Transactional SMTP relay (SES, Postmark, Brevo, etc.)
  if (smtpHost && smtpUser && smtpPass) {
    const sender = getSenderEmail("smtp");
    const port = Number.parseInt(smtpPortRaw || "587", 10);
    const secure = process.env.SMTP_SECURE === "true" || port === 465;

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
