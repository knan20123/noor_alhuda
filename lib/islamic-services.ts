import { defaultTimings, fallbackFatiha, surahs } from "./islamic-data";

const localEdition = require("../data/quran-uthmani.json") as { data?: { surahs?: LocalSurah[] } };
const localTafsirEdition = require("../data/tafsir-muyassar.json") as LocalTafsir[];

type LocalAyah = { numberInSurah: number; text: string; juz?: number; page?: number };
type LocalSurah = { number: number; name: string; revelationType: string; ayahs: LocalAyah[] };
type LocalTafsir = { number: string | number; aya: string | number; text: string };

export type PrayerTimings = typeof defaultTimings;
export type QuranAyah = { numberInSurah: number; text: string; juz?: number; page?: number; surahNumber?: number; surahName?: string };
export type QuranSurah = { number: number; name: string; revelationType: string; ayahs: QuranAyah[] };
export type QuranPage = { number: number; ayahs: QuranAyah[] };
export type SearchResult = { surah: number; surahName: string; ayah: number; text: string };

const localSurahs = localEdition.data?.surahs ?? [];
const localAyahs: QuranAyah[] = localSurahs.flatMap((surah) => surah.ayahs.map((ayah) => ({
  ...ayah,
  surahNumber: surah.number,
  surahName: surah.name,
})));
const localTafsirByAyah = new Map(localTafsirEdition.map((item) => [`${Number(item.number)}:${Number(item.aya)}`, item.text]));

const cleanTime = (value: string | undefined) => (value ?? "--:--").replace(/\s*\(.+?\)/g, "");
const normalizeArabic = (value: string) => value
  .replace(/\u0670/g, "ا")
  .replace(/[\u064B-\u065F\u06D6-\u06ED]/g, "")
  .replace(/[ٱأإآ]/g, "ا")
  .replace(/ى/g, "ي")
  .replace(/ـ/g, "")
  .replace(/\s+/g, " ")
  .trim();

function toQuranSurah(surah: LocalSurah): QuranSurah {
  return {
    number: surah.number,
    name: surah.name,
    revelationType: surah.revelationType,
    ayahs: surah.ayahs.map((ayah) => ({ ...ayah, surahNumber: surah.number, surahName: surah.name })),
  };
}

export async function fetchPrayerTimesByCoords(latitude: number, longitude: number): Promise<PrayerTimings> {
  const response = await fetch(`https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=4`);
  if (!response.ok) throw new Error("تعذر تحميل المواقيت");
  const json = await response.json();
  const timings = json?.data?.timings;
  return { Fajr: cleanTime(timings?.Fajr), Sunrise: cleanTime(timings?.Sunrise), Dhuhr: cleanTime(timings?.Dhuhr), Asr: cleanTime(timings?.Asr), Maghrib: cleanTime(timings?.Maghrib), Isha: cleanTime(timings?.Isha) };
}

export async function fetchPrayerTimesByCity(city: string, country: string): Promise<PrayerTimings> {
  const params = new URLSearchParams({ city, country, method: "4" });
  const response = await fetch(`https://api.aladhan.com/v1/timingsByCity?${params.toString()}`);
  if (!response.ok) throw new Error("تعذر تحميل مواقيت المدينة");
  const json = await response.json();
  const timings = json?.data?.timings;
  if (!timings) throw new Error("لم تتوفر مواقيت لهذه المدينة");
  return { Fajr: cleanTime(timings.Fajr), Sunrise: cleanTime(timings.Sunrise), Dhuhr: cleanTime(timings.Dhuhr), Asr: cleanTime(timings.Asr), Maghrib: cleanTime(timings.Maghrib), Isha: cleanTime(timings.Isha) };
}

export async function fetchQuranSurah(surahNumber: number): Promise<QuranSurah> {
  const localSurah = localSurahs.find((item) => item.number === surahNumber);
  if (localSurah) return toQuranSurah(localSurah);
  return getFallbackSurah(surahNumber);
}

export function getQuranPage(pageNumber: number): QuranPage {
  const number = Math.max(1, Math.min(604, Math.round(pageNumber)));
  return { number, ayahs: localAyahs.filter((ayah) => ayah.page === number) };
}

export function getQuranPageForAyah(surahNumber: number, ayahNumber = 1): number {
  return localAyahs.find((ayah) => ayah.surahNumber === surahNumber && ayah.numberInSurah === ayahNumber)?.page ?? 1;
}

export function getSurahName(surahNumber: number): string {
  return localSurahs.find((item) => item.number === surahNumber)?.name ?? surahs.find((item) => item.number === surahNumber)?.name ?? "";
}

export function getLocalAyahTafsir(surah: number, ayah: number): string {
  return localTafsirByAyah.get(`${surah}:${ayah}`) ?? "";
}

export async function fetchAyahTafsir(surah: number, ayah: number): Promise<string> {
  const localTafsir = getLocalAyahTafsir(surah, ayah);
  if (localTafsir) return localTafsir;
  throw new Error("التفسير المحلي غير متاح لهذه الآية");
}

export async function searchQuran(query: string): Promise<SearchResult[]> {
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) return [];
  const flexibleQuery = normalizedQuery.replace(/ا/g, "");
  return localAyahs
    .filter((ayah) => { const normalizedAyah = normalizeArabic(ayah.text); return normalizedAyah.includes(normalizedQuery) || normalizedAyah.replace(/ا/g, "").includes(flexibleQuery); })
    .slice(0, 100)
    .map((ayah) => ({ surah: ayah.surahNumber ?? 1, surahName: ayah.surahName ?? "", ayah: ayah.numberInSurah, text: ayah.text }));
}

export function getFallbackSurah(surahNumber: number): QuranSurah {
  const localSurah = localSurahs.find((item) => item.number === surahNumber);
  if (localSurah) return toQuranSurah(localSurah);
  const info = surahs.find((item) => item.number === surahNumber) ?? surahs[0];
  return { number: info.number, name: info.name, revelationType: info.revelation, ayahs: fallbackFatiha.map((text, index) => ({ numberInSurah: index + 1, text })) };
}

export function qiblaBearing(latitude: number, longitude: number): number {
  const kaabaLat = 21.422487;
  const kaabaLon = 39.826206;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const toDegrees = (value: number) => (value * 180) / Math.PI;
  const deltaLon = toRadians(kaabaLon - longitude);
  const lat1 = toRadians(latitude);
  const lat2 = toRadians(kaabaLat);
  const y = Math.sin(deltaLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLon);
  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

export const prayerNames = [
  { key: "Fajr" as const, label: "الفجر", icon: "dark-mode" }, { key: "Sunrise" as const, label: "الشروق", icon: "wb-sunny" },
  { key: "Dhuhr" as const, label: "الظهر", icon: "light-mode" }, { key: "Asr" as const, label: "العصر", icon: "brightness-5" },
  { key: "Maghrib" as const, label: "المغرب", icon: "nights-stay" }, { key: "Isha" as const, label: "العشاء", icon: "bedtime" },
];

export function normalizeDegrees(value: number): number {
  return ((value % 360) + 360) % 360;
}

export function shortestAngleDelta(from: number, to: number): number {
  return ((normalizeDegrees(to) - normalizeDegrees(from) + 540) % 360) - 180;
}

export function circularMeanDegrees(values: number[]): number {
  if (values.length === 0) return 0;
  const radians = values.map((value) => (normalizeDegrees(value) * Math.PI) / 180);
  const sin = radians.reduce((sum, value) => sum + Math.sin(value), 0) / radians.length;
  const cos = radians.reduce((sum, value) => sum + Math.cos(value), 0) / radians.length;
  return normalizeDegrees((Math.atan2(sin, cos) * 180) / Math.PI);
}

/** Smooths a compass angle along the shortest circular path, including 0/360 wrap-around. */
export function smoothAngleDegrees(current: number, target: number, alpha = 0.2, maxStep = 18): number {
  const boundedAlpha = Math.max(0, Math.min(1, alpha));
  const delta = shortestAngleDelta(current, target);
  const limitedDelta = Math.max(-maxStep, Math.min(maxStep, delta));
  return normalizeDegrees(current + limitedDelta * boundedAlpha);
}

/** Mean absolute circular deviation in degrees; useful for judging compass stability. */
export function circularMeanAbsoluteDeviationDegrees(values: number[], center = circularMeanDegrees(values)): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + Math.abs(shortestAngleDelta(center, value)), 0) / values.length;
}
