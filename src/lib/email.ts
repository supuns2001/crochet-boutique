import "server-only";

import { Resend } from "resend";
import { SITE_CONFIG } from "@/data/site";
import { formatLKR } from "@/lib/format";

const DEFAULT_FROM_ADDRESS = `${SITE_CONFIG.brandName} <onboarding@resend.dev>`;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getResendConfig():
  | { ok: true; client: Resend; to: string; from: string }
  | { ok: false; reason: string } {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ORDER_EMAIL_TO?.trim();

  if (!apiKey || !to) {
    return {
      ok: false,
      reason: "Email service is not configured (missing RESEND_API_KEY or ORDER_EMAIL_TO).",
    };
  }

  return {
    ok: true,
    client: new Resend(apiKey),
    to,
    from: DEFAULT_FROM_ADDRESS,
  };
}

export interface OrderEmailLine {
  name: string;
  slug: string;
  size: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderEmailPayload {
  customerName?: string;
  note?: string;
  lines: OrderEmailLine[];
  total: number;
  whatsappMessage: string;
}

export async function sendOrderSummaryEmail(
  payload: OrderEmailPayload,
): Promise<{ sent: boolean; error?: string }> {
  const config = getResendConfig();
  if (!config.ok) {
    return { sent: false, error: config.reason };
  }

  const subjectName = payload.customerName
    ? ` from ${payload.customerName}`
    : "";
  const subject = `New crochet order${subjectName} (${formatLKR(payload.total)})`;

  const textLines = [
    `New order inquiry for ${SITE_CONFIG.brandName}`,
    payload.customerName ? `Customer: ${payload.customerName}` : null,
    "",
    "Items:",
    ...payload.lines.map(
      (line) =>
        `- ${line.name} (${line.slug}) | Size ${line.size} | Qty ${line.qty} x ${formatLKR(line.unitPrice)} = ${formatLKR(line.lineTotal)}`,
    ),
    "",
    `Total: ${formatLKR(payload.total)}`,
    payload.note ? `Note: ${payload.note}` : null,
    "",
    "WhatsApp message sent to customer:",
    payload.whatsappMessage,
  ].filter((line): line is string => line !== null);

  const htmlRows = payload.lines
    .map(
      (line) => `
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #E5D8C6;">
            <strong>${escapeHtml(line.name)}</strong><br/>
            <span style="color:#7A6355;font-size:13px;">Size ${escapeHtml(line.size)} · Qty ${line.qty}</span>
          </td>
          <td style="padding:8px 0;border-bottom:1px solid #E5D8C6;text-align:right;white-space:nowrap;">
            ${escapeHtml(formatLKR(line.lineTotal))}
          </td>
        </tr>`,
    )
    .join("");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#392820;background:#F8F4ED;padding:28px;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;padding:28px;border:1px solid #E5D8C6;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#8F4733;">New Order Inquiry</p>
        <h1 style="margin:0 0 18px;font-family:Georgia,serif;font-weight:400;font-size:28px;">${escapeHtml(SITE_CONFIG.wordmark)}</h1>
        ${
          payload.customerName
            ? `<p style="margin:0 0 16px;font-size:15px;"><strong>Customer:</strong> ${escapeHtml(payload.customerName)}</p>`
            : ""
        }
        <table style="width:100%;border-collapse:collapse;font-size:15px;">
          ${htmlRows}
          <tr>
            <td style="padding:14px 0 0;font-weight:600;">Total</td>
            <td style="padding:14px 0 0;text-align:right;font-weight:600;">${escapeHtml(formatLKR(payload.total))}</td>
          </tr>
        </table>
        ${
          payload.note
            ? `<p style="margin:18px 0 0;padding:12px;background:#F8F4ED;font-size:14px;"><strong>Note:</strong> ${escapeHtml(payload.note)}</p>`
            : ""
        }
      </div>
    </div>
  `;

  try {
    const { error } = await config.client.emails.send({
      from: config.from,
      to: config.to,
      subject,
      text: textLines.join("\n"),
      html,
    });

    if (error) {
      return { sent: false, error: error.message };
    }

    return { sent: true };
  } catch (error) {
    return {
      sent: false,
      error: error instanceof Error ? error.message : "Unknown email error",
    };
  }
}

export interface ContactEmailPayload {
  name: string;
  topic: string;
  message: string;
}

export async function sendContactEmail(
  payload: ContactEmailPayload,
): Promise<{ sent: boolean; error?: string }> {
  const config = getResendConfig();
  if (!config.ok) {
    return { sent: false, error: config.reason };
  }

  const subject = `[Contact · ${payload.topic}] ${payload.name}`;
  const text = [
    `New contact message for ${SITE_CONFIG.brandName}`,
    `Name: ${payload.name}`,
    `Topic: ${payload.topic}`,
    "",
    payload.message,
  ].join("\n");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#392820;background:#F8F4ED;padding:28px;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;padding:28px;border:1px solid #E5D8C6;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#8F4733;">Contact Form · ${escapeHtml(payload.topic)}</p>
        <h1 style="margin:0 0 18px;font-family:Georgia,serif;font-weight:400;font-size:28px;">Message from ${escapeHtml(payload.name)}</h1>
        <p style="margin:0;white-space:pre-wrap;font-size:15px;line-height:1.7;color:#5B463B;">${escapeHtml(payload.message)}</p>
      </div>
    </div>
  `;

  try {
    const { error } = await config.client.emails.send({
      from: config.from,
      to: config.to,
      subject,
      text,
      html,
    });

    if (error) {
      return { sent: false, error: error.message };
    }

    return { sent: true };
  } catch (error) {
    return {
      sent: false,
      error: error instanceof Error ? error.message : "Unknown email error",
    };
  }
}
