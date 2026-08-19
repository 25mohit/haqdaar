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
   * Present only for steps that need an explicit confirm tap (number entry, and the final
   * step). Choice steps omit it — the tapped option is the one big action on that screen.
   */
  primary?: PrimaryAction;
  /** The "not checked by a native speaker" label, on every unreviewed language. */
  notice?: string;
  /** 1-based position among the steps this person will actually see, and the total. */
  step: number;
  stepTotal: number;
  progressLabel: string;
};

/**
 * The chrome shared by every questionnaire screen. One question, its example, the answer
 * control, and a progress bar — the bar is not decoration: a ten-screen form with no sense
 * of an end is a form people abandon, and this audience has no prior model of how long an
 * online form runs.
 *
 * `key` on the animated wrapper is set by the caller, so React remounts it per step and the
 * fade-up actually replays. Reduced motion cancels it in `globals.css`.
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
  step,
  stepTotal,
  progressLabel,
}: QuestionProps) {
  const pct = Math.round((step / stepTotal) * 100);

  return (
    <div dir={dir} className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-8 sm:py-12">
      <div className="mb-8">
        <div
          role="progressbar"
          aria-label={progressLabel}
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={stepTotal}
          className="h-2 w-full overflow-hidden rounded-full bg-neutral-soft"
        >
          <div
            className="h-full rounded-full bg-accent-fill shadow-[0_0_12px_var(--mint-glow)] transition-[width] duration-500 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-lg font-medium tabular-nums text-text-muted">
          {step} / {stepTotal}
        </p>
      </div>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex min-h-12 w-fit items-center gap-2 rounded-xl px-4 py-2 text-xl font-medium text-text-muted transition-colors hover:bg-neutral-soft hover:text-text active:scale-95"
        >
          <span aria-hidden="true">&larr;</span>
          {backLabel}
        </button>
      )}

      <div className="card step-enter flex flex-1 flex-col p-6 sm:p-8">
        <h1
          id="question-label"
          className="font-display text-3xl font-bold leading-tight text-text sm:text-4xl"
        >
          {label}
        </h1>
        <p className="mb-8 mt-3 text-xl leading-relaxed text-text-muted">{example}</p>

        <div className="flex-1">{children}</div>

        {primary && (
          <button
            type="button"
            onClick={primary.onClick}
            disabled={primary.disabled}
            className="sheen pop mt-8 min-h-14 w-full rounded-2xl bg-accent-fill px-6 py-4 text-2xl font-bold text-accent-text shadow-[var(--shadow-sm)] hover:bg-accent-fill-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {primary.label}
          </button>
        )}
      </div>

      {notice && (
        <p className="mt-10 border-t border-border pt-5 text-xl leading-relaxed text-text-muted">
          {notice}
        </p>
      )}
    </div>
  );
}
