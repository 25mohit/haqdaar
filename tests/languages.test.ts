import { describe, it, expect } from "vitest";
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

  it("flags every language except English as not yet reviewed by a native speaker", () => {
    // This mechanically locks the spec constraint "unreviewed languages are labelled as
    // such". Flipping a flag to true is then a deliberate, reviewable diff that has to be
    // made at the same time as the i18n file's own `Native-speaker reviewed:` header.
    for (const lang of LANGUAGES) {
      expect(lang.nativeSpeakerReviewed, `${lang.code}`).toBe(lang.code === "en-IN");
    }
    expect(LANGUAGES.filter((l) => !l.nativeSpeakerReviewed)).toHaveLength(12);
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

/**
 * The brief assumed Hindi was the human-verified language. It is not: English is the source
 * copy, written by hand, and every other language including Hindi is machine-translated and
 * carries the unreviewed header in its own file. The badge follows the flag, so it tells the
 * truth rather than the assumption.
 */
describe("the verified badge tells the truth", () => {
  it("marks English as verified and nothing else — Hindi included", () => {
    const verified = LANGUAGES.filter((l) => l.nativeSpeakerReviewed).map((l) => l.code);
    expect(verified).toEqual(["en-IN"]);
  });

  it("gives every language an English name, for a helper who cannot read the script", () => {
    for (const lang of LANGUAGES) {
      expect(lang.englishName.trim().length, `${lang.code}`).toBeGreaterThan(0);
      expect(/^[\x20-\x7E]+$/.test(lang.englishName), `${lang.code} not latin`).toBe(true);
    }
  });
});
