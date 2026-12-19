import { NextResponse } from "next/server";
import { z } from "zod";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/data/site";
import {
  checkRateLimit,
  rateLimitExceededResponse,
  readBoundedJson,
} from "@/lib/api-guard";
import { sendOrderSummaryEmail, type OrderEmailLine } from "@/lib/email";
import { formatLKR } from "@/lib/format";
import { getProductBySlug } from "@/lib/products";
import { ProductSizeSchema } from "@/lib/schema";

const OrderItemInputSchema = z
  .object({
    slug: z.string().trim().min(1, "Product slug is required."),
    size: ProductSizeSchema,
    qty: z
      .number()
      .int("Quantity must be a whole number.")
      .min(1, "Quantity must be at least 1.")
      .max(9, "Quantity cannot exceed 9 per item."),
  })
  .strict();

const OrderRequestSchema = z
  .object({
    items: z
      .array(OrderItemInputSchema)
      .min(1, "Your bag must contain at least one item.")
      .max(20, "An order can include at most 20 line items."),
    customerName: z
      .string()
      .trim()
      .max(100, "Customer name must be 100 characters or fewer.")
      .optional()
      .default(""),
    note: z
      .string()
      .trim()
      .max(1000, "Order note must be 1,000 characters or fewer.")
      .optional()
      .default(""),
  })
  .strict();

export async function POST(request: Request) {
  const rate = checkRateLimit(request, "order", 5, 60_000);
  if (!rate.allowed) {
    return rateLimitExceededResponse(rate.retryAfterSec);
  }

  const bodyResult = await readBoundedJson(request);
  if (!bodyResult.ok) {
    return bodyResult.response;
  }

  const parsed = OrderRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Invalid order details.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const { items, customerName, note } = parsed.data;
  const resolvedLines: OrderEmailLine[] = [];
  let total = 0;

  for (const item of items) {
    const product = getProductBySlug(item.slug);
    if (!product) {
      return NextResponse.json(
        { error: `Unknown product "${item.slug}". Please refresh your bag.` },
        { status: 400 },
      );
    }

    if (product.status === "sold-out") {
      return NextResponse.json(
        {
          error: `"${product.name}" is currently sold out. Please remove it from your bag before ordering.`,
        },
        { status: 409 },
      );
    }

    if (!product.sizes.includes(item.size)) {
      return NextResponse.json(
        {
          error: `Size "${item.size}" is not available for "${product.name}".`,
        },
        { status: 400 },
      );
    }

    const lineTotal = product.price * item.qty;
    total += lineTotal;
    resolvedLines.push({
      name: product.name,
      slug: product.slug,
      size: item.size,
      qty: item.qty,
      unitPrice: product.price,
      lineTotal,
    });
  }

  const itemSummary = resolvedLines
    .map(
      (line) =>
        `• ${line.name} (size ${line.size}) x ${line.qty} = ${formatLKR(line.lineTotal)}`,
    )
    .join("\n");

  const whatsappMessage = [
    `Hello ${SITE_CONFIG.brandName}! I would like to order:`,
    itemSummary,
    "",
    `Total: ${formatLKR(total)}`,
    customerName ? `Name: ${customerName}` : null,
    note ? `Note: ${note}` : null,
    "",
    "Please confirm availability and delivery.",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

  const emailResult = await sendOrderSummaryEmail({
    customerName: customerName || undefined,
    note: note || undefined,
    lines: resolvedLines,
    total,
    whatsappMessage,
  });

  if (!emailResult.sent) {
    console.warn(
      `[POST /api/order] Email notification skipped/failed: ${emailResult.error}`,
    );
  }

  return NextResponse.json(
    {
      ok: true,
      items: resolvedLines,
      total,
      whatsappMessage,
      whatsappUrl,
      emailSent: emailResult.sent,
    },
    { status: 200 },
  );
}
