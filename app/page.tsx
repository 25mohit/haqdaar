import Link from "next/link";
import { LANGUAGES, DEFAULT_LANGUAGE_CODE } from "@/lib/languages";
import { APP_NAME } from "@/lib/config";
import { t } from "@/content/i18n";

/**
 * The one screen that comes before a language has been chosen, so it cannot be written in
 * the person's language — but it still has to say what the thing in front of them is. It
 * says it twice: once in Hindi (`DEFAULT_LANGUAGE_CODE`, the largest single share of the
 * intended audience) and once in English. Repeating it in all thirteen would be a wall of
 * text on the screen whose whole job is to get someone past it in one tap.
 */
const PRE_LANGUAGE_CODES = [DEFAULT_LANGUAGE_CODE, "en-IN"];

export default function LanguagePicker() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-3 text-3xl font-bold">{APP_NAME}</h1>

      {PRE_LANGUAGE_CODES.map((code) => (
        <p key={code} className="mb-2 text-xl">
          {t(code, "app.tagline")}
        </p>
      ))}

      <h2 id="picker-heading" className="mb-4 mt-6 text-2xl font-semibold">
        {PRE_LANGUAGE_CODES.map((code) => t(code, "picker.heading")).join(" / ")}
      </h2>

      <ul aria-labelledby="picker-heading" className="grid grid-cols-2 gap-3">
        {LANGUAGES.map((lang) => (
          <li key={lang.code}>
            <Link
              href={`/${lang.code}/questions`}
              dir={lang.rtl ? "rtl" : "ltr"}
              lang={lang.code}
              className="block rounded-xl border p-5 text-center text-2xl"
            >
              {lang.nativeLabel}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
