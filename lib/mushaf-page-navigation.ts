const TOTAL_MUSHAF_PAGES = 604;
const SWIPE_DISTANCE_THRESHOLD = 56;
const SWIPE_VELOCITY_THRESHOLD = 620;

export function resolveMushafSwipePage(currentPage: number, translationX: number, velocityX: number): number {
  const hasEnoughDistance = Math.abs(translationX) >= SWIPE_DISTANCE_THRESHOLD;
  const hasEnoughVelocity = Math.abs(velocityX) >= SWIPE_VELOCITY_THRESHOLD;
  if (!hasEnoughDistance && !hasEnoughVelocity) return currentPage;

  const direction = translationX !== 0 ? Math.sign(translationX) : Math.sign(velocityX);
  const nextPage = direction < 0 ? currentPage + 1 : currentPage - 1;
  return Math.max(1, Math.min(TOTAL_MUSHAF_PAGES, nextPage));
}
