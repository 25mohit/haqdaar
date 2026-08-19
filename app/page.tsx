import Link from "next/link";
import { LANGUAGES } from "@/lib/languages";
import { APP_NAME } from "@/lib/config";

export default function LanguagePicker() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-3xl font-bold">{APP_NAME}</h1>
      <ul className="grid grid-cols-2 gap-3">
        {LANGUAGES.map((lang) => (
          <li key={lang.code}>
            <Link
              href={`/${lang.code}/questions`}
              dir={lang.rtl ? "rtl" : "ltr"}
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
