import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "noor-last-quran-reading-position";

export type QuranReadingPosition = {
  page: number;
  surahNumber: number;
  ayahNumber: number;
  updatedAt: string;
};

export async function loadReadingPosition(): Promise<QuranReadingPosition | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<QuranReadingPosition>;
    if (!value.page || !value.surahNumber || !value.ayahNumber || !value.updatedAt) return null;
    return value as QuranReadingPosition;
  } catch {
    return null;
  }
}

export async function saveReadingPosition(position: QuranReadingPosition): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(position));
}
