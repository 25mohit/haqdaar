import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  LANGUAGES,
  DEFAULT_LANGUAGE_CODE,
  getLanguage,
  isSupported,
  languageForPath,
} from "@/lib/languages";

describe("languages", () => {
  it("ships all thirteen launch languages", () => {
    expect(LANGUAGES).toHaveLength(13);
  });

  it("defaults to Hindi", () => {
    expect(DEFAULT_LANGUAGE_CODE).toBe("hi-IN");
    expect(getLanguage(null).code).toBe("hi-IN");
    expect(getLanguage("xx-XX").code).toBe("hi-IN");
  });

  it("marks Urdu as right-to-left and nothing else", () => {
    const rtl = LANGUAGES.filter((l) => l.rtl).map((l) => l.code);
    expect(rtl).toEqual(["ur-IN"]);
  });

  it("gives every language a native label in its own script", () => {
    for (const lang of LANGUAGES) {
      expect(lang.nativeLabel.length).toBeGreaterThan(0);
      if (lang.code !== "en-IN") expect(lang.nativeLabel).not.toBe(lang.englishName);
    }
  });

  it("keeps each review flag in step with the header of its translation file", () => {
    // The header is for whoever reads the source; the flag puts the "translated by a
    // computer" notice in front of the person using the app. They state one fact, so
    // changing either without the other fails here.
    for (const lang of LANGUAGES) {
      if (lang.code === "en-IN") continue;
      const file = readFileSync(`content/i18n/${lang.code}.ts`, "utf8");
      const header = file.match(/^\/\/ Native-speaker reviewed: (YES|NO)\b/);
      expect(header, `${lang.code} has no review header`).not.toBeNull();
      expect(lang.nativeSpeakerReviewed, lang.code).toBe(header![1] === "YES");
    }
  });

  it("recognises supported codes only", () => {
    expect(isSupported("ta-IN")).toBe(true);
    expect(isSupported("fr-FR")).toBe(false);
  });
});

describe("languageForPath", () => {
  it("announces each localised route as the language it actually renders", () => {
    expect(languageForPath("/ta-IN/questions")).toBe("ta-IN");
    expect(languageForPath("/ur-IN/results")).toBe("ur-IN");
    expect(languageForPath("/hi-IN/questions")).toBe("hi-IN");
  });

  it("announces the picker as English, since it shows all thirteen scripts at once", () => {
    expect(languageForPath("/")).toBe("en-IN");
    expect(languageForPath("")).toBe("en-IN");
  });

  it("agrees with the page's own fallback for an unrecognised language code", () => {
    // `/fr-FR/questions` renders in the default language, so it must be announced as the
    // default language — a mismatch here is worse than either behaviour on its own.
    expect(languageForPath("/fr-FR/questions")).toBe(DEFAULT_LANGUAGE_CODE);
  });
});

describe("the verified badge tells the truth", () => {
  it("marks English, the source text, as verified", () => {
    expect(LANGUAGES.find((l) => l.code === "en-IN")?.nativeSpeakerReviewed).toBe(true);
  });

  it("gives every language an English name, for a helper who cannot read the script", () => {
    for (const lang of LANGUAGES) {
      expect(lang.englishName.trim().length, `${lang.code}`).toBeGreaterThan(0);
      expect(/^[\x20-\x7E]+$/.test(lang.englishName), `${lang.code} not latin`).toBe(true);
    }
  });
});
