import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { LANGUAGES } from "@/lib/languages";

/**
 * Choosing a language is the first step of the product, not a link to a step, so this grid
 * sits in the hero rather than behind a call-to-action that scrolls somewhere.
 *
 * Each tile carries the language in its own script at full size and its English name
 * beneath, muted — the second line is for the younger relative or clerk helping an elderly
 * user, who may not read the script but will recognise "Malayalam".
 */
export default function LanguageGrid({
  verifiedLabel,
  className = "",
}: {
  verifiedLabel: string;
  className?: string;
}) {
  return (
    <ul className={`grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 ${className}`}>
      {LANGUAGES.map((lang) => (
        <li key={lang.code}>
          <Link
            href={`/${lang.code}/questions`}
            lang={lang.code}
            dir={lang.rtl ? "rtl" : "ltr"}
            className="card pop relative flex h-full min-h-[4.5rem] flex-col items-center justify-center gap-0.5 px-3 py-3 text-center no-underline"
          >
            {lang.nativeSpeakerReviewed && (
              <span
                className="absolute end-2 top-2 text-accent"
                title={verifiedLabel}
                aria-label={verifiedLabel}
              >
                <BadgeCheck aria-hidden="true" className="size-5" strokeWidth={2} />
              </span>
            )}
            <span className="text-xl font-semibold leading-tight text-text">
              {lang.nativeLabel}
            </span>
            <span lang="en-IN" dir="ltr" className="text-sm leading-tight text-text-faint">
              {lang.englishName}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
