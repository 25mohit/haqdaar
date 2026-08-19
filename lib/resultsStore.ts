import type { Explanation } from "@/lib/explain/client";
import type { Outcome, Source } from "@/lib/rules/types";

export type ExplainResultItem = {
  schemeId: string;
  outcome: Outcome;
  explanation: Explanation;
  sources: Source[];
  stateTopUpPossible: boolean;
};

export type PendingResults = {
  results: ExplainResultItem[];
  langCode: string;
};

/**
 * Passes one /api/explain response from the questionnaire to the results page without
 * persisting it anywhere. This is a plain module-level variable, not a browser storage API:
 * it lives only in this JS module's memory for the lifetime of the tab, and Next.js
 * client-side navigation (Link/router.push, no full page reload) keeps that memory intact
 * between the two routes. A hard refresh or a fresh tab on /[lang]/results empties it, which
 * is the point — nothing here should outlive the one flow it was set for.
 *
 * `takePendingResults` clears the slot on read so a stale answer set can never leak into a
 * later, unrelated visit to the results page.
 */
let pending: PendingResults | null = null;

export function setPendingResults(value: PendingResults): void {
  pending = value;
}

export function takePendingResults(): PendingResults | null {
  const value = pending;
  pending = null;
  return value;
}
