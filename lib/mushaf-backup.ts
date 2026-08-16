import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

import { loadMushafLibrary, type MushafLibrary } from "@/lib/mushaf-library";

const BACKUP_VERSION = 1;
const BACKUP_FILE = "noor-alhuda-mushaf-backup.json";

type MushafBackup = { app: "noor-alhuda"; version: number; createdAt: string; library: MushafLibrary };

function isLibrary(value: unknown): value is MushafLibrary {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<MushafLibrary>;
  return Array.isArray(candidate.bookmarks) && Array.isArray(candidate.notes);
}

export async function exportMushafBackup(): Promise<"shared" | "saved"> {
  if (Platform.OS === "web") throw new Error("backup-native-only");
  const uri = `${FileSystem.documentDirectory}${BACKUP_FILE}`;
  const payload: MushafBackup = { app: "noor-alhuda", version: BACKUP_VERSION, createdAt: new Date().toISOString(), library: await loadMushafLibrary() };
  await FileSystem.writeAsStringAsync(uri, JSON.stringify(payload, null, 2));
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { dialogTitle: "نسخ احتياطي لعلامات وملاحظات المصحف", mimeType: "application/json" });
    return "shared";
  }
  return "saved";
}

export async function importMushafBackup(): Promise<MushafLibrary | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: "application/json", copyToCacheDirectory: true });
  if (result.canceled) return null;
  const raw = await FileSystem.readAsStringAsync(result.assets[0].uri);
  const payload = JSON.parse(raw) as Partial<MushafBackup>;
  if (payload.app !== "noor-alhuda" || !isLibrary(payload.library)) throw new Error("invalid-mushaf-backup");
  await AsyncStorage.setItem("noor-mushaf-library-v1", JSON.stringify(payload.library));
  return payload.library;
}
