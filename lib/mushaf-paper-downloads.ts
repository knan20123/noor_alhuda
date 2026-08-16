import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

import { MUSHAF_PAPER_PAGE_COUNT, getPaperPageFilename } from "./mushaf-paper-downloads-core";
import { getMushafPaperPageUri } from "./mushaf-paper-pages";

const paperPagesDirectory = `${FileSystem.documentDirectory ?? ""}noor-alhuda-mushaf-pages/`;

function isNativeStorageAvailable() {
  return Platform.OS !== "web" && Boolean(FileSystem.documentDirectory);
}

async function ensurePaperPagesDirectory() {
  if (!isNativeStorageAvailable()) return false;
  await FileSystem.makeDirectoryAsync(paperPagesDirectory, { intermediates: true });
  return true;
}

function getPaperPagePath(page: number) {
  return `${paperPagesDirectory}${getPaperPageFilename(page)}`;
}

export async function getDownloadedPaperPageUri(page: number): Promise<string | null> {
  if (!isNativeStorageAvailable()) return null;
  const info = await FileSystem.getInfoAsync(getPaperPagePath(page));
  return info.exists ? info.uri : null;
}

export async function getDownloadedPaperPagesCount(): Promise<number> {
  if (!isNativeStorageAvailable()) return 0;
  const directoryInfo = await FileSystem.getInfoAsync(paperPagesDirectory);
  if (!directoryInfo.exists) return 0;
  const files = await FileSystem.readDirectoryAsync(paperPagesDirectory);
  return files.filter((file) => /^page-\d{3}\.svg$/.test(file)).length;
}

export async function downloadPaperPage(page: number, onProgress?: (ratio: number) => void): Promise<string> {
  const canStore = await ensurePaperPagesDirectory();
  if (!canStore) throw new Error("يتطلب تنزيل صفحات المصحف جهازاً محمولاً.");

  const fileUri = getPaperPagePath(page);
  const existing = await FileSystem.getInfoAsync(fileUri);
  if (existing.exists) return existing.uri;

  const download = FileSystem.createDownloadResumable(
    getMushafPaperPageUri(page),
    fileUri,
    {},
    (event) => onProgress?.(event.totalBytesExpectedToWrite > 0 ? event.totalBytesWritten / event.totalBytesExpectedToWrite : 0),
  );
  const result = await download.downloadAsync();
  if (!result?.uri) throw new Error("تعذر حفظ صفحة المصحف الورقية.");
  return result.uri;
}

export async function downloadCompletePaperMushaf(onProgress?: (downloadedPages: number) => void): Promise<void> {
  for (let page = 1; page <= MUSHAF_PAPER_PAGE_COUNT; page += 1) {
    await downloadPaperPage(page);
    onProgress?.(page);
  }
}

export async function deleteDownloadedPaperMushaf(): Promise<void> {
  if (!isNativeStorageAvailable()) return;
  await FileSystem.deleteAsync(paperPagesDirectory, { idempotent: true });
}
