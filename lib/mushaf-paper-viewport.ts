export const MUSHAF_PAPER_ASPECT_RATIO = 1440 / 3200;

export function getMushafPaperViewport(viewportWidth: number, viewportHeight: number) {
  const safeWidth = Math.max(1, viewportWidth);
  const safeHeight = Math.max(1, viewportHeight);
  const height = Math.min(safeHeight, safeWidth / MUSHAF_PAPER_ASPECT_RATIO);
  return { width: height * MUSHAF_PAPER_ASPECT_RATIO, height };
}
