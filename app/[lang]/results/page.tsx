"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import SchemeCard from "@/components/SchemeCard";
import { t } from "@/content/i18n";
import { getLanguage } from "@/lib/languages";
import { takePendingResults, type PendingResults } from "@/lib/resultsStore";
import type { Outcome } from "@/lib/rules/types";
import type { MessageKey } from "@/content/i18n";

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
    return <div dir={dir} className="min-h-dvh" />;
  }

  // A hard refresh, a direct visit, or a second read: there is nothing to show. This must
  // never render as a bare/empty results page — that would read as "you qualify for
  // nothing", which may be false and is cruel. Send the person back to answer again.
  if (pending === null) {
    return (
      <div
        dir={dir}
        className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 p-6 text-center"
      >
        <p className="text-2xl leading-snug">{t(langCode, "results.empty.message")}</p>
        <button
          type="button"
          onClick={() => router.push(`/${langCode}/questions`)}
          className="min-h-14 rounded bg-stamp px-6 py-4 text-2xl font-bold text-paper"
        >
          {t(langCode, "results.empty.action")}
        </button>
      </div>
    );
  }

  return (
    <div dir={dir} className="mx-auto max-w-md p-6">
      <div className="sheet flex flex-col gap-12">
      {GROUPS.map((group) => {
        const items = pending.results.filter((r) => r.outcome === group.outcome);
        if (items.length === 0) return null;
        return (
          <section key={group.outcome}>
            <h2 className="mb-5 text-[1.7rem] font-extrabold leading-tight tracking-tight">
              {t(langCode, group.headingKey)}
            </h2>
            <div className="flex flex-col gap-6">
              {items.map((item) => (
                <SchemeCard key={item.schemeId} result={item} langCode={langCode} />
              ))}
            </div>
          </section>
        );
      })}
      <p className="border-t border-rule pt-5 text-xl leading-relaxed text-ink-soft">
          {t(langCode, "results.disclaimer")}
        </p>
      {!language.nativeSpeakerReviewed && (
        <p className="text-xl text-ink-soft">{t(langCode, "language.unreviewed")}</p>
      )}
      </div>
    </div>
  );
}
