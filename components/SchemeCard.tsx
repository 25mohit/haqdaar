import { t } from "@/content/i18n";
import type { ExplainResultItem } from "@/lib/resultsStore";

type SchemeCardProps = {
  result: ExplainResultItem;
  langCode: string;
};

/**
 * Renders one scheme's explanation, in the fixed order the task requires: headline,
 * benefit, documents checklist, where to go, why people are rejected, the state top-up
 * note, then the source link(s) with their check date.
 *
 * `whyRejected` renders for every outcome that has it, not only `not_eligible` — for
 * near-miss schemes (PM-JAY on age, for instance) it is the only place carrying the
 * "go check for yourself" guidance a person actually needs.
 */
export default function SchemeCard({ result, langCode }: SchemeCardProps) {
  const { explanation, sources, stateTopUpPossible } = result;

  return (
    <article className="rounded-2xl border p-6">
      <h3 className="mb-2 text-2xl font-bold leading-snug">{explanation.headline}</h3>
      <p className="mb-4 text-xl">{explanation.whatYouGet}</p>

      {explanation.documents.length > 0 && (
        <section className="mb-4">
          <h4 className="mb-2 text-xl font-semibold text-gray-700">
            {t(langCode, "results.documents")}
          </h4>
          <ul className="flex flex-col gap-2">
            {explanation.documents.map((doc) => (
              <li key={doc} className="flex min-h-12 items-center gap-2 text-xl">
                <span aria-hidden="true">&#9744;</span>
                {doc}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-4">
        <h4 className="mb-2 text-xl font-semibold text-gray-700">
          {t(langCode, "results.office")}
        </h4>
        <p className="text-xl">{explanation.whereToGo}</p>
      </section>

      {explanation.whyRejected.length > 0 && (
        <section className="mb-4">
          <h4 className="mb-2 text-xl font-semibold text-gray-700">
            {t(langCode, "results.rejections")}
          </h4>
          <ul className="flex flex-col gap-2">
            {explanation.whyRejected.map((reason) => (
              <li key={reason} className="text-xl">
                {reason}
              </li>
            ))}
          </ul>
        </section>
      )}

      {stateTopUpPossible && (
        <p className="mb-4 text-xl text-gray-700">{t(langCode, "results.stateTopUp")}</p>
      )}

      <section className="flex flex-col gap-2 border-t pt-4">
        {sources.map((source, index) => (
          <p key={source.url} className="text-xl">
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-12 text-blue-700 underline"
            >
              {t(langCode, "results.source")}
              {sources.length > 1 ? ` ${index + 1}` : ""}
            </a>
            {" — "}
            {t(langCode, "results.checkedOn")}: {source.checkedOn}
          </p>
        ))}
      </section>
    </article>
  );
}
