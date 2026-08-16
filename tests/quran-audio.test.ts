import { describe, expect, it } from "vitest";

import { getSurahRecitationUrl } from "../lib/quran-audio-core";

describe("تلاوات القرآن", () => {
  it("ينشئ رابط تنزيل صحيحاً لكل سورة", () => {
    expect(getSurahRecitationUrl(1)).toBe("https://server8.mp3quran.net/afs/001.mp3");
    expect(getSurahRecitationUrl(114)).toBe("https://server8.mp3quran.net/afs/114.mp3");
    expect(getSurahRecitationUrl(1, "basit")).toBe("https://server7.mp3quran.net/basit/001.mp3");
  });
});
