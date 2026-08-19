"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import SchemeCard from "@/components/SchemeCard";
import PrintButton from "@/components/PrintButton";
import { t } from "@/content/i18n";
import { getLanguage } from "@/lib/languages";
import { takePendingResults, type PendingResults } from "@/lib/resultsStore";
import type { Outcome } from "@/lib/rules/types";
import type { MessageKey } from "@/content/i18n";

/**
 * The rail colour beside each group heading. Colour is never the only signal — the heading
 * states the outcome in words directly beside it, and each card repeats it — but a rail
 * lets someone scanning find the group that matters to them without reading three headings.
 * Negative results are never buried: they get a heading and a rail like the others.
 */
const GROUP_RAIL: Record<Outcome, string> = {
  qualifies: "border-granted-rail",
  near_miss: "border-pending-rail",
  not_eligible: "border-border-strong",
};

const GROUPS: { outcome: Outcome; headingKey: MessageKey }[] = [
  { outcome: "qualifies", headingKey: "results.qualifies.heading" },
  { outcome: "near_miss", headingKey: "results.nearMiss.heading" },
  { outcome: "not_eligible", headingKey: "results.notEligible.heading" },
];

export default function ResultsPage() {
  const params = useParams<{ lang: string }>();
  const router = useRouter();
  const language = getLanguage(params?.lang ?? null);
  const langCode = language.code;
  const dir: "ltr" | "rtl" = language.rtl ? "rtl" : "ltr";

  // `takePendingResults()` clears the in-memory slot on read, so it must run exactly once
  // per mount. A ref guard (rather than a bare useState lazy initializer) keeps that true
  // even if this component's render is invoked more than once for the same mount.
  const consumed = useRef(false);
  const [pending, setPending] = useState<PendingResults | null | undefined>(undefined);

  useEffect(() => {
    if (consumed.current) return;
    consumed.current = true;
    setPending(takePendingResults());
  }, []);

  // Nothing has been read yet (first paint, effect not yet run). Render nothing rather
  // than flash the empty-state screen.
  if (pending === undefined) {
    // Not an empty div: a person on a slow phone sees a blank screen and assumes the app
    // broke. This is announced too, so it is not a purely visual reassurance.
    return (
      <div
        dir={dir}
        role="status"
        aria-live="polite"
        className="measure flex min-h-[50vh] flex-col items-center justify-center gap-4 px-5"
      >
        <span
          aria-hidden="true"
          className="size-10 animate-spin rounded-full border-4 border-border border-t-accent motion-reduce:animate-none"
        />
        <p className="text-lg text-text-muted">{t(langCode, "status.loading")}</p>
      </div>
    );
  }

  // A hard refresh, a direct visit, or a second read: there is nothing to show. This must
  // never render as a bare/empty results page — that would read as "you qualify for
  // nothing", which may be false and is cruel. Send the person back to answer again.
  if (pending === null) {
    return (
      <div
        dir={dir}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-6 px-5 py-16 text-center"
      >
        <h1 className="font-display text-2xl font-extrabold leading-tight text-text">
          {t(langCode, "results.title")}
        </h1>
        <p className="max-w-prose text-xl leading-relaxed text-text-muted">
          {t(langCode, "results.empty.message")}
        </p>
        <button
          type="button"
          onClick={() => router.push(`/${langCode}/questions`)}
          className="min-h-14 rounded-2xl bg-accent px-8 py-4 text-2xl font-semibold text-accent-text shadow-[var(--shadow-sm)] transition-all hover:bg-accent-hover hover:shadow-[var(--shadow-md)] active:scale-[0.99]"
        >
          {t(langCode, "results.empty.action")}
        </button>
      </div>
    );
  }

  return (
    <div dir={dir} className="mx-auto w-full max-w-2xl px-5 py-8">
      {/*
        The page's one h1. Without it the outline started at h2 and a screen-reader user
        landing here had no statement of what the page is before its first group.
      */}
      <h1 className="font-display text-3xl font-extrabold leading-tight text-text">
        {t(langCode, "results.title")}
      </h1>

      <div className="mb-8 mt-5 flex flex-wrap items-center gap-3 print:hidden">
        <PrintButton label={t(langCode, "results.print")} />
      </div>

      <div className="flex flex-col gap-12">
      {GROUPS.map((group) => {
        const items = pending.results.filter((r) => r.outcome === group.outcome);
        if (items.length === 0) return null;
        return (
          <section key={group.outcome}>
            <h2
              className={`font-display mb-5 border-s-4 ps-4 text-2xl font-extrabold leading-tight text-text ${GROUP_RAIL[group.outcome]}`}
            >
              {t(langCode, group.headingKey)}
            </h2>
            <div className="flex flex-col gap-5">
              {items.map((item) => (
                <SchemeCard key={item.schemeId} result={item} langCode={langCode} />
              ))}
            </div>
          </section>
        );
      })}
      <p className="rounded-2xl border border-border bg-surface p-5 text-xl leading-relaxed text-text-muted">
          {t(langCode, "results.disclaimer")}
        </p>
      {!language.nativeSpeakerReviewed && (
        <p className="text-xl leading-relaxed text-text-muted">{t(langCode, "language.unreviewed")}</p>
      )}
      </div>
    </div>
  );
}
