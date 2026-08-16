import { describe, expect, it } from "vitest";

import { MUSHAF_PAPER_ASPECT_RATIO, getMushafPaperViewport } from "../lib/mushaf-paper-viewport";

describe("أبعاد صفحة المصحف للشاشات الحديثة", () => {
  it("تملأ ارتفاع هاتف طويل مع الحفاظ على نسبة المصحف الورقي", () => {
    const paper = getMushafPaperViewport(393, 852);
    expect(paper.height).toBe(852);
    expect(paper.width).toBeCloseTo(852 * MUSHAF_PAPER_ASPECT_RATIO, 3);
  });

  it("تملأ عرض هاتف بنسبة 20:9 عندما يطابق عرض المصحف", () => {
    expect(getMushafPaperViewport(360, 800)).toEqual({ width: 360, height: 800 });
  });
});
