import { describe, it, expect } from "vitest";
import pmjjby from "@/lib/rules/pmjjby";
import pmsby from "@/lib/rules/pmsby";
import { evaluate } from "@/lib/engine/evaluate";
import { YOUNG_WORKER, itHasTheBasics, itEnforcesAgeBand } from "./newSchemes.shared";

describe("pmjjby", () => {
  itHasTheBasics(pmjjby);
  itEnforcesAgeBand(pmjjby, "age18to50", 18, 50);

  it("qualifies a 30-year-old regardless of income, land or ration card", () => {
    const rich = { ...YOUNG_WORKER, monthlyHouseholdIncomeInr: 200000, rationCard: "none" as const };
    expect(evaluate(rich, [pmjjby])[0].outcome).toBe("qualifies");
  });

  it("warns about the 30-day waiting period before full cover starts", () => {
    expect(pmjjby.benefit).toMatch(/first 30 days.*only death from an accident/);
  });

  it("says plainly that it costs money", () => {
    expect(pmjjby.benefit).toContain("₹436 a year");
  });
});

describe("pmsby", () => {
  itHasTheBasics(pmsby);
  itEnforcesAgeBand(pmsby, "age18to70", 18, 70);

  it("states the partial-disability amount, not only the headline figure", () => {
    expect(pmsby.benefit).toContain("₹1 lakh for permanent partial disability");
  });

  it("says plainly that it costs money", () => {
    expect(pmsby.benefit).toContain("₹20 a year");
  });
});
