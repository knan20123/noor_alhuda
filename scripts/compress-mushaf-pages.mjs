import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const projectRoot = new URL("..", import.meta.url).pathname;
const sourceDir = process.env.MUSHAF_SOURCE_DIR ?? join(projectRoot, "assets", "mushaf-pages");
const targetDir = process.env.MUSHAF_TARGET_DIR ?? join(projectRoot, "assets", "mushaf-pages-webp");
mkdirSync(targetDir, { recursive: true });

for (let page = 1; page <= 604; page += 1) {
  const fileName = String(page).padStart(3, "0");
  const source = join(sourceDir, `${fileName}.svg`);
  const target = join(targetDir, `${fileName}.webp`);
  const temporaryPng = join(targetDir, `${fileName}.tmp.png`);
  if (existsSync(target)) continue;

  const render = spawnSync("rsvg-convert", ["-w", "1080", "-b", "#FCF2E3", "-o", temporaryPng, source], { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
  if (render.status !== 0) throw new Error(`تعذر تحويل الصفحة ${fileName} إلى صورة.`);

  const compress = spawnSync("cwebp", ["-quiet", "-q", "85", "-m", "6", temporaryPng, "-o", target], { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
  rmSync(temporaryPng, { force: true });
  if (compress.status !== 0) throw new Error(`تعذر ضغط الصفحة ${fileName}.`);
  if (page % 50 === 0 || page === 604) console.log(`تم ضغط ${page}/604 صفحة`);
}

const pageCount = readdirSync(targetDir).filter((file) => file.endsWith(".webp")).length;
if (pageCount !== 604) throw new Error(`اكتمل الضغط بعدد غير صحيح من الصفحات: ${pageCount}`);
console.log("اكتمل ضغط 604 صفحة مصحف إلى WebP.");
