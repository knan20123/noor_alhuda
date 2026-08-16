import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const sourceDirectory = "data/mushaf-layout";
const outputPath = "data/mushaf-fixed-lines.json";
const files = (await readdir(sourceDirectory)).filter((file) => /^page-\d{3}\.json$/.test(file)).sort();

const pages = await Promise.all(files.map(async (file) => {
  const raw = JSON.parse(await readFile(join(sourceDirectory, file), "utf8"));
  return {
    page: raw.page,
    lines: raw.lines.map((line) => ({
      line: line.line,
      type: line.type,
      text: line.text ?? "",
      glyphs: line.type === "text" ? (line.words ?? []).map((word) => word.qpcV1 ?? "").join(" ") : line.qpcV1 ?? "",
      verseRange: line.verseRange ?? "",
      surah: line.surah ?? "",
    })),
  };
}));

await writeFile(outputPath, JSON.stringify({ pages }));
console.log(`Wrote ${pages.length} fixed-layout pages to ${outputPath}`);
