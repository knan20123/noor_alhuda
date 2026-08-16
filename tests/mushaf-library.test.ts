import { describe, expect, it } from "vitest";

import { deleteNoteInLibrary, emptyMushafLibrary, toggleBookmarkInLibrary, upsertNoteInLibrary } from "../lib/mushaf-library-core";

describe("مكتبة المصحف الشخصية", () => {
  it("تضيف علامة الصفحة وتزيلها عند التكرار", () => {
    const marked = toggleBookmarkInLibrary(emptyMushafLibrary(), 42, "سورة يس", "2026-01-01");
    expect(marked.bookmarks).toHaveLength(1);
    expect(toggleBookmarkInLibrary(marked, 42, "سورة يس", "2026-01-02").bookmarks).toHaveLength(0);
  });

  it("تحفظ الملاحظة وتحدّثها وتحذفها", () => {
    const saved = upsertNoteInLibrary(emptyMushafLibrary(), 42, "تدبر الآيات", "2026-01-01");
    const updated = upsertNoteInLibrary(saved, 42, "تدبر أعمق", "2026-01-02");
    expect(updated.notes).toHaveLength(1);
    expect(updated.notes[0].text).toBe("تدبر أعمق");
    expect(deleteNoteInLibrary(updated, updated.notes[0].id).notes).toHaveLength(0);
  });
});
