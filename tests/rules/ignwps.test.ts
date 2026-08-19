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
  });
});
