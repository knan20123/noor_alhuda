import { describe, expect, it } from "vitest";

import { getMushafPaperPageLabel, getMushafPaperPageUri } from "../lib/mushaf-paper-pages";

describe("صفحات المصحف الورقية", () => {
  it("ينشئ رابط SVG مرقماً لكل صفحة من صفحات المصحف", () => {
    expect(getMushafPaperPageUri(1)).toContain("/001.svg");
    expect(getMushafPaperPageUri(604)).toContain("/604.svg");
  });

  it("يحمي الرابط والوسم من أرقام الصفحات غير الصالحة", () => {
    expect(getMushafPaperPageUri(0)).toContain("/001.svg");
    expect(getMushafPaperPageLabel(999)).toBe("صفحة المصحف الورقية 604");
  });
});
