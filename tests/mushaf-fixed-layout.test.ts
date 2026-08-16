import { describe, expect, it } from "vitest";

import { getFixedPageLineCount, getMushafFixedPage } from "../lib/mushaf-fixed-layout";

describe("مخطط صفحات المصحف الثابت", () => {
  it("يوفر الصفحة 591 بسطور نصية ثابتة", () => {
    const page = getMushafFixedPage(591);
    expect(page.page).toBe(591);
    expect(getFixedPageLineCount(591)).toBeGreaterThan(10);
    expect(page.lines.some((line) => line.type === "basmala")).toBe(true);
    expect(page.lines.some((line) => line.type === "text")).toBe(true);
  });

  it("يحصر رقم الصفحة ضمن المصحف ذي 604 صفحات", () => {
    expect(getMushafFixedPage(999).page).toBe(604);
    expect(getMushafFixedPage(0).page).toBe(1);
  });
});
