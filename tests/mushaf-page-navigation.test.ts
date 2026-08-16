import { describe, expect, it } from "vitest";

import { resolveMushafSwipePage } from "../lib/mushaf-page-navigation";

describe("تقليب صفحات المصحف بالسحب", () => {
  it("ينتقل إلى الصفحة التالية عند السحب لليسار", () => {
    expect(resolveMushafSwipePage(100, -80, 0)).toBe(101);
  });

  it("يعود إلى الصفحة السابقة عند السحب لليمين", () => {
    expect(resolveMushafSwipePage(100, 80, 0)).toBe(99);
  });

  it("يحافظ على الصفحة عند سحب قصير وغير سريع ويحترم حدود المصحف", () => {
    expect(resolveMushafSwipePage(100, 20, 100)).toBe(100);
    expect(resolveMushafSwipePage(1, 120, 0)).toBe(1);
    expect(resolveMushafSwipePage(604, -120, 0)).toBe(604);
  });
});
