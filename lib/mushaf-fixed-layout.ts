import fixedMushafLayout from "../data/mushaf-fixed-lines.json";

export type MushafFixedLineType = "text" | "surah-header" | "basmala";

export type MushafFixedLine = {
  line: number;
  type: MushafFixedLineType;
  text: string;
  glyphs?: string;
  verseRange: string;
  surah: string;
};

export type MushafFixedPage = {
  page: number;
  lines: MushafFixedLine[];
};

const pages = (fixedMushafLayout as { pages: MushafFixedPage[] }).pages;

export function getMushafFixedPage(pageNumber: number): MushafFixedPage {
  const safePage = Math.max(1, Math.min(604, Math.round(pageNumber)));
  return pages.find((page) => page.page === safePage) ?? pages[0];
}

export function getFixedPageLineCount(pageNumber: number): number {
  return getMushafFixedPage(pageNumber).lines.length;
}
