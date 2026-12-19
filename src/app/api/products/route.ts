import { NextResponse, type NextRequest } from "next/server";
import {
  getAllProducts,
  getFeatured,
  getProductsByCategory,
} from "@/lib/products";
import { ProductCategorySchema } from "@/lib/schema";

const CACHE_CONTROL_HEADER =
  "public, s-maxage=3600, stale-while-revalidate=86400";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawCategory = searchParams.get("category");
  const featuredOnly = searchParams.get("featured") === "true";

  let products;

  if (rawCategory) {
    const parsedCategory = ProductCategorySchema.safeParse(rawCategory);
    if (!parsedCategory.success) {
      return NextResponse.json(
        { error: `Invalid category "${rawCategory}". Expected "Tops" or "Sweaters".` },
        { status: 400 },
      );
    }
    products = getProductsByCategory(parsedCategory.data);
    if (featuredOnly) {
      products = products.filter((product) => product.featured);
    }
  } else if (featuredOnly) {
    products = getFeatured();
  } else {
    products = getAllProducts();
  }

  return NextResponse.json(
    { products },
    {
      status: 200,
      headers: {
        "Cache-Control": CACHE_CONTROL_HEADER,
      },
    },
  );
}
