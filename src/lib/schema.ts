import { z } from "zod";

export const ProductCategorySchema = z.enum(["Tops", "Sweaters"]);
export const ProductSizeSchema = z.enum(["XS", "S", "M", "L", "XL"]);
export const ProductStatusSchema = z.enum(["available", "sold-out"]);
export const ProductImageRoleSchema = z.enum(["cutout", "model"]);

export const ProductImageSchema = z.object({
  role: ProductImageRoleSchema,
  src: z
    .string()
    .min(1, "Image src is required")
    .startsWith("/", "Image src must be a root-relative path starting with '/'"),
  alt: z.string().min(1, "Image alt text is required"),
});

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$/;

export const ProductSchema = z
  .object({
    id: z
      .string()
      .min(1, "Product id is required")
      .regex(/^[a-z0-9-]+$/, "Product id must be lowercase alphanumeric with hyphens"),
    slug: z
      .string()
      .min(1, "Product slug is required")
      .regex(/^[a-z0-9-]+$/, "Product slug must be lowercase alphanumeric with hyphens"),
    name: z.string().min(1, "Product name is required"),
    price: z
      .number()
      .int("Price must be a whole integer in LKR")
      .positive("Price must be greater than 0"),
    category: ProductCategorySchema,
    color: z.string().min(1, "Product color is required"),
    description: z.string().min(1, "Product description is required"),
    sizes: z.array(ProductSizeSchema).min(1, "At least one size is required"),
    images: z
      .array(ProductImageSchema)
      .min(1, "At least one product image is required")
      .refine(
        (images) => images.some((image) => image.role === "cutout"),
        "Images must include at least one image with role 'cutout'",
      ),
    status: ProductStatusSchema,
    featured: z.boolean(),
    sortOrder: z.number().int("sortOrder must be an integer").nonnegative(),
    createdAt: z
      .string()
      .regex(ISO_DATE_RE, "createdAt must be an ISO date (YYYY-MM-DD or ISO-8601)")
      .refine(
        (value) => !Number.isNaN(Date.parse(value)),
        "createdAt must be a valid calendar date",
      ),
  })
  .strict();

export const ProductsFileSchema = z
  .array(ProductSchema)
  .min(1, "Products array must contain at least one product")
  .superRefine((products, ctx) => {
    const seenIds = new Map<string, number>();
    const seenSlugs = new Map<string, number>();

    products.forEach((product, index) => {
      if (seenIds.has(product.id)) {
        ctx.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate product id "${product.id}" (first seen at index ${seenIds.get(product.id)})`,
        });
      } else {
        seenIds.set(product.id, index);
      }

      if (seenSlugs.has(product.slug)) {
        ctx.addIssue({
          code: "custom",
          path: [index, "slug"],
          message: `Duplicate product slug "${product.slug}" (first seen at index ${seenSlugs.get(product.slug)})`,
        });
      } else {
        seenSlugs.set(product.slug, index);
      }
    });
  });

function describeProduct(rawList: unknown[], index: number): string {
  const entry = rawList[index];
  if (entry && typeof entry === "object") {
    const record = entry as Record<string, unknown>;
    const label =
      (typeof record.name === "string" && record.name.trim()) ||
      (typeof record.slug === "string" && record.slug.trim()) ||
      (typeof record.id === "string" && record.id.trim());
    if (label) {
      return `Product "${label}" (index ${index})`;
    }
  }
  return `Product at index ${index}`;
}

export type ValidatedProduct = z.infer<typeof ProductSchema>;

export function parseProducts(
  raw: unknown,
  sourceName = "data/products.json",
): ValidatedProduct[] {
  const result = ProductsFileSchema.safeParse(raw);
  if (result.success) {
    return result.data;
  }

  const rawList = Array.isArray(raw) ? raw : null;
  const details = result.error.issues.map((issue) => {
    if (rawList && typeof issue.path[0] === "number") {
      const productIndex = issue.path[0];
      const fieldPath = issue.path.slice(1).join(".") || "(root)";
      const productLabel = describeProduct(rawList, productIndex);
      return `  - ${productLabel} -> field "${fieldPath}": ${issue.message}`;
    }

    const fieldPath = issue.path.join(".") || "(root)";
    return `  - ${fieldPath}: ${issue.message}`;
  });

  throw new Error(
    `Invalid product data in ${sourceName}:\n${details.join("\n")}`,
  );
}
