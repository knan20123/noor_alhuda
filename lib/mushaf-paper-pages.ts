const TOTAL_MUSHAF_PAGES = 604;
const PAPER_PAGE_BASE_URL = "https://raw.githubusercontent.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG/main/SVG%20V1.01";

export function getMushafPaperPageUri(page: number): string {
  const safePage = Math.max(1, Math.min(TOTAL_MUSHAF_PAGES, Math.trunc(page)));
  return `${PAPER_PAGE_BASE_URL}/${String(safePage).padStart(3, "0")}.svg`;
}

export function getMushafPaperPageLabel(page: number): string {
  const safePage = Math.max(1, Math.min(TOTAL_MUSHAF_PAGES, Math.trunc(page)));
  return `صفحة المصحف الورقية ${safePage}`;
}
