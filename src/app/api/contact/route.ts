import { NextResponse } from "next/server";
import { z } from "zod";
import { CONTACT_TOPICS } from "@/data/site";
import {
  checkRateLimit,
  rateLimitExceededResponse,
  readBoundedJson,
} from "@/lib/api-guard";
import { sendContactEmail } from "@/lib/email";

const ContactRequestSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter at least 2 characters.")
      .max(100, "Name must be 100 characters or fewer."),
    topic: z.enum(CONTACT_TOPICS, "Please choose a valid topic."),
    message: z
      .string()
      .trim()
      .min(10, "Please add a little more detail (at least 10 characters).")
      .max(2000, "Message must be 2,000 characters or fewer."),
    website: z.string().max(200).optional().default(""),
  })
  .strict();

export async function POST(request: Request) {
  const rate = checkRateLimit(request, "contact", 5, 60_000);
  if (!rate.allowed) {
    return rateLimitExceededResponse(rate.retryAfterSec);
  }

  const bodyResult = await readBoundedJson(request);
  if (!bodyResult.ok) {
    return bodyResult.response;
  }

  const parsed = ContactRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<"name" | "topic" | "message", string>> =
      {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (
        (field === "name" || field === "topic" || field === "message") &&
        !fieldErrors[field]
      ) {
        fieldErrors[field] = issue.message;
      }
    }

    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Please check the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 },
    );
  }

  const { name, topic, message, website } = parsed.data;

  // Honeypot triggered — silently accept without emailing
  if (website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        message: "Thank you — your message has been received.",
      },
      { status: 200 },
    );
  }

  const emailResult = await sendContactEmail({ name, topic, message });
  if (!emailResult.sent) {
    console.warn(`[POST /api/contact] Email failed: ${emailResult.error}`);
    return NextResponse.json(
      {
        error:
          "We could not deliver your message by email right now. Please try again in a moment or message us directly on WhatsApp.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      message: "Message sent! Thank you — we will reply to you personally soon.",
    },
    { status: 200 },
  );
}
