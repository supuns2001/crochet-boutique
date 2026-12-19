import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT_DIR = process.cwd();
const DEFAULT_TARGET_DIR = path.join(ROOT_DIR, "public", "images");
const MAX_WIDTH = 1600;
const WEBP_QUALITY = 82;
const RASTER_EXTS = new Set([".jpg", ".jpeg", ".png"]);

function parseArgs(argv) {
  let targetDir = DEFAULT_TARGET_DIR;
  let dryRun = false;
  let deleteOriginals = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--delete-originals") {
      deleteOriginals = true;
    } else if (arg === "--dir" && argv[i + 1]) {
      targetDir = path.resolve(ROOT_DIR, argv[i + 1]);
      i += 1;
    }
  }

  return { targetDir, dryRun, deleteOriginals };
}

function walkRasterImages(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkRasterImages(fullPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (RASTER_EXTS.has(ext)) {
        results.push(fullPath);
      }
    }
  }

  return results;
}

function formatBytes(bytes) {
  const abs = Math.abs(bytes);
  const sign = bytes < 0 ? "-" : "";
  if (abs < 1024) return `${sign}${abs} B`;
  if (abs < 1024 * 1024) return `${sign}${(abs / 1024).toFixed(1)} KB`;
  return `${sign}${(abs / (1024 * 1024)).toFixed(2)} MB`;
}

async function main() {
  const { targetDir, dryRun, deleteOriginals } = parseArgs(process.argv.slice(2));
  const files = walkRasterImages(targetDir);

  if (files.length === 0) {
    console.log(
      `No JPG or PNG files found in ${path.relative(ROOT_DIR, targetDir) || targetDir}.`,
    );
    return;
  }

  console.log(
    `${dryRun ? "[Dry run] " : ""}Optimizing ${files.length} image(s) in ${path.relative(ROOT_DIR, targetDir) || targetDir}...\n`,
  );

  let totalOriginalBytes = 0;
  let totalWebpBytes = 0;

  for (const filePath of files) {
    const originalBytes = fs.statSync(filePath).size;
    const ext = path.extname(filePath);
    const destPath = `${filePath.slice(0, -ext.length)}.webp`;
    const relSrc = path.relative(ROOT_DIR, filePath);
    const relDest = path.relative(ROOT_DIR, destPath);

    const pipeline = sharp(filePath)
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY });

    let webpBytes;
    if (dryRun) {
      const buffer = await pipeline.toBuffer();
      webpBytes = buffer.byteLength;
    } else {
      const info = await pipeline.toFile(destPath);
      webpBytes = info.size;
      if (deleteOriginals) {
        fs.unlinkSync(filePath);
      }
    }

    totalOriginalBytes += originalBytes;
    totalWebpBytes += webpBytes;

    const savedBytes = originalBytes - webpBytes;
    const savedPct =
      originalBytes > 0 ? ((savedBytes / originalBytes) * 100).toFixed(1) : "0.0";

    console.log(
      `  ${relSrc} -> ${relDest} | ${formatBytes(originalBytes)} -> ${formatBytes(webpBytes)} (saved ${formatBytes(savedBytes)}, ${savedPct}%)`,
    );
  }

  const totalSaved = totalOriginalBytes - totalWebpBytes;
  const totalSavedPct =
    totalOriginalBytes > 0
      ? ((totalSaved / totalOriginalBytes) * 100).toFixed(1)
      : "0.0";

  console.log("\nSummary:");
  console.log(`  Files converted: ${files.length}`);
  console.log(`  Original total:  ${formatBytes(totalOriginalBytes)}`);
  console.log(`  WebP total:      ${formatBytes(totalWebpBytes)}`);
  console.log(
    `  Size saved:      ${formatBytes(totalSaved)} (${totalSavedPct}%)`,
  );
  if (!dryRun && !deleteOriginals) {
    console.log(
      "  Originals kept in place so existing paths stay valid (pass --delete-originals to remove them).",
    );
  }
}

main().catch((error) => {
  console.error(
    `Image optimization failed: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
});
