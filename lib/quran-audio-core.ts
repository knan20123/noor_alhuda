export type QuranReciter = {
  id: "afs" | "basit";
  name: string;
  serverBaseUrl: string;
};

export const quranReciters: QuranReciter[] = [
  { id: "afs", name: "مشاري راشد العفاسي", serverBaseUrl: "https://server8.mp3quran.net/afs" },
  { id: "basit", name: "عبد الباسط عبد الصمد", serverBaseUrl: "https://server7.mp3quran.net/basit" },
];

export const defaultReciterId: QuranReciter["id"] = "afs";

export function normalizeSurahNumber(surah: number): number {
  return Math.max(1, Math.min(114, Math.round(surah)));
}

export function getQuranReciter(reciterId: string = defaultReciterId): QuranReciter {
  return quranReciters.find((item) => item.id === reciterId) ?? quranReciters[0];
}

export function getSurahRecitationUrl(surah: number, reciterId: string = defaultReciterId): string {
  const reciter = getQuranReciter(reciterId);
  return `${reciter.serverBaseUrl}/${String(normalizeSurahNumber(surah)).padStart(3, "0")}.mp3`;
}
