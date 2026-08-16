import { describe, expect, it } from "vitest";

import { MUSHAF_PAPER_PAGE_COUNT, getMushafDownloadProgressLabel, getPaperPageFilename } from "../lib/mushaf-paper-downloads-core";

describe("إدارة تنزيل صفحات المصحف الورقية", () => {
  it("ينشئ أسماء ثابتة لملفات الصفحات", () => {
    expect(getPaperPageFilename(1)).toBe("page-001.svg");
    expect(getPaperPageFilename(604)).toBe("page-604.svg");
  });

  it("يعرض تقدماً مضبوطاً ضمن عدد صفحات المصحف", () => {
    expect(MUSHAF_PAPER_PAGE_COUNT).toBe(604);
    expect(getMushafDownloadProgressLabel(12)).toBe("12 من 604 صفحة");
    expect(getMushafDownloadProgressLabel(999)).toBe("604 من 604 صفحة");
  });
});
