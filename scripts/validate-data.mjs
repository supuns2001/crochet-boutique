import fs from "node:fs";
import path from "node:path";
import { parseProducts } from "../src/lib/schema.ts";

const rootDir = process.cwd();
const productsPath = path.join(rootDir, "data", "products.json");

let rawJson;
try {
  rawJson = fs.readFileSync(productsPath, "utf8");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to read data/products.json: ${message}`);
  process.exit(1);
}

let parsed;
try {
  parsed = JSON.parse(rawJson);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Invalid JSON syntax in data/products.json: ${message}`);
  process.exit(1);
}

try {
  const products = parseProducts(parsed, "data/products.json");

  const missingAssets = [];
  for (const product of products) {
    for (const image of product.images) {
      const assetPath = path.join(rootDir, "public", image.src.slice(1));
      if (!fs.existsSync(assetPath)) {
        missingAssets.push(
          `  - Product "${product.name}" (${product.slug}) -> image "${image.src}" not found in public/`,
        );
      }
    }
  }

  if (missingAssets.length > 0) {
    throw new Error(
      `Missing image assets referenced in data/products.json:\n${missingAssets.join("\n")}`,
    );
  }

  console.log(
    `Validated ${products.length} products in data/products.json successfully.`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
