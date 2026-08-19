import type { Answers } from "@/lib/answers";

export type Outcome = "qualifies" | "near_miss" | "not_eligible";

export type Criterion = {
  id: string;
  /** Plain-language statement of the rule, English source of truth. */
  describe: string;
  test: (a: Answers) => boolean;
  /** True when a failing criterion could plausibly change for this person. */
  withinReach?: (a: Answers) => boolean;
};

export type Source = { url: string; checkedOn: string };

export type Scheme = {
  id: string;
  name: string;
  authority: "central" | "state";
  benefit: string;
  documents: string[];
  office: string;
  commonRejections: string[];
  criteria: Criterion[];
  sources: Source[];
  /** True when states commonly add to this benefit by a varying amount. */
  stateTopUpPossible: boolean;
};

export type Determination = {
  schemeId: string;
  outcome: Outcome;
  failed: string[];
  blocking: Criterion | null;
};
