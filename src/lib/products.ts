import "server-only";

import fs from "node:fs";
import path from "node:path";
import type {
  HomeProductCardItem,
  InteractiveProductItem,
  Product,
  ProductCategory,
  ProductMediaRef,
} from "@/lib/product-types";
import { parseProducts } from "@/lib/schema";

const PRODUCTS_FILE_PATH = path.join(process.cwd(), "data", "products.json");

let cachedProducts: Product[] | null = null;

function loadProducts(): Product[] {
  if (cachedProducts !== null) {
    return cachedProducts;
  }

  let rawJson: string;
  try {
    rawJson = fs.readFileSync(PRODUCTS_FILE_PATH, "utf8");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Failed to read data/products.json at ${PRODUCTS_FILE_PATH}: ${message}`,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid JSON syntax in data/products.json: ${message}`);
  }

  const validated = parseProducts(parsed, "data/products.json");
  cachedProducts = validated.slice().sort((a, b) => a.sortOrder - b.sortOrder);
  return cachedProducts;
}

export function getAllProducts(): Product[] {
  return loadProducts().slice();
}

export function getProductBySlug(slug: string): Product | undefined {
  return loadProducts().find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return loadProducts().find((product) => product.id === id);
}

export function getProductsByCategory(category: ProductCategory): Product[] {
  return loadProducts().filter((product) => product.category === category);
}

export function getFeatured(): Product[] {
  return loadProducts().filter((product) => product.featured);
}

export function getProductImages(product: Product): {
  cutout: ProductMediaRef;
  model?: ProductMediaRef;
} {
  const cutoutImage =
    product.images.find((image) => image.role === "cutout") ??
    product.images[0];
  const modelImage = product.images.find((image) => image.role === "model");

  return {
    cutout: { src: cutoutImage.src, alt: cutoutImage.alt },
    model: modelImage
      ? { src: modelImage.src, alt: modelImage.alt }
      : undefined,
  };
}

export function toHomeProductCard(product: Product): HomeProductCardItem {
  const { cutout, model } = getProductImages(product);
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    status: product.status,
    cutout,
    model,
  };
}

export function toInteractiveProduct(product: Product): InteractiveProductItem {
  const { cutout, model } = getProductImages(product);
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    category: product.category,
    color: product.color,
    description: product.description,
    sizes: product.sizes,
    status: product.status,
    cutout,
    model,
  };
}
