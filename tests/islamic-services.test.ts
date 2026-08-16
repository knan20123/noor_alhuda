import { describe, expect, it } from "vitest";

import { circularMeanAbsoluteDeviationDegrees, circularMeanDegrees, fetchQuranSurah, getLocalAyahTafsir, getFallbackSurah, getQuranPage, getQuranPageForAyah, normalizeDegrees, qiblaBearing, searchQuran, shortestAngleDelta, smoothAngleDegrees } from "../lib/islamic-services";
import { duaCategories, surahs } from "../lib/islamic-data";

describe("البيانات والخدمات الإسلامية", () => {
  it("تتضمن فهرس المصحف كاملاً بترتيب 114 سورة", () => {
    expect(surahs).toHaveLength(114);
    expect(surahs[0]).toMatchObject({ number: 1, name: "الفاتحة", ayahs: 7 });
    expect(surahs[113]).toMatchObject({ number: 114, name: "الناس", ayahs: 6 });
  });

  it("يوفر نص السور كاملاً من البيانات المحلية دون اتصال", async () => {
    const baqarah = await fetchQuranSurah(2);
    expect(baqarah.ayahs).toHaveLength(286);
    expect(baqarah.ayahs[0].text).toContain("بِسْمِ");
    expect(getFallbackSurah(114).ayahs).toHaveLength(6);
  });

  it("يعرض صفحات المصحف المحلية ويربط الآية برقم الصفحة الصحيح", () => {
    const firstBaqarahPage = getQuranPageForAyah(2, 1);
    const page = getQuranPage(firstBaqarahPage);
    expect(firstBaqarahPage).toBe(2);
    expect(page.ayahs.some((ayah) => ayah.surahNumber === 2 && ayah.numberInSurah === 1)).toBe(true);
  });
  it("يوفر تفسير الميسر كاملاً من البيانات المحلية", () => {
    expect(getLocalAyahTafsir(1, 1)).toContain("سورة الفاتحة");
    expect(getLocalAyahTafsir(2, 255).length).toBeGreaterThan(40);
  });


  it("ينفذ البحث في النص القرآني محلياً", async () => {
    const results = await searchQuran("ذلك الكتاب");
    expect(results.some((result) => result.surah === 2 && result.ayah === 2)).toBe(true);
  });

  it("يقدم أدعية موزعة على تصنيفات متعددة ومحتوى في كل تصنيف", () => {
    expect(duaCategories.length).toBeGreaterThanOrEqual(8);
    expect(duaCategories.every((category) => category.items.length >= 4)).toBe(true);
  });

  it("يحسن التعامل مع زوايا القبلة والبوصلة عبر خط الصفر", () => {
    expect(normalizeDegrees(-10)).toBe(350);
    expect(shortestAngleDelta(350, 10)).toBe(20);
    expect(circularMeanDegrees([350, 10])).toBeCloseTo(0, 6);
    expect(smoothAngleDegrees(359, 1, 0.5, 20)).toBeCloseTo(0, 2);
    expect(circularMeanAbsoluteDeviationDegrees([350, 10, 0], 0)).toBeCloseTo(6.666, 2);
    expect(circularMeanAbsoluteDeviationDegrees([0, 1, 2, 180], 1)).toBeGreaterThan(40);
    const bearing = qiblaBearing(24.7136, 46.6753);
    expect(bearing).toBeGreaterThanOrEqual(0);
    expect(bearing).toBeLessThan(360);
  });
});
