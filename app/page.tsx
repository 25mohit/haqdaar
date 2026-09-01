import Reveal from "@/components/Reveal";
import Notice from "@/components/Notice";
import { formatCheckedOn } from "@/lib/formatDate";
import CountUp from "@/components/CountUp";
import LanguageGrid from "@/components/LanguageGrid";
import HeroArt from "@/components/HeroArt";
import { SCHEMES } from "@/lib/rules";
import { LANGUAGES } from "@/lib/languages";
import {
  IndianRupee,
  UserX,
  DatabaseZap,
  FileText,
  ArrowDown,
  ArrowRight,
  Link2,
  ShieldCheck,
  Lock,
  Landmark,
  CheckCircle2,
} from "lucide-react";
import {
  HERO,
  TRUST_BADGES,
  STATS,
  STEPS,
  TRUST,
  SCHEMES_HEADING,
  SECTION,
  CLOSING,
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
 * The page is laid out on the `--wide` frame rather than the reading measure, because it
 * is a page of grids: a hero with an image beside the copy, a thirteen-tile picker, and
 * three card grids. Prose inside those sections is still capped at a comfortable measure —
 * see the `--measure` / `--wide` comment in `globals.css` for the rule.
 */

/**
 * Every bilingual element on this page renders as a stack, never a concatenation.
 *
 * The previous treatment joined the two languages inline with a middot — "जानिए सरकार
 * से…Find out what help…" — which reads as one run-on string in an unfamiliar script
 * rather than as the same sentence twice. Hindi takes the full size and contrast;
 * English sits directly beneath at 0.78em and muted, so a Hindi reader is never made to
 * parse past English to reach their own line, and an English reader can still find theirs.
 *
 * `lang` is set on each node individually so a screen reader switches voice at the right
 * point and the per-script font stack resolves correctly.
 */
function Pair({
  text,
  className = "",
  size = "body",
}: {
  text: Bilingual;
  className?: string;
  /**
   * `display` is for the page's large headings. At 0.78em an English line under a 56px
   * Hindi heading is itself 44px, which is not a secondary line — it is a second heading
   * competing with the first. Dropping it to 0.56em restores the hierarchy without
   * making it small: on the hero it still lands around 31px.
   */
  size?: "body" | "display";
}) {
  return (
    <span className={className}>
      <span lang="hi-IN" className="block">
        {text.hi}
      </span>
      <span
        lang="en-IN"
        className={`block font-normal leading-snug text-text-muted ${
          size === "display" ? "mt-3 text-[0.56em]" : "mt-1.5 text-[0.78em]"
        }`}
      >
        {text.en}
      </span>
    </span>
  );
}

/**
 * The card shown on the page is a real scheme from the registry, rendered with its own
 * published benefit text and document list — not an invented mock. If the rule file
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

/** The counts are read off the registry and the roster, never retyped. */
const STAT_VALUE: Record<(typeof STATS)[number]["key"], number> = {
  schemes: SCHEMES.length,
  languages: LANGUAGES.length,
  stored: 0,
};

/** The trust claims as a badge row — an icon per claim, and both languages stacked. */
function TrustBadges() {
  return (
    <ul className="flex flex-wrap gap-2">
      {TRUST_BADGES.map((badge) => {
        const Icon = BADGE_ICON[badge.key];
        return (
          <li
            key={badge.key}
            className="pill border border-accent-soft-border bg-accent-soft text-accent"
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

/** An eyebrow above a section heading, with a short rule to anchor it to the left edge. */
function Eyebrow({ text }: { text: Bilingual }) {
  return (
    <p className="eyebrow">
      <span aria-hidden="true" className="h-px w-6 bg-accent" />
      <span lang="hi-IN">{text.hi}</span>
      <span aria-hidden="true" className="text-text-faint">/</span>
      <span lang="en-IN">{text.en}</span>
    </p>
  );
}

export default function Home() {
  return (
    <div className="w-full">
      {/*
        Hero. Two columns from `lg` up: the argument on one side, the artefact on the
        other. Below that it stacks, and the illustration is dropped entirely rather than
        squeezed — on a 360px phone it would cost a full screen of scrolling to say
        something the heading has already said.
      */}
      <section className="aurora border-b border-border">
        <div className="frame px-5 py-14 sm:px-8 sm:py-20 lg:py-24">
          <TrustBadges />

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="min-w-0">
            <h1 className="font-display text-4xl font-extrabold leading-[1.06] text-text sm:text-5xl lg:text-[3.5rem]">
              <Pair text={HERO.title} size="display" />
            </h1>

            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed sm:text-xl">
              <Pair text={HERO.body} />
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#pick" className="btn-primary sheen pop">
                <span className="flex flex-col items-start leading-tight">
                  <span lang="hi-IN">{HERO.start.hi}</span>
                  <span lang="en-IN" className="text-[0.8em] font-semibold opacity-85">
                    {HERO.start.en}
                  </span>
                </span>
                <ArrowDown aria-hidden="true" className="size-5 shrink-0" strokeWidth={2.5} />
              </a>
              <a href="#how" className="btn-secondary pop">
                <span className="flex flex-col items-start leading-tight">
                  <span lang="hi-IN">{HERO.howLink.hi}</span>
                  <span lang="en-IN" className="text-[0.8em] font-normal text-text-muted">
                    {HERO.howLink.en}
                  </span>
                </span>
              </a>
            </div>

            <p className="mt-5 text-base leading-snug text-text-faint">
              <span lang="hi-IN" className="block">{HERO.duration.hi}</span>
              <span lang="en-IN" className="mt-1 block">{HERO.duration.en}</span>
            </p>

            {/*
              The three counts, as a rule-separated row rather than three large boxes. As
              cards they were the heaviest objects on the page while carrying the least —
              a "0" in 48px type outweighed the headline above it.
            */}
            <dl className="mt-10 flex flex-wrap items-start gap-x-8 gap-y-5 border-t border-border pt-7 sm:gap-x-12">
              {STATS.map((stat) => (
                <div key={stat.key} className="min-w-0">
                  <dt className="font-display text-3xl font-extrabold tabular-nums leading-none text-accent sm:text-4xl">
                    <CountUp value={STAT_VALUE[stat.key]} />
                  </dt>
                  <dd className="mt-2 text-sm leading-tight text-text-muted">
                    <span lang="hi-IN" className="block">{stat.label.hi}</span>
                    <span lang="en-IN" className="block text-text-faint">{stat.label.en}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div aria-hidden="true" className="hidden lg:block">
            <HeroArt className="mx-auto max-w-[32rem]" />
          </div>
          </div>
        </div>
      </section>

      {/*
        The picker. It gets its own full-width band and the page's first anchor, because
        choosing a language IS the product's front door — every other section on this page
        exists to get someone to this grid.
      */}
      <section id="pick" className="ruled scroll-mt-20 border-b border-border bg-bg">
        <div className="frame px-5 py-14 sm:px-8 sm:py-20">
          <div className="max-w-[var(--measure)]">
            <Eyebrow text={SECTION.pickerEyebrow} />
            <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight text-text sm:text-4xl">
              <Pair text={HERO.cta} size="display" />
            </h2>
          </div>

          <LanguageGrid
            verifiedLabel={`${VERIFIED_LABEL.hi} — ${VERIFIED_LABEL.en}`}
            className="mt-8"
          />

          {/* The caveat sits beside the choice it applies to, not at the foot of the page. */}
          <div className="mt-6 max-w-[var(--measure)]">
            <Notice>
              <span lang="hi-IN" className="block">{FOOTER_NOTE.hi}</span>
              <span lang="en-IN" className="mt-1 block text-[0.9em] opacity-80">
                {FOOTER_NOTE.en}
              </span>
            </Notice>
          </div>
        </div>
      </section>

      {/* How it works — a real sequence, so it is numbered and visually connected. */}
      <section id="how" className="scroll-mt-20 border-b border-border bg-bg-elevated">
        <div className="frame px-5 py-14 sm:px-8 sm:py-20">
          <div className="max-w-[var(--measure)]">
            <Eyebrow text={SECTION.stepsEyebrow} />
            <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight text-text sm:text-4xl">
              <Pair text={SECTION.stepsHeading} size="display" />
            </h2>
          </div>

          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
            {STEPS.map((step, index) => (
              <li key={step.title.en} className="relative flex gap-5 md:flex-col md:gap-0">
                {/*
                  The connector runs from each marker to the next: vertically in the stacked
                  layout, horizontally across the three-column one. It is drawn on the item
                  rather than behind the list so it cannot outrun the final step, and it is
                  hidden from assistive technology — the ordered list already carries the
                  sequence.
                */}
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 start-[1.375rem] top-14 w-0.5 rounded-full bg-accent-soft-border md:bottom-auto md:end-0 md:start-16 md:top-[1.375rem] md:h-0.5 md:w-auto"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="bubble relative z-10 bg-accent-fill font-display text-xl font-extrabold tabular-nums text-accent-text shadow-[var(--shadow-sm)]"
                >
                  {index + 1}
                </span>
                <Reveal delay={index * 90} className="min-w-0 flex-1 pt-1 md:pt-6">
                  <h3 className="font-display text-xl font-bold leading-tight text-text">
                    <Pair text={step.title} />
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-text-muted">
                    <Pair text={step.body} />
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/*
        The product preview. The single most useful thing a landing page for this can show
        is the artefact itself — what a person walks away with — so this is a static
        rendering of a real result card, using a real scheme's own published benefit text,
        not an invented mock.
      */}
      <section className="border-b border-border bg-bg">
        <div className="frame grid items-start gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div className="min-w-0 lg:sticky lg:top-28">
            <Eyebrow text={SECTION.exampleEyebrow} />
            <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight text-text sm:text-4xl">
              <Pair text={SECTION.exampleHeading} size="display" />
            </h2>
            <p className="mt-5 text-base leading-relaxed text-text-muted">
              <Pair text={SECTION.exampleSub} />
            </p>
          </div>

          <div aria-hidden="true" className="card card-feature min-w-0 overflow-hidden p-0 text-start">
            <div className="flex gap-4 bg-granted-soft">
              <div className="w-1.5 shrink-0 bg-granted-rail" />
              <div className="min-w-0 py-6 pe-6">
                <p className="font-display text-2xl font-bold leading-tight text-text">
                  {PREVIEW.name}
                </p>
                <p className="mt-3 text-lg leading-relaxed text-text">{PREVIEW.benefit}</p>
              </div>
            </div>
            <div className="p-6 sm:p-7">
              <p className="text-base font-bold text-text-muted">
                <span lang="hi-IN" className="block">{PREVIEW_LABELS.documents.hi}</span>
                <span lang="en-IN" className="block text-[0.85em] font-normal opacity-80">
                  {PREVIEW_LABELS.documents.en}
                </span>
              </p>
              <ul className="mt-4">
                {PREVIEW.documents.slice(0, 3).map((doc) => (
                  <li
                    key={doc}
                    className="flex items-start gap-3 border-b border-border py-3 text-lg leading-relaxed last:border-b-0"
                  >
                    <FileText aria-hidden="true" className="mt-1 size-5 shrink-0 text-accent" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-border pt-4 text-base text-text-faint">
                <span lang="hi-IN">
                  जाँच: {formatCheckedOn(PREVIEW.sources[0]?.checkedOn ?? "", "hi-IN")}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/*
        The schemes, named and priced from the registry rather than retyped.

        These were `<details>` accordions, which hid the one thing a visitor came to find
        out — what each scheme actually pays — behind six taps. The benefit text is two or
        three sentences; there was nothing here worth collapsing.
      */}
      <section className="border-b border-border bg-bg-elevated">
        <div className="frame px-5 py-14 sm:px-8 sm:py-20">
          <div className="max-w-[var(--measure)]">
            <Eyebrow text={SECTION.schemesEyebrow} />
            <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight text-text sm:text-4xl">
              <Pair text={SCHEMES_HEADING} size="display" />
            </h2>
            <p className="mt-5 text-base leading-relaxed text-text-muted">
              <Pair text={SECTION.schemesSub} />
            </p>
          </div>

          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {SCHEMES.map((scheme, index) => (
              <li key={scheme.id} className="min-w-0">
                <Reveal delay={index * 60} className="h-full">
                  <article className="card pop flex h-full flex-col p-6">
                    {/*
                      The amount leads. For someone deciding whether this page is worth two
                      minutes, "₹5 lakh a year" is the whole argument, and it was previously
                      a small pill under a long scheme name.
                    */}
                    <p className="font-display text-3xl font-extrabold leading-none tabular-nums text-accent">
                      {scheme.benefitHeadline}
                    </p>
                    <h3 className="font-display mt-4 text-lg font-bold leading-snug text-text">
                      {scheme.name}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-text-muted">
                      {scheme.benefit}
                    </p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why you can trust it */}
      <section className="border-b border-border bg-bg">
        <div className="frame px-5 py-14 sm:px-8 sm:py-20">
          <div className="max-w-[var(--measure)]">
            <Eyebrow text={SECTION.trustEyebrow} />
            <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight text-text sm:text-4xl">
              <Pair text={SECTION.trustHeading} size="display" />
            </h2>
          </div>

          <div className="mt-10 grid items-stretch gap-4 sm:grid-cols-2">
            {TRUST.map((item, index) => {
              const Icon = TRUST_ICON[item.key];
              return (
                <Reveal key={item.title.en} delay={index * 80} className="h-full">
                  <div className="card pop flex h-full flex-col p-6">
                    <span className="bubble bubble-square bubble-lg bg-accent-soft text-accent">
                      <Icon aria-hidden="true" className="size-7" strokeWidth={2} />
                    </span>
                    <h3 className="font-display mt-5 text-lg font-bold leading-tight text-text">
                      <Pair text={item.title} />
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-text-muted">
                      <Pair text={item.body} />
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/*
        The closing band. A reader who has scrolled this far has passed the picker and
        would otherwise have to scroll back up to act — this is the same door, at the
        bottom of the page.
      */}
      <section className="aurora">
        <div className="frame flex flex-col items-center gap-6 px-5 py-16 text-center sm:px-8 sm:py-20">
          <span className="bubble bubble-lg bg-accent-soft text-accent">
            <CheckCircle2 aria-hidden="true" className="size-8" strokeWidth={2} />
          </span>
          <h2 className="font-display max-w-[30rem] text-3xl font-extrabold leading-tight text-text sm:text-4xl">
            <Pair text={CLOSING.title} size="display" />
          </h2>
          <p className="max-w-[34rem] text-base leading-relaxed text-text-muted">
            <span lang="hi-IN" className="block">{CLOSING.body.hi}</span>
            <span lang="en-IN" className="mt-1 block text-text-faint">{CLOSING.body.en}</span>
          </p>
          <a href="#pick" className="btn-primary sheen pop mt-2">
            <span className="flex flex-col items-start leading-tight">
              <span lang="hi-IN">{HERO.cta.hi}</span>
              <span lang="en-IN" className="text-[0.8em] font-semibold opacity-85">
                {HERO.cta.en}
              </span>
            </span>
            <ArrowRight aria-hidden="true" className="size-5 shrink-0 rtl:rotate-180" strokeWidth={2.5} />
          </a>
        </div>
      </section>
    </div>
  );
}
