import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

import { getQuranReciter, getSurahRecitationUrl as buildRecitationUrl, normalizeSurahNumber, type QuranReciter } from "./quran-audio-core";
const AUDIO_DIRECTORY = `${FileSystem.documentDirectory ?? ""}quran-recitation/`;

const padSurah = (surah: number) => String(normalizeSurahNumber(surah)).padStart(3, "0");

export function getReciter(reciterId?: string): QuranReciter {
  return getQuranReciter(reciterId);
}

export function getSurahRecitationUrl(surah: number, reciterId?: string): string {
  return buildRecitationUrl(surah, reciterId);
}

function getSurahFileUri(surah: number, reciterId?: string): string {
  return `${AUDIO_DIRECTORY}${getQuranReciter(reciterId).id}-${padSurah(surah)}.mp3`;
}

async function ensureDirectory() {
  if (Platform.OS === "web") return;
  const info = await FileSystem.getInfoAsync(AUDIO_DIRECTORY);
  if (!info.exists) await FileSystem.makeDirectoryAsync(AUDIO_DIRECTORY, { intermediates: true });
}

export async function getDownloadedSurahUri(surah: number, reciterId?: string): Promise<string | null> {
  if (Platform.OS === "web") return null;
  const uri = getSurahFileUri(surah, reciterId);
  const info = await FileSystem.getInfoAsync(uri);
  return info.exists ? uri : null;
}

export async function downloadSurahRecitation(surah: number, reciterId?: string, onProgress?: (progress: number) => void): Promise<string> {
  if (Platform.OS === "web") throw new Error("تنزيل التلاوات متاح في تطبيق الهاتف فقط.");
  await ensureDirectory();
  const destination = getSurahFileUri(surah, reciterId);
  const task = FileSystem.createDownloadResumable(
    getSurahRecitationUrl(surah, reciterId),
    destination,
    {},
    ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
      if (totalBytesExpectedToWrite > 0) onProgress?.(totalBytesWritten / totalBytesExpectedToWrite);
    },
  );
  const result = await task.downloadAsync();
  if (!result?.uri) throw new Error("تعذر حفظ التلاوة على الجهاز.");
  return result.uri;
}

export async function deleteSurahRecitation(surah: number, reciterId?: string): Promise<void> {
  if (Platform.OS === "web") return;
  const uri = getSurahFileUri(surah, reciterId);
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
}
