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
    <div className="mx-auto w-full max-w-2xl px-5 py-10">
      <h1 className="text-[2.75rem] font-extrabold leading-[1.05] tracking-tight text-text sm:text-6xl">
        {APP_NAME}
      </h1>

      {PRE_LANGUAGE_CODES.map((code) => (
        <p key={code} className="mt-3 max-w-prose text-xl leading-relaxed text-text-muted">
          {t(code, "app.tagline")}
        </p>
      ))}

      <h2 id="picker-heading" className="mb-5 mt-12 text-2xl font-bold text-text">
        {PRE_LANGUAGE_CODES.map((code) => t(code, "picker.heading")).join(" / ")}
      </h2>

      <ul aria-labelledby="picker-heading" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {LANGUAGES.map((lang) => (
          <li key={lang.code}>
            <Link
              href={`/${lang.code}/questions`}
              dir={lang.rtl ? "rtl" : "ltr"}
              lang={lang.code}
              className="card card-interactive flex min-h-20 items-center justify-center px-4 py-5 text-center text-2xl font-medium text-text no-underline"
            >
              {lang.nativeLabel}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
