export type MushafBookmark = { page: number; label: string; createdAt: string };
export type MushafNote = { id: string; page: number; text: string; createdAt: string; updatedAt: string };
export type MushafLibrary = { bookmarks: MushafBookmark[]; notes: MushafNote[] };

export const emptyMushafLibrary = (): MushafLibrary => ({ bookmarks: [], notes: [] });

export function toggleBookmarkInLibrary(library: MushafLibrary, page: number, label: string, now: string): MushafLibrary {
  const exists = library.bookmarks.some((item) => item.page === page);
  return { ...library, bookmarks: exists ? library.bookmarks.filter((item) => item.page !== page) : [{ page, label, createdAt: now }, ...library.bookmarks] };
}

export function upsertNoteInLibrary(library: MushafLibrary, page: number, text: string, now: string): MushafLibrary {
  const trimmed = text.trim();
  if (!trimmed) return library;
  const existing = library.notes.find((item) => item.page === page);
  const notes = existing
    ? library.notes.map((item) => item.page === page ? { ...item, text: trimmed, updatedAt: now } : item)
    : [{ id: `${page}-${now}`, page, text: trimmed, createdAt: now, updatedAt: now }, ...library.notes];
  return { ...library, notes };
}

export function deleteNoteInLibrary(library: MushafLibrary, id: string): MushafLibrary {
  return { ...library, notes: library.notes.filter((item) => item.id !== id) };
}
