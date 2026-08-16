import { describe, expect, it } from "vitest";

import { duaCategories, tasbihPresets } from "../lib/islamic-data";

describe("محتوى العبادة المضمن", () => {
  it("يوفر تصنيفات واسعة للأدعية", () => {
    expect(duaCategories).toHaveLength(13);
    expect(duaCategories.flatMap((category) => category.items)).toHaveLength(52);
    expect(duaCategories.map((category) => category.id)).toEqual(expect.arrayContaining(["sleep", "home", "food", "relief", "prophets"]));
  });

  it("يوفر صيغ تسبيح متنوعة بأهداف جاهزة", () => {
    expect(tasbihPresets).toHaveLength(10);
    expect(tasbihPresets.map((preset) => preset.text)).toEqual(expect.arrayContaining(["أستغفر الله", "اللهم صل على محمد", "سبحان الله وبحمده"]));
    expect(tasbihPresets.every((preset) => preset.goal > 0)).toBe(true);
  });
});
