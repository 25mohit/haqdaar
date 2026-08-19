import { FileText, ExternalLink } from "lucide-react";
import { t } from "@/content/i18n";
import { formatCheckedOn } from "@/lib/formatDate";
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
/**
 * The tint on a card's header band. Colour never carries the meaning on its own — every
 * card sits directly beneath a heading stating the outcome in words, in the person's
 * language. This is reinforcement for someone scanning, not the signal itself.
 */
const OUTCOME_STYLE: Record<string, { band: string; rail: string }> = {
  qualifies: { band: "bg-granted-soft", rail: "bg-granted-rail" },
  near_miss: { band: "bg-pending-soft", rail: "bg-pending-rail" },
  not_eligible: { band: "bg-neutral-soft", rail: "bg-border-strong" },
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
  const style = OUTCOME_STYLE[outcome] ?? OUTCOME_STYLE.not_eligible;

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
    <article className="card pop overflow-hidden">
      <div className={`flex gap-4 ${style.band}`}>
        <div className={`w-1.5 shrink-0 ${style.rail}`} aria-hidden="true" />
        <div className="min-w-0 flex-1 py-5 pe-5">
          <h3 className="font-display text-2xl font-bold leading-tight text-text">
            {explanation.headline}
          </h3>
          <p className="mt-2 border-t border-black/5 pt-2 text-xl leading-relaxed text-text">
            {explanation.whatYouGet}
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6">
      {explanation.documents.length > 0 && (
        <section className="mb-6">
          <h4 className="mb-3 text-xl font-bold text-text-muted">
            {t(langCode, "results.documents")}
          </h4>
          <ul className="flex flex-col gap-2">
            {explanation.documents.map((doc) => (
              <li
                key={doc}
                className="flex min-h-12 items-center gap-3 border-b border-border py-3 text-xl leading-relaxed last:border-b-0"
              >
                <FileText
                  aria-hidden="true"
                  className="size-6 shrink-0 text-accent"
                  strokeWidth={2}
                />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-6">
        <h4 className="mb-3 text-xl font-bold text-text-muted">
          {t(langCode, "results.office")}
        </h4>
        <p className="text-xl leading-relaxed">{explanation.whereToGo}</p>
      </section>

      {explanation.whyRejected.length > 0 && (
        <section className="mb-6">
          <h4 className="mb-3 text-xl font-bold text-text-muted">
            {t(langCode, "results.rejections")}
          </h4>
          <ul className="flex flex-col gap-2">
            {explanation.whyRejected.map((reason) => (
              <li key={reason} className="text-xl leading-relaxed">
                {reason}
              </li>
            ))}
          </ul>
        </section>
      )}

      {failedCriteria.length > 0 && (
        <section className="mb-6">
          <h4 className="mb-3 text-xl font-bold text-text-muted">
            {t(langCode, "results.rulesNotMet")}
          </h4>
          <ul className="flex flex-col gap-2">
            {failedCriteria.map((rule) => (
              <li key={rule} className="text-xl leading-relaxed">
                {rule}
              </li>
            ))}
          </ul>
        </section>
      )}

      {nextStepAddsSomething && (
        <section className="mb-6">
          <h4 className="mb-3 text-xl font-bold text-text-muted">
            {t(langCode, "results.nextStep")}
          </h4>
          <p className="text-xl leading-relaxed">{nextStep}</p>
        </section>
      )}

      {stateTopUpPossible && (
        <p className="mb-6 rounded-xl bg-neutral-soft p-4 text-xl leading-relaxed text-text-muted">
          {t(langCode, "results.stateTopUp")}
        </p>
      )}

      <section className="flex flex-col gap-2 border-t border-border pt-4">
        {sources.map((source, index) => (
          <p key={source.url} className="text-xl text-text-muted">
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:text-accent-hover"
            >
              <ExternalLink aria-hidden="true" className="me-1 inline size-5 align-[-3px]" />
              {t(langCode, "results.source")}
              {sources.length > 1 ? ` ${index + 1}` : ""}
            </a>
            {" — "}
            {t(langCode, "results.checkedOn")}: {formatCheckedOn(source.checkedOn, langCode)}
          </p>
        ))}
      </section>
      </div>
    </article>
  );
}
