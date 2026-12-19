import fs from "node:fs";
import path from "node:path";
import { stdin as input, stdout as output } from "node:process";
import readline from "node:readline/promises";
import sharp from "sharp";
import { parseProducts } from "../src/lib/schema.ts";

const ROOT_DIR = process.cwd();
const PRODUCTS_PATH = path.join(ROOT_DIR, "data", "products.json");
const VALID_CATEGORIES = ["Tops", "Sweaters"];
const VALID_SIZES = ["XS", "S", "M", "L", "XL"];
const MAX_IMAGE_WIDTH = 1600;
const WEBP_QUALITY = 84;

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function makeUniqueSlug(baseSlug, existingProducts) {
  const usedSlugs = new Set(existingProducts.map((p) => p.slug));
  const usedIds = new Set(existingProducts.map((p) => p.id));

  if (!usedSlugs.has(baseSlug) && !usedIds.has(baseSlug)) {
    return baseSlug;
  }

  let suffix = 2;
  while (
    usedSlugs.has(`${baseSlug}-${suffix}`) ||
    usedIds.has(`${baseSlug}-${suffix}`)
  ) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

function stripQuotes(rawPath) {
  const trimmed = rawPath.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function askRequired(rl, promptText) {
  while (true) {
    const answer = (await rl.question(promptText)).trim();
    if (answer.length > 0) return answer;
    console.log("  Please enter a value.");
  }
}

async function askCategory(rl) {
  while (true) {
    const raw = (
      await rl.question(`Category (${VALID_CATEGORIES.join(" / ")}): `)
    ).trim();
    const match = VALID_CATEGORIES.find(
      (cat) => cat.toLowerCase() === raw.toLowerCase(),
    );
    if (match) return match;
    console.log(`  Please choose one of: ${VALID_CATEGORIES.join(", ")}.`);
  }
}

async function askPrice(rl) {
  while (true) {
    const raw = (await rl.question("Price in LKR (e.g. 14500): ")).trim();
    const cleaned = raw.replace(/^lkr\s*/i, "").replace(/,/g, "");
    const value = Number(cleaned);
    if (Number.isInteger(value) && value > 0) {
      return value;
    }
    console.log("  Please enter a positive whole number in LKR.");
  }
}

async function askSizes(rl) {
  while (true) {
    const raw = (
      await rl.question(`Sizes (default: ${VALID_SIZES.join(", ")}): `)
    ).trim();
    if (!raw) return [...VALID_SIZES];

    const tokens = raw
      .split(/[\s,]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    const unique = [...new Set(tokens)];
    const invalid = unique.filter((s) => !VALID_SIZES.includes(s));

    if (unique.length > 0 && invalid.length === 0) {
      return unique;
    }
    console.log(
      `  Invalid size(s): ${invalid.join(", ") || "(none)"}. Allowed: ${VALID_SIZES.join(", ")}.`,
    );
  }
}

async function askFeatured(rl) {
  const raw = (await rl.question("Featured on Home? (Y/n): ")).trim();
  if (!raw) return true;
  return !/^n(o)?$/i.test(raw);
}

async function askImagePath(rl, promptText, required) {
  while (true) {
    const raw = stripQuotes(await rl.question(promptText));
    if (!raw) {
      if (!required) return null;
      console.log("  Please provide an image file path.");
      continue;
    }

    const resolved = path.resolve(ROOT_DIR, raw);
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
      console.log(`  File not found: ${resolved}`);
      continue;
    }

    return resolved;
  }
}

async function convertToWebp(sourcePath, destPath) {
  const originalBytes = fs.statSync(sourcePath).size;
  const info = await sharp(sourcePath)
    .rotate()
    .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toFile(destPath);

  return {
    originalBytes,
    webpBytes: info.size,
    width: info.width,
    height: info.height,
  };
}

function createPrompter() {
  if (input.isTTY) {
    const rl = readline.createInterface({ input, output });
    return {
      question: (promptText) => rl.question(promptText),
      close: () => rl.close(),
    };
  }

  const lines = fs.readFileSync(0, "utf8").split(/\r?\n/);
  let cursor = 0;

  return {
    question: async (promptText) => {
      output.write(promptText);
      if (cursor >= lines.length) {
        throw new Error("Unexpected end of input while prompting for product details.");
      }
      const line = lines[cursor];
      cursor += 1;
      output.write(`${line}\n`);
      return line;
    },
    close: () => {},
  };
}

async function main() {
  const rawJson = fs.readFileSync(PRODUCTS_PATH, "utf8");
  const existingProducts = parseProducts(JSON.parse(rawJson), "data/products.json");

  console.log("\nAdd a new product to Crochet Boutique\n");

  const rl = createPrompter();
  try {
    const name = await askRequired(rl, "Product name: ");
    const baseSlug = slugify(name);
    if (!baseSlug) {
      throw new Error("Could not generate a valid URL slug from the product name.");
    }
    const slug = makeUniqueSlug(baseSlug, existingProducts);
    console.log(`  Generated slug: ${slug}`);

    const category = await askCategory(rl);
    const price = await askPrice(rl);
    const color = await askRequired(rl, "Colour (e.g. Terracotta): ");
    const description = await askRequired(rl, "Short description: ");
    const sizes = await askSizes(rl);
    const featured = await askFeatured(rl);

    const cutoutSource = await askImagePath(
      rl,
      "Cutout image path (required): ",
      true,
    );
    const defaultCutoutAlt = `${name} handmade crochet ${
      category === "Tops" ? "top" : "sweater"
    } cutout in ${color.toLowerCase()}`;
    const cutoutAltInput = (
      await rl.question(`Cutout alt text (Enter for default): `)
    ).trim();
    const cutoutAlt = cutoutAltInput || defaultCutoutAlt;

    const modelSource = await askImagePath(
      rl,
      "Model photo path (optional, press Enter to skip): ",
      false,
    );
    let modelAlt = "";
    if (modelSource) {
      const defaultModelAlt = `Woman wearing the ${name}`;
      const modelAltInput = (
        await rl.question(`Model alt text (Enter for default): `)
      ).trim();
      modelAlt = modelAltInput || defaultModelAlt;
    }

    const nextSortOrder =
      existingProducts.reduce(
        (max, product) => Math.max(max, product.sortOrder),
        0,
      ) + 1;
    const createdAt = new Date().toISOString().slice(0, 10);

    const productImageDir = path.join(
      ROOT_DIR,
      "public",
      "images",
      "products",
      slug,
    );
    fs.mkdirSync(productImageDir, { recursive: true });

    const writtenImages = [];
    const productImages = [];

    const cutoutDest = path.join(productImageDir, "cutout.webp");
    const cutoutStats = await convertToWebp(cutoutSource, cutoutDest);
    writtenImages.push({
      relPath: path.relative(ROOT_DIR, cutoutDest),
      ...cutoutStats,
    });
    productImages.push({
      role: "cutout",
      src: `/images/products/${slug}/cutout.webp`,
      alt: cutoutAlt,
    });

    if (modelSource) {
      const modelDest = path.join(productImageDir, "model.webp");
      const modelStats = await convertToWebp(modelSource, modelDest);
      writtenImages.push({
        relPath: path.relative(ROOT_DIR, modelDest),
        ...modelStats,
      });
      productImages.push({
        role: "model",
        src: `/images/products/${slug}/model.webp`,
        alt: modelAlt,
      });
    }

    const newProduct = {
      id: slug,
      slug,
      name,
      price,
      category,
      color,
      description,
      sizes,
      images: productImages,
      status: "available",
      featured,
      sortOrder: nextSortOrder,
      createdAt,
    };

    const updatedProducts = [...existingProducts, newProduct];
    const validated = parseProducts(updatedProducts, "data/products.json");

    fs.writeFileSync(
      PRODUCTS_PATH,
      `${JSON.stringify(validated, null, 2)}\n`,
      "utf8",
    );

    // Re-read from disk and validate to be certain the saved file passes schema checks
    const saved = parseProducts(
      JSON.parse(fs.readFileSync(PRODUCTS_PATH, "utf8")),
      "data/products.json",
    );

    console.log("\nDone! Summary of changes:");
    console.log(`  Product:    ${newProduct.name} (${newProduct.category})`);
    console.log(`  Slug / ID:  ${newProduct.slug}`);
    console.log(`  Price:      LKR ${newProduct.price.toLocaleString("en-US")}`);
    console.log(`  Sort order: ${newProduct.sortOrder}`);
    console.log(`  Created at: ${newProduct.createdAt}`);
    console.log("  Images created (WebP, max width 1600px):");
    for (const img of writtenImages) {
      const savedPct =
        img.originalBytes > 0
          ? Math.round((1 - img.webpBytes / img.originalBytes) * 100)
          : 0;
      console.log(
        `    - ${img.relPath} (${img.width}x${img.height}, ${formatBytes(img.originalBytes)} -> ${formatBytes(img.webpBytes)}, ${savedPct}% smaller)`,
      );
    }
    console.log(
      `  Updated:    data/products.json (schema valid: ${saved.length} products total)`,
    );
    console.log(`  Preview:    /shop/${newProduct.slug}\n`);
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error(
    `\nFailed to add product: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
});
