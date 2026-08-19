export type Language = {
  code: string;         // BCP-47
  englishName: string;
  nativeLabel: string;  // shown in the picker, in its own script
  rtl: boolean;
};

export const LANGUAGES: Language[] = [
  { code: "hi-IN", englishName: "Hindi",     nativeLabel: "हिन्दी",   rtl: false },
  { code: "bn-IN", englishName: "Bengali",   nativeLabel: "বাংলা",    rtl: false },
  { code: "ta-IN", englishName: "Tamil",     nativeLabel: "தமிழ்",    rtl: false },
  { code: "te-IN", englishName: "Telugu",    nativeLabel: "తెలుగు",   rtl: false },
  { code: "mr-IN", englishName: "Marathi",   nativeLabel: "मराठी",    rtl: false },
  { code: "kn-IN", englishName: "Kannada",   nativeLabel: "ಕನ್ನಡ",    rtl: false },
  { code: "gu-IN", englishName: "Gujarati",  nativeLabel: "ગુજરાતી",  rtl: false },
  { code: "ml-IN", englishName: "Malayalam", nativeLabel: "മലയാളം",  rtl: false },
  { code: "pa-IN", englishName: "Punjabi",   nativeLabel: "ਪੰਜਾਬੀ",   rtl: false },
  { code: "or-IN", englishName: "Odia",      nativeLabel: "ଓଡ଼ିଆ",     rtl: false },
  { code: "ur-IN", englishName: "Urdu",      nativeLabel: "اردو",     rtl: true  },
  { code: "as-IN", englishName: "Assamese",  nativeLabel: "অসমীয়া",   rtl: false },
  { code: "en-IN", englishName: "English",   nativeLabel: "English",  rtl: false },
];

export const DEFAULT_LANGUAGE_CODE = "hi-IN";

const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function getLanguage(code: string | null): Language {
  return (code && BY_CODE.get(code)) || BY_CODE.get(DEFAULT_LANGUAGE_CODE)!;
}

export function isSupported(code: string): boolean {
  return BY_CODE.has(code);
}
