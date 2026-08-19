"use client";

import { Printer } from "lucide-react";

/**
 * A printout is the artefact that actually reaches the counter. Many people in this
 * audience will not carry the phone into the office, or will hand a sheet to a clerk who
 * will not take their phone — so printing is a first-class action, not a browser
 * afterthought, and it sits at the top of the results rather than buried at the end.
 */
export default function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="pop inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-lg)] border border-border bg-surface px-5 py-3 text-lg font-semibold text-text print:hidden"
    >
      <Printer aria-hidden="true" className="size-5" strokeWidth={2} />
      {label}
    </button>
  );
}
