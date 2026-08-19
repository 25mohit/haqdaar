import { t } from "@/content/i18n";
import type { ExplainResultItem } from "@/lib/resultsStore";

type SchemeCardProps = {
  result: ExplainResultItem;
  langCode: string;
};

/**
 * A 6px bar in the outcome's colour along the card's top edge. Colour never carries the
 * meaning on its own — every card sits directly beneath a heading that states the outcome
 * in words, in the person's language. The bar is reinforcement for someone scanning, not
 * the signal itself.
 */
const OUTCOME_BAR: Record<string, string> = {
  qualifies: "bg-granted",
  near_miss: "bg-pending",
  not_eligible: "bg-rule",
};

/**
 * Renders one scheme's explanation, in the fixed order the task requires: headline,
 * benefit, documents checklist, where to go, why people are rejected, the state top-up
 * note, then the source link(s) with their check date.
 *
 * `whyRejected` renders for every outcome that has it, not only `not_eligible` — for
 * near-miss schemes (PM-JAY on age, for instance) it is the only place carrying the
 * "go check for yourself" guidance a person actually needs.
 *
 * `nextStep` and the failed criteria are the spec's "The rule" row: a plain-language
 * restatement of what produced this answer, and for a near miss the fact that disqualified
 * them. Without them a near-miss card is visually identical to a qualifying one apart from
 * the section heading it sits under, which is precisely the distinction this tool exists to
 * make. The failed criteria are rule-file English (criterion `describe` is the source of
 * truth for that text and is not routed through the model), so on a non-English card they
 * appear untranslated — a known gap, and still better than the person not being told why.
 */
export default function SchemeCard({ result, langCode }: SchemeCardProps) {
  const { explanation, sources, stateTopUpPossible, outcome } = result;
  const failedCriteria = outcome === "qualifies" ? [] : (result.failedCriteria ?? []);

  // With no API key — local dev, the whole test suite, and any offline demo — `nextStep`
  // for a non-qualifying scheme is built out of the very same criterion descriptions, so
  // rendering both sections verbatim prints one sentence twice under two headings. Show
  // `nextStep` only where it actually adds something the rule restatement did not.
  const nextStep = explanation.nextStep?.trim() ?? "";
  const nextStepAddsSomething =
    nextStep.length > 0 &&
    nextStep !== failedCriteria.join(" ").trim() &&
    !failedCriteria.includes(nextStep);

  return (
    <article className="overflow-hidden rounded border border-rule bg-white">
      <div className={`h-1.5 ${OUTCOME_BAR[outcome] ?? "bg-rule"}`} aria-hidden="true" />

      <div className="p-6">
        <h3 className="mb-3 text-[1.6rem] font-bold leading-tight tracking-tight">
          {explanation.headline}
        </h3>
        <p className="text-xl leading-relaxed">{explanation.whatYouGet}</p>
      </div>

      {/* Everything below the perforation is what she carries to the counter. */}
      <div className="perforation" />

      <div className="p-6">
      {explanation.documents.length > 0 && (
        <section className="mb-6">
          <h4 className="mb-3 text-xl font-bold text-ink-soft">
            {t(langCode, "results.documents")}
          </h4>
          <ul className="flex flex-col gap-2">
            {explanation.documents.map((doc) => (
              <li key={doc} className="flex min-h-12 items-center gap-3 border-b border-rule text-xl last:border-b-0">
                <span aria-hidden="true" className="text-2xl text-stamp">&#9744;</span>
                {doc}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-6">
        <h4 className="mb-3 text-xl font-bold text-ink-soft">
          {t(langCode, "results.office")}
        </h4>
        <p className="text-xl">{explanation.whereToGo}</p>
      </section>

      {explanation.whyRejected.length > 0 && (
        <section className="mb-6">
          <h4 className="mb-3 text-xl font-bold text-ink-soft">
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

      {failedCriteria.length > 0 && (
        <section className="mb-6">
          <h4 className="mb-3 text-xl font-bold text-ink-soft">
            {t(langCode, "results.rulesNotMet")}
          </h4>
          <ul className="flex flex-col gap-2">
            {failedCriteria.map((rule) => (
              <li key={rule} className="text-xl">
                {rule}
              </li>
            ))}
          </ul>
        </section>
      )}

      {nextStepAddsSomething && (
        <section className="mb-6">
          <h4 className="mb-3 text-xl font-bold text-ink-soft">
            {t(langCode, "results.nextStep")}
          </h4>
          <p className="text-xl">{nextStep}</p>
        </section>
      )}

      {stateTopUpPossible && (
        <p className="mb-6 text-xl text-ink-soft">{t(langCode, "results.stateTopUp")}</p>
      )}

      <section className="flex flex-col gap-2 border-t border-rule pt-4">
        {sources.map((source, index) => (
          <p key={source.url} className="text-xl text-ink-soft">
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-12 text-stamp underline underline-offset-4"
            >
              {t(langCode, "results.source")}
              {sources.length > 1 ? ` ${index + 1}` : ""}
            </a>
            {" — "}
            {t(langCode, "results.checkedOn")}: {source.checkedOn}
          </p>
        ))}
      </section>
      </div>
    </article>
  );
}
