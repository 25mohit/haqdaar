import Link from "next/link";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import { LANGUAGES } from "@/lib/languages";
import { SCHEMES } from "@/lib/rules";
import { APP_NAME } from "@/lib/config";
import { ArrowRight, IndianRupee, UserX, DatabaseZap } from "lucide-react";
import {
  HERO,
  TRUST_BADGES,
  EXAMPLE_LABEL,
  STATS,
  STEPS,
  TRUST,
  SCHEMES_HEADING,
  PICKER_HEADING,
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

const BADGE_ICON = {
  free: IndianRupee,
  noAccount: UserX,
  noDatabase: DatabaseZap,
} as const;

/** The trust claims as a badge row — an icon per claim, and both languages stacked. */
function TrustBadges() {
  return (
    <ul className="flex flex-wrap gap-2">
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
        <div className="mx-auto grid w-full max-w-6xl gap-14 px-5 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
          <TrustBadges />

          <h1 className="font-display mt-8 text-4xl font-extrabold leading-[1.08] text-text sm:text-5xl lg:text-6xl">
            <Pair text={HERO.title} />
          </h1>

          <p className="mt-6 max-w-xl text-xl leading-relaxed sm:text-2xl">
            <Pair text={HERO.body} />
          </p>

          <Link
            href="#languages"
            className="sheen pop mt-10 inline-flex min-h-14 items-center justify-center rounded-2xl bg-accent-fill px-8 py-4 text-2xl font-bold text-accent-text no-underline shadow-[var(--shadow-md)] hover:bg-accent-fill-hover"
          >
            <Pair text={HERO.cta} className="text-start" />
            <ArrowRight aria-hidden="true" className="ms-3 size-7 shrink-0" />
          </Link>

          <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-border pt-8">
            {STATS.map((stat) => (
              <div key={stat.value}>
                <dt className="font-display text-5xl font-extrabold tabular-nums text-accent sm:text-6xl">
                  <CountUp value={Number(stat.value)} />
                </dt>
                <dd className="mt-1 flex flex-col text-lg leading-snug text-text-muted">
                  <span lang="hi-IN">{stat.label.hi}</span>
                  <span lang="en-IN">{stat.label.en}</span>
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
          <div className="hidden lg:block">
            <p className="mb-3 text-base font-semibold text-text-faint">
              <span lang="hi-IN">{EXAMPLE_LABEL.hi}</span>
              <span aria-hidden="true"> — </span>
              <span lang="en-IN" className="opacity-80">{EXAMPLE_LABEL.en}</span>
            </p>
            <div aria-hidden="true" className="card rotate-[1.2deg] p-0 shadow-[var(--shadow-lg)]">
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
                      <span className="text-xl leading-none text-accent">&#9744;</span>
                      <span className="truncate">{doc}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-border pt-4 text-base text-text-faint">
                  {PREVIEW.sources[0]?.checkedOn}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works — a real sequence, so it is numbered. */}
      <section className="mx-auto w-full max-w-3xl px-5 py-16">
        <ol className="grid gap-5 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title.en}>
              <Reveal delay={index * 90} className="card pop h-full p-6">
              <span className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-2xl font-bold tabular-nums text-accent">
                {index + 1}
              </span>
              <h2 className="font-display mt-5 text-2xl font-bold leading-tight text-text">
                <Pair text={step.title} />
              </h2>
              <p className="mt-3 text-lg leading-relaxed">
                <Pair text={step.body} />
              </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* The six schemes, named from the registry rather than retyped. */}
      <section className="border-y border-border bg-bg-elevated">
        <div className="mx-auto w-full max-w-3xl px-5 py-16">
          <h2 className="font-display text-3xl font-extrabold text-text sm:text-4xl">
            <Pair text={SCHEMES_HEADING} />
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {SCHEMES.map((scheme) => (
              <li
                key={scheme.id}
                className="pop flex gap-4 rounded-2xl border border-border bg-surface p-5"
              >
                <span aria-hidden="true" className="mt-1 text-2xl leading-none text-accent">
                  &#9679;
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-semibold leading-snug text-text">
                    {scheme.name}
                  </h3>
                  <p className="mt-1 text-lg leading-relaxed text-text-muted">
                    {scheme.benefit}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why you can trust it */}
      <section className="mx-auto w-full max-w-3xl px-5 py-16">
        <div className="grid gap-5 sm:grid-cols-2">
          {TRUST.map((item, index) => (
            <Reveal
              key={item.title.en}
              delay={index * 80}
              className="card pop p-6"
            >
              <h2 className="font-display text-2xl font-bold leading-tight text-text">
                <Pair text={item.title} />
              </h2>
              <p className="mt-3 text-lg leading-relaxed">
                <Pair text={item.body} />
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* The actual entry point */}
      <section id="languages" className="border-t border-border bg-bg-elevated scroll-mt-20">
        <div className="mx-auto w-full max-w-3xl px-5 py-16">
          <h2
            id="picker-heading"
            className="font-display text-3xl font-extrabold text-text sm:text-4xl"
          >
            <Pair text={PICKER_HEADING} />
          </h2>

          <ul
            aria-labelledby="picker-heading"
            className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3"
          >
            {LANGUAGES.map((lang) => (
              <li key={lang.code}>
                <Link
                  href={`/${lang.code}/questions`}
                  dir={lang.rtl ? "rtl" : "ltr"}
                  lang={lang.code}
                  className="card pop flex min-h-20 items-center justify-center px-4 py-5 text-center text-2xl font-medium text-text no-underline"
                >
                  {lang.nativeLabel}
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-lg leading-relaxed text-text-muted">
            <span lang="hi-IN">{FOOTER_NOTE.hi}</span>
            <span lang="en-IN">{FOOTER_NOTE.en}</span>
          </p>
        </div>
      </section>

      <footer className="mx-auto w-full max-w-3xl px-5 py-10 text-lg text-text-faint">
        {APP_NAME}
      </footer>
    </div>
  );
}
