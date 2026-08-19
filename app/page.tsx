import Link from "next/link";
import { LANGUAGES } from "@/lib/languages";
import { SCHEMES } from "@/lib/rules";
import { APP_NAME } from "@/lib/config";
import {
  HERO,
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
function Pair({ text, className = "" }: { text: Bilingual; className?: string }) {
  return (
    <>
      <span lang="hi-IN" className={className}>
        {text.hi}
      </span>
      <span lang="en-IN" className={`${className} text-text-muted`}>
        {text.en}
      </span>
    </>
  );
}

export default function Home() {
  return (
    <div className="w-full">
      {/* Hero */}
      <section className="border-b border-border bg-bg-elevated">
        <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent-soft-border bg-accent-soft px-4 py-2 text-lg font-medium text-accent">
            {HERO.eyebrow.hi} · {HERO.eyebrow.en}
          </p>

          <h1 className="mt-8 flex flex-col gap-3 text-4xl font-extrabold leading-[1.1] tracking-tight text-text sm:text-6xl">
            <Pair text={HERO.title} />
          </h1>

          <p className="mt-6 flex max-w-2xl flex-col gap-2 text-xl leading-relaxed sm:text-2xl">
            <Pair text={HERO.body} />
          </p>

          <Link
            href="#languages"
            className="mt-10 inline-flex min-h-14 items-center justify-center rounded-2xl bg-accent px-8 py-4 text-2xl font-semibold text-accent-text no-underline shadow-[var(--shadow-md)] transition-all hover:bg-accent-hover hover:shadow-[var(--shadow-lg)] active:scale-[0.99]"
          >
            {HERO.cta.hi} · {HERO.cta.en}
          </Link>

          <dl className="mt-14 grid grid-cols-3 gap-4 border-t border-border pt-8">
            {STATS.map((stat) => (
              <div key={stat.value}>
                <dt className="text-4xl font-extrabold tabular-nums text-accent sm:text-5xl">
                  {stat.value}
                </dt>
                <dd className="mt-1 flex flex-col text-lg leading-snug text-text-muted">
                  <span lang="hi-IN">{stat.label.hi}</span>
                  <span lang="en-IN">{stat.label.en}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* How it works — a real sequence, so it is numbered. */}
      <section className="mx-auto w-full max-w-3xl px-5 py-16">
        <ol className="grid gap-5 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title.en} className="card p-6">
              <span className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-2xl font-bold tabular-nums text-accent">
                {index + 1}
              </span>
              <h2 className="mt-5 flex flex-col gap-1 text-2xl font-bold leading-tight text-text">
                <Pair text={step.title} />
              </h2>
              <p className="mt-3 flex flex-col gap-2 text-lg leading-relaxed">
                <Pair text={step.body} />
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* The six schemes, named from the registry rather than retyped. */}
      <section className="border-y border-border bg-bg-elevated">
        <div className="mx-auto w-full max-w-3xl px-5 py-16">
          <h2 className="flex flex-col gap-1 text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
            <Pair text={SCHEMES_HEADING} />
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {SCHEMES.map((scheme) => (
              <li
                key={scheme.id}
                className="flex gap-4 rounded-2xl border border-border bg-surface p-5"
              >
                <span aria-hidden="true" className="mt-1 text-2xl leading-none text-accent">
                  &#9679;
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold leading-snug text-text">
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
          {TRUST.map((item) => (
            <div key={item.title.en} className="card p-6">
              <h2 className="flex flex-col gap-1 text-2xl font-bold leading-tight text-text">
                <Pair text={item.title} />
              </h2>
              <p className="mt-3 flex flex-col gap-2 text-lg leading-relaxed">
                <Pair text={item.body} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* The actual entry point */}
      <section id="languages" className="border-t border-border bg-bg-elevated scroll-mt-20">
        <div className="mx-auto w-full max-w-3xl px-5 py-16">
          <h2
            id="picker-heading"
            className="flex flex-col gap-1 text-3xl font-extrabold tracking-tight text-text sm:text-4xl"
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
                  className="card card-interactive flex min-h-20 items-center justify-center px-4 py-5 text-center text-2xl font-medium text-text no-underline"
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
