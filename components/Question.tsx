"use client";

import type { ReactNode } from "react";

type PrimaryAction = {
  label: string;
  onClick: () => void;
  disabled: boolean;
};

type QuestionProps = {
  dir: "ltr" | "rtl";
  label: string;
  example: string;
  children: ReactNode;
  backLabel: string;
  onBack?: () => void;
  /**
   * Present only for steps that need an explicit confirm tap (free-text/number entry, and
   * the final step). Choice-style steps omit this — selecting an option is itself the one
   * big action for that screen, and immediately advances.
   */
  primary?: PrimaryAction;
  /**
   * Rendered under the primary action when set — today, the "this language has not been
   * checked by a native speaker" label the spec requires on every unreviewed language.
   * It sits last so it never pushes the question or the answer control off a small screen.
   */
  notice?: string;
};

/**
 * The chrome shared by every questionnaire screen: one question, its example text, a slot
 * for the answer control, an optional back button that never clears state (the caller owns
 * all answer state, this component only renders it), and an optional primary confirm button.
 */
export default function Question({
  dir,
  label,
  example,
  children,
  backLabel,
  onBack,
  primary,
  notice,
}: QuestionProps) {
  return (
    <div dir={dir} className="mx-auto flex min-h-dvh max-w-md flex-col p-6">
      <div className="sheet flex flex-1 flex-col">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-8 min-h-12 self-start rounded border border-rule px-5 py-3 text-xl text-ink-soft transition-colors hover:border-stamp hover:text-stamp"
        >
          {backLabel}
        </button>
      )}
      <h1 id="question-label" className="mb-3 text-3xl font-bold leading-tight tracking-tight">
        {label}
      </h1>
      <p className="mb-8 text-xl text-ink-soft">{example}</p>
      <div className="flex-1">{children}</div>
      {primary && (
        <button
          type="button"
          onClick={primary.onClick}
          disabled={primary.disabled}
          className="mt-8 min-h-14 rounded bg-stamp px-6 py-4 text-2xl font-bold text-paper transition-opacity disabled:opacity-35"
        >
          {primary.label}
        </button>
      )}
      {notice && <p className="mt-8 border-t border-rule pt-4 text-xl text-ink-soft">{notice}</p>}
      </div>
    </div>
  );
}
