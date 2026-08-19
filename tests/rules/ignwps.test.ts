import { describe, it, expect } from "vitest";
import scheme from "@/lib/rules/ignwps";
import { evaluate } from "@/lib/engine/evaluate";
import type { Answers } from "@/lib/answers";

const base: Answers = {
  ageYears: 45,
  monthlyHouseholdIncomeInr: 1000,
  landOwnedAcres: 0,
  householdSize: 2,
  rationCard: "antyodaya",
  maritalStatus: "widowed",
  hasDisability: false,
  disabilityPercent: null,
  alreadyReceivesGovernmentPension: false,
  stateCode: "KA",
};

describe("ignwps", () => {
  it("cites at least one official source with a check date", () => {
    expect(scheme.sources.length).toBeGreaterThan(0);
    for (const s of scheme.sources) {
      expect(s.url).toMatch(/^https:\/\/[^ ]+\.(gov|nic)\.in/);
      expect(s.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("lists documents, an office, and at least one known rejection reason", () => {
    expect(scheme.documents.length).toBeGreaterThan(0);
    expect(scheme.office.length).toBeGreaterThan(0);
    expect(scheme.commonRejections.length).toBeGreaterThan(0);
  });

  it("qualifies someone who clearly meets every criterion", () => {
    const [d] = evaluate(base, [scheme]);
    expect(d.outcome).toBe("qualifies");
  });

  it("fails at the lower age boundary (39 is below 40)", () => {
    const [d] = evaluate({ ...base, ageYears: 39 }, [scheme]);
    expect(d.failed).toContain("age40to59");
  });

  it("passes exactly at the lower age threshold (40)", () => {
    const [d] = evaluate({ ...base, ageYears: 40 }, [scheme]);
    expect(d.failed).not.toContain("age40to59");
  });

  it("passes exactly at the upper age threshold (59)", () => {
    const [d] = evaluate({ ...base, ageYears: 59 }, [scheme]);
    expect(d.failed).not.toContain("age40to59");
  });

  it("fails at the upper age boundary (60 is above 59 — she moves to IGNOAPS)", () => {
    const [d] = evaluate({ ...base, ageYears: 60 }, [scheme]);
    expect(d.failed).toContain("age40to59");
    // Failing the test is not enough: the reach band must not re-admit her as a
    // near miss. 60 is past the upper bound and she can never return to it.
    expect(d.outcome).toBe("not_eligible");
  });

  it("is not a near miss for the spec's own demo persona, a 67-year-old widow", () => {
    // The exact over-claim this guards: telling a 67-year-old widow she is "close to" a
    // pension she is eight years past, with her husband's death certificate on the
    // checklist and an office to visit for nothing.
    const [d] = evaluate({ ...base, ageYears: 67 }, [scheme]);
    expect(d.failed).toContain("age40to59");
    expect(d.outcome).toBe("not_eligible");
  });

  it("is a near miss at the bottom of the within-reach band (37)", () => {
    const [d] = evaluate({ ...base, ageYears: 37 }, [scheme]);
    expect(d.outcome).toBe("near_miss");
  });

  it("is not eligible just below the within-reach band (36)", () => {
    const [d] = evaluate({ ...base, ageYears: 36 }, [scheme]);
    expect(d.outcome).toBe("not_eligible");
  });

  it("is a near miss, never not-eligible, for someone with no ration card", () => {
    const [d] = evaluate({ ...base, rationCard: "none" }, [scheme]);
    expect(d.failed).toContain("bpl");
    expect(d.outcome).toBe("near_miss");
  });
});
