export const MUSHAF_PAPER_PAGE_COUNT = 604;
export const ESTIMATED_MUSHAF_PAPER_PACKAGE_BYTES = 380 * 1024 * 1024;

export function getPaperPageFilename(page: number): string {
  const safePage = Math.max(1, Math.min(MUSHAF_PAPER_PAGE_COUNT, Math.trunc(page)));
  return `page-${String(safePage).padStart(3, "0")}.svg`;
}

export function getMushafDownloadProgressLabel(downloadedPages: number): string {
  const safeDownloadedPages = Math.max(0, Math.min(MUSHAF_PAPER_PAGE_COUNT, Math.trunc(downloadedPages)));
  return `${safeDownloadedPages} من ${MUSHAF_PAPER_PAGE_COUNT} صفحة`;
}
