import { NextResponse } from "next/server";
import { getProductBySlug } from "@/lib/products";

const CACHE_CONTROL_HEADER =
  "public, s-maxage=3600, stale-while-revalidate=86400";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const product = getProductBySlug(slug);

  if (!product) {
    return NextResponse.json(
      { error: `Product "${slug}" not found.` },
      { status: 404 },
    );
  }

  return NextResponse.json(
    { product },
    {
      status: 200,
      headers: {
        "Cache-Control": CACHE_CONTROL_HEADER,
      },
    },
  );
}
