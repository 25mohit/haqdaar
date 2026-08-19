import type { Answers } from "@/lib/answers";
import type { Determination, Scheme } from "@/lib/rules/types";

/**
 * Pure and synchronous by design: no network, no model, no clock.
 * This is the only place eligibility is decided.
 */
export function evaluate(answers: Answers, schemes: Scheme[]): Determination[] {
  return schemes.map((scheme) => {
    const failedCriteria = scheme.criteria.filter((c) => !c.test(answers));
    const failed = failedCriteria.map((c) => c.id);

    if (failed.length === 0) {
      return { schemeId: scheme.id, outcome: "qualifies", failed, blocking: null };
    }

    const allWithinReach = failedCriteria.every((c) => c.withinReach?.(answers) === true);
    if (allWithinReach) {
      return { schemeId: scheme.id, outcome: "near_miss", failed, blocking: failedCriteria[0] };
    }

    return { schemeId: scheme.id, outcome: "not_eligible", failed, blocking: null };
  });
}
