import AsyncStorage from "@react-native-async-storage/async-storage";

import { deleteNoteInLibrary, emptyMushafLibrary, toggleBookmarkInLibrary, type MushafLibrary, type MushafBookmark, type MushafNote, upsertNoteInLibrary } from "./mushaf-library-core";

const STORAGE_KEY = "noor-mushaf-library-v1";
export type { MushafBookmark, MushafLibrary, MushafNote };

export async function loadMushafLibrary(): Promise<MushafLibrary> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyMushafLibrary();
    const value = JSON.parse(raw) as Partial<MushafLibrary>;
    return { bookmarks: Array.isArray(value.bookmarks) ? value.bookmarks : [], notes: Array.isArray(value.notes) ? value.notes : [] };
  } catch {
    return emptyMushafLibrary();
  }
}

async function saveMushafLibrary(value: MushafLibrary) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  return value;
}

export async function toggleMushafBookmark(page: number, label: string): Promise<MushafLibrary> {
  return saveMushafLibrary(toggleBookmarkInLibrary(await loadMushafLibrary(), page, label, new Date().toISOString()));
}

export async function saveMushafNote(page: number, text: string): Promise<MushafLibrary> {
  return saveMushafLibrary(upsertNoteInLibrary(await loadMushafLibrary(), page, text, new Date().toISOString()));
}

export async function deleteMushafNote(id: string): Promise<MushafLibrary> {
  return saveMushafLibrary(deleteNoteInLibrary(await loadMushafLibrary(), id));
}
