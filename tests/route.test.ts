// @vitest-environment node
import { describe, it, expect } from "vitest";
import { POST } from "@/app/api/explain/route";

function request(body: unknown): Request {
  return new Request("http://localhost/api/explain", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

const answers = {
  ageYears: 67,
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

describe("POST /api/explain", () => {
  it("rejects a malformed body with 400", async () => {
    const res = await POST(request({ answers: { ageYears: "old" }, langCode: "hi-IN" }));
    expect(res.status).toBe(400);
  });

  it("returns a result for every scheme in the registry", async () => {
    const res = await POST(request({ answers, langCode: "en-IN" }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.results)).toBe(true);
    expect(body.results.length).toBeGreaterThan(0);
  });

  it("orders qualifying schemes first", async () => {
    const res = await POST(request({ answers, langCode: "en-IN" }));
    const { results } = await res.json();
    const rank = { qualifies: 0, near_miss: 1, not_eligible: 2 } as const;
    const ranks = results.map((r: { outcome: keyof typeof rank }) => rank[r.outcome]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it("carries the source and check date through to the client", async () => {
    const res = await POST(request({ answers, langCode: "en-IN" }));
    const { results } = await res.json();
    for (const r of results) {
      expect(r.sources.length).toBeGreaterThan(0);
      expect(r.sources[0].checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
