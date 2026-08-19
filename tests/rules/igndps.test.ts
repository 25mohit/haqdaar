import { describe, it, expect } from "vitest";
import scheme from "@/lib/rules/igndps";
import { evaluate } from "@/lib/engine/evaluate";
import type { Answers } from "@/lib/answers";

const base: Answers = {
  ageYears: 45,
  monthlyHouseholdIncomeInr: 1000,
  landOwnedAcres: 0,
  householdSize: 2,
  rationCard: "antyodaya",
  maritalStatus: "single",
  hasDisability: true,
  disabilityPercent: 80,
  alreadyReceivesGovernmentPension: false,
  stateCode: "KA",
};

describe("igndps", () => {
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

  it("fails at the lower age boundary (17 is below 18)", () => {
    const [d] = evaluate({ ...base, ageYears: 17 }, [scheme]);
    expect(d.failed).toContain("age18to59");
  });

  it("passes exactly at the lower age threshold (18)", () => {
    const [d] = evaluate({ ...base, ageYears: 18 }, [scheme]);
    expect(d.failed).not.toContain("age18to59");
  });

  it("passes exactly at the upper age threshold (59)", () => {
    const [d] = evaluate({ ...base, ageYears: 59 }, [scheme]);
    expect(d.failed).not.toContain("age18to59");
  });

  it("fails at the upper age boundary (60 is above 59)", () => {
    const [d] = evaluate({ ...base, ageYears: 60 }, [scheme]);
    expect(d.failed).toContain("age18to59");
  });

  it("does not test a disability percentage — a low but nonzero percentage still passes", () => {
    const [d] = evaluate({ ...base, disabilityPercent: 10 }, [scheme]);
    expect(d.failed).not.toContain("hasDisabilityCertificate");
  });

  it("is a near miss, never not-eligible, for someone with no ration card", () => {
    const [d] = evaluate({ ...base, rationCard: "none" }, [scheme]);
    expect(d.failed).toContain("bpl");
    expect(d.outcome).toBe("near_miss");
  });
});
