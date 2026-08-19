import { describe, it, expect } from "vitest";
import { LANGUAGES, DEFAULT_LANGUAGE_CODE, getLanguage, isSupported } from "@/lib/languages";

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
