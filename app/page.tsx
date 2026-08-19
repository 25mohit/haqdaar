import Reveal from "@/components/Reveal";
import Notice from "@/components/Notice";
import { formatCheckedOn } from "@/lib/formatDate";
import CountUp from "@/components/CountUp";
import LanguageGrid from "@/components/LanguageGrid";
import { SCHEMES } from "@/lib/rules";
import {
  IndianRupee,
  UserX,
  DatabaseZap,
  FileText,
  ChevronDown,
  Link2,
  ShieldCheck,
  Lock,
  Landmark,
} from "lucide-react";
import {
  HERO,
  TRUST_BADGES,
  EXAMPLE_LABEL,
  STATS,
  STEPS,
  TRUST,
  SCHEMES_HEADING,
  VERIFIED_LABEL,
  FOOTER_NOTE,
  type Bilingual,
} from "@/content/landing";

/**
 * The home page. It runs before a language has been chosen, so every line appears twice —
 * Hindi first (the largest single share of the intended audience), then English. Repeating
 * it in all thirteen would be a wall of text on the one screen whose job is to get someone
 * past it.
 *
 * `Pair` is the whole bilingual mechanism: Hindi at full strength, English beneath it at
 * muted weight, so a Hindi reader is not made to hunt past English to find their own line.
 */
/**
 * Every bilingual element on this page renders as a stack, never a concatenation.
 *
 * The previous treatment joined the two languages inline with a middot — "जानिए सरकार
 * से…Find out what help…" — which reads as one run-on string in an unfamiliar script
 * rather than as the same sentence twice. Hindi takes the full size and contrast;
 * English sits directly beneath at 0.8em and muted, so a Hindi reader is never made to
 * parse past English to reach their own line, and an English reader can still find theirs.
 *
 * `lang` is set on each node individually so a screen reader switches voice at the right
 * point and the per-script font stack resolves correctly.
 */
function Pair({ text, className = "" }: { text: Bilingual; className?: string }) {
  return (
    <span className={className}>
      <span lang="hi-IN" className="block">
        {text.hi}
      </span>
      <span
        lang="en-IN"
        className="mt-1 block text-[0.8em] font-normal leading-snug text-text-muted opacity-80"
      >
        {text.en}
      </span>
    </span>
  );
}

/**
 * The card shown beside the hero copy is a real scheme from the registry, rendered with its
 * own published benefit text and document list — not an invented mock. If the rule file
 * changes, the preview changes with it, so the page cannot advertise something the product
 * does not say.
 */
const PREVIEW = SCHEMES.find((s) => s.id === "ignoaps") ?? SCHEMES[0];

const PREVIEW_LABELS = {
  documents: { en: "Papers to carry", hi: "ले जाने वाले कागज़" },
};

const TRUST_ICON = {
  sourced: Link2,
  rules: ShieldCheck,
  private: Lock,
  notGov: Landmark,
} as const;

const BADGE_ICON = {
  free: IndianRupee,
  noAccount: UserX,
  noDatabase: DatabaseZap,
} as const;

/** The trust claims as a badge row — an icon per claim, and both languages stacked. */
function TrustBadges() {
  return (
    <ul className="flex flex-wrap justify-center gap-2">
      {TRUST_BADGES.map((badge) => {
        const Icon = BADGE_ICON[badge.key];
        return (
          <li
            key={badge.key}
            className="flex items-center gap-2 rounded-full border border-accent-soft-border bg-accent-soft px-4 py-2 text-accent"
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={2} />
            <span className="text-base font-semibold leading-tight">
              <span lang="hi-IN" className="block">{badge.text.hi}</span>
              <span lang="en-IN" className="block text-[0.85em] opacity-80">
                {badge.text.en}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function Home() {
  return (
    <div className="w-full">
      {/* Hero */}
      <section className="aurora border-b border-border">
        <div className="measure flex flex-col items-center px-5 py-14 text-center sm:py-20">
          <div className="flex w-full flex-col items-center">
          <TrustBadges />

          <h1 className="font-display mt-8 text-4xl font-extrabold leading-[1.08] text-text sm:text-5xl lg:text-6xl">
            <Pair text={HERO.title} />
          </h1>

          <p className="mt-5 text-lg leading-relaxed sm:text-xl">
            <Pair text={HERO.body} />
          </p>

          <div className="mt-10 w-full">
            <h2 id="pick" className="font-display text-xl font-bold leading-tight text-text">
              <Pair text={HERO.cta} />
            </h2>
            <LanguageGrid
              verifiedLabel={`${VERIFIED_LABEL.hi} — ${VERIFIED_LABEL.en}`}
              className="mt-4"
            />

            {/* The caveat sits beside the choice it applies to, not at the foot of the page. */}
            <div className="mt-5" />
            <Notice>
              <span lang="hi-IN" className="block">{FOOTER_NOTE.hi}</span>
              <span lang="en-IN" className="mt-1 block text-[0.9em] opacity-80">
                {FOOTER_NOTE.en}
              </span>
            </Notice>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-3">
            {STATS.map((stat) => (
              <div
                key={stat.value}
                className="card flex flex-col items-center px-2 py-4 text-center"
              >
                <dt className="font-display text-4xl font-extrabold tabular-nums leading-none text-accent">
                  <CountUp value={Number(stat.value)} />
                </dt>
                <dd className="mt-2 text-sm leading-tight text-text-muted">
                  <span lang="hi-IN" className="block">{stat.label.hi}</span>
                  <span lang="en-IN" className="block opacity-80">{stat.label.en}</span>
                </dd>
              </div>
            ))}
          </dl>
          </div>

          {/*
            The product preview. The single most useful thing a landing page for this can
            show is the artefact itself — what a person walks away with — so this is a
            static rendering of a real result card, using a real scheme's own published
            benefit text, not an invented mock.
          */}
          <div className="mt-12 w-full">
            <p className="mb-3 text-base font-semibold text-text-faint">
              <span lang="hi-IN">{EXAMPLE_LABEL.hi}</span>
              <span aria-hidden="true"> — </span>
              <span lang="en-IN" className="opacity-80">{EXAMPLE_LABEL.en}</span>
            </p>
            <div aria-hidden="true" className="card p-0 text-start shadow-[var(--shadow-lg)]">
              <div className="flex gap-4 rounded-t-2xl bg-granted-soft">
                <div className="w-1.5 shrink-0 rounded-tl-2xl bg-granted" />
                <div className="py-5 pe-5">
                  <p className="font-display text-2xl font-bold leading-tight text-text">
                    {PREVIEW.name}
                  </p>
                  <p className="mt-2 text-lg leading-relaxed text-text">{PREVIEW.benefit}</p>
                </div>
              </div>
              <div className="p-6">
                <p className="text-base font-bold text-text-muted">
                  <span lang="hi-IN" className="block">{PREVIEW_LABELS.documents.hi}</span>
                  <span lang="en-IN" className="block text-[0.85em] opacity-80">
                    {PREVIEW_LABELS.documents.en}
                  </span>
                </p>
                <ul className="mt-3">
                  {PREVIEW.documents.slice(0, 3).map((doc) => (
                    <li
                      key={doc}
                      className="flex items-center gap-3 border-b border-border py-3 text-lg last:border-b-0"
                    >
                      <FileText aria-hidden="true" className="size-5 shrink-0 text-accent" />
                      <span className="truncate">{doc}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-border pt-4 text-base text-text-faint">
                  <span lang="hi-IN">
                    जाँच: {formatCheckedOn(PREVIEW.sources[0]?.checkedOn ?? "", "hi-IN")}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works — a real sequence, so it is numbered and visually connected. */}
      <section className="measure px-5 py-14">
        <ol className="relative">
          {STEPS.map((step, index) => (
            <li key={step.title.en} className="relative flex gap-5 pb-8 last:pb-0">
              {/*
                The connector runs from each marker to the next. It is drawn on the item
                rather than behind the list so it cannot outrun the final step, and it is
                hidden from assistive technology — the ordered list already carries the
                sequence.
              */}
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 start-[1.375rem] top-12 w-0.5 rounded-full bg-accent-soft-border"
                />
              )}
              <span
                aria-hidden="true"
                className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-accent-fill font-display text-xl font-extrabold tabular-nums text-accent-text shadow-[var(--shadow-sm)]"
              >
                {index + 1}
              </span>
              <Reveal delay={index * 90} className="min-w-0 flex-1 pt-1">
                <h2 className="font-display text-xl font-bold leading-tight text-text">
                  <Pair text={step.title} />
                </h2>
                <p className="mt-2 text-base leading-relaxed text-text-muted">
                  <Pair text={step.body} />
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* The six schemes, named and priced from the registry rather than retyped. */}
      <section className="border-y border-border bg-bg-elevated">
        <div className="measure px-5 py-14">
          <h2 className="font-display text-center text-2xl font-extrabold text-text sm:text-3xl">
            <Pair text={SCHEMES_HEADING} />
          </h2>
          <ul className="mt-6 flex flex-col gap-3">
            {SCHEMES.map((scheme) => (
              <li key={scheme.id}>
                {/*
                  A native <details> rather than a scripted accordion: it opens with no
                  JavaScript, is keyboard operable for free, and its open state is exposed
                  to assistive technology without an aria dance. The summary is the whole
                  tap target, so the row is comfortably past 44px.
                */}
                <details className="card group overflow-hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0">
                      <span className="font-display block text-lg font-bold leading-snug text-text">
                        {scheme.name}
                      </span>
                      <span className="mt-1 inline-block rounded-[var(--radius-full)] bg-accent-soft px-3 py-1 text-base font-bold tabular-nums text-accent">
                        {scheme.benefitHeadline}
                      </span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-6 shrink-0 text-text-faint transition-transform group-open:rotate-180"
                      strokeWidth={2}
                    />
                  </summary>
                  <p className="border-t border-border px-5 py-4 text-base leading-relaxed text-text-muted">
                    {scheme.benefit}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why you can trust it */}
      <section className="measure px-5 py-14">
        <div className="grid gap-5 sm:grid-cols-2">
          {TRUST.map((item, index) => (
            <Reveal key={item.title.en} delay={index * 80} className="card pop p-6">
              {(() => {
                const Icon = TRUST_ICON[item.key];
                return (
                  <span className="grid size-11 place-items-center rounded-[var(--radius-md)] bg-accent-soft text-accent">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={2} />
                  </span>
                );
              })()}
              <h2 className="font-display mt-4 text-xl font-bold leading-tight text-text">
                <Pair text={item.title} />
              </h2>
              <p className="mt-2 text-base leading-relaxed text-text-muted">
                <Pair text={item.body} />
              </p>
            </Reveal>
          ))}
        </div>
      </section>


    </div>
  );
}
