import { writeFileSync } from "node:fs";
import { join } from "node:path";

const projectRoot = new URL("..", import.meta.url).pathname;
const outputPath = join(projectRoot, "lib", "mushaf-paper-bundled-assets.ts");
const imports = Array.from({ length: 604 }, (_, index) => {
  const page = index + 1;
  const asset = String(page).padStart(3, "0");
  return `  ${page}: require("../assets/mushaf-pages-webp/${asset}.webp"),`;
}).join("\n");

const content = `// تم توليد هذا الملف من صفحات المصحف المحلية المضغوطة.\n\nexport const BUNDLED_MUSHAF_PAPER_PAGES: Record<number, number> = {\n${imports}\n};\n\nexport function getBundledMushafPaperPage(page: number): number {\n  const safePage = Math.max(1, Math.min(604, Math.trunc(page)));\n  return BUNDLED_MUSHAF_PAPER_PAGES[safePage];\n}\n`;
writeFileSync(outputPath, content, "utf8");
