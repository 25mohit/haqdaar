// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { SCHEMES } from "@/lib/rules";
import { evaluate } from "@/lib/engine/evaluate";
import { AnswersSchema } from "@/lib/answers";
import { POST } from "@/app/api/explain/route";
import { RATE_LIMIT, __resetRateLimitForTests } from "@/lib/rateLimit";

beforeEach(() => __resetRateLimitForTests());

// Delegates to the real (stub, offline) `explain` by default. The one degradation test below
// overrides this for a single call with `mockImplementationOnce` so it can force a rejection
// for exactly one scheme without touching lib/explain/client.ts itself.
const { mockExplain } = vi.hoisted(() => ({ mockExplain: vi.fn() }));

vi.mock("@/lib/explain/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/explain/client")>();
  mockExplain.mockImplementation(actual.explain);
  return { ...actual, explain: mockExplain };
});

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

  it("degrades one scheme to fallback content instead of failing the whole response when its explanation call rejects", async () => {
    // The route's Promise.all(determinations.map(...)) invokes explain() synchronously in
    // SCHEMES order, so the first call it makes is for SCHEMES[0]. mockImplementationOnce
    // overrides exactly that one call; every other scheme still goes through the real
    // (stub, offline) explain/verify chain.
    mockExplain.mockImplementationOnce(async () => {
      throw new Error("boom");
    });

    const res = await POST(request({ answers, langCode: "en-IN" }));
    expect(res.status).toBe(200);
    const { results } = await res.json();

    expect(results).toHaveLength(SCHEMES.length);

    const degradedScheme = SCHEMES[0];
    const degraded = results.find(
      (r: { schemeId: string }) => r.schemeId === degradedScheme.id,
    );
    expect(degraded).toBeDefined();

    // outcome, sources and stateTopUpPossible come from the engine and the registry, not
    // from the failed call, so they must be untouched by the rejection.
    const expectedOutcome = evaluate(AnswersSchema.parse(answers), SCHEMES).find(
      (d) => d.schemeId === degradedScheme.id,
    )!.outcome;
    expect(degraded.outcome).toBe(expectedOutcome);
    expect(degraded.sources).toEqual(degradedScheme.sources);
    expect(degraded.stateTopUpPossible).toBe(degradedScheme.stateTopUpPossible);

    // the explanation itself is a usable entry built from the scheme's own fields, not a
    // hole the UI would have to special-case.
    expect(degraded.explanation.headline).toBe(degradedScheme.name);
    expect(degraded.explanation.whatYouGet).toBe(degradedScheme.benefit);
    expect(degraded.explanation.documents).toEqual(degradedScheme.documents);
    expect(degraded.explanation.whereToGo).toBe(degradedScheme.office);
    expect(degraded.explanation.whyRejected).toEqual(degradedScheme.commonRejections);
    expect(typeof degraded.explanation.nextStep).toBe("string");
    expect(degraded.explanation.nextStep.length).toBeGreaterThan(0);

    // every other scheme still went through the real explain/verify chain untouched.
    const others = results.filter(
      (r: { schemeId: string }) => r.schemeId !== degradedScheme.id,
    );
    expect(others).toHaveLength(SCHEMES.length - 1);
  });

  it("carries every failed criterion's own words through to the client, not just the first", async () => {
    // `Determination.blocking` is only failedCriteria[0], so the route must send the whole
    // set: a person failing two rules must be told about both, not one arbitrary one.
    const res = await POST(request({ answers, langCode: "en-IN" }));
    const { results } = await res.json();

    const parsed = AnswersSchema.parse(answers);
    const determinations = evaluate(parsed, SCHEMES);

    for (const r of results) {
      const scheme = SCHEMES.find((s) => s.id === r.schemeId)!;
      const determination = determinations.find((d) => d.schemeId === r.schemeId)!;
      const expected = scheme.criteria
        .filter((c) => determination.failed.includes(c.id))
        .map((c) => c.describe);
      expect(r.failedCriteria, `${r.schemeId} failed criteria`).toEqual(expected);
    }

    // the 67-year-old widow in `answers` fails PM-KISAN on land AND is not close on it,
    // so at least one scheme must actually carry a non-empty list — otherwise this test
    // would pass vacuously on six empty arrays.
    expect(results.some((r: { failedCriteria: string[] }) => r.failedCriteria.length > 0)).toBe(
      true,
    );
  });

  it("never echoes the request body back to the client on success", async () => {
    const res = await POST(request({ answers, langCode: "en-IN" }));
    const body = await res.json();

    expect(Object.keys(body)).toEqual(["results"]);

    const answerFieldNames = Object.keys(answers);
    for (const r of body.results) {
      const keys = new Set(Object.keys(r));
      expect(keys.has("answers")).toBe(false);
      expect(keys.has("langCode")).toBe(false);
      for (const field of answerFieldNames) {
        expect(keys.has(field)).toBe(false);
      }
    }
  });

  it("returns exactly { error: 'invalid_request' } on a malformed body, nothing else", async () => {
    const res = await POST(request({ answers: { ageYears: "old" }, langCode: "hi-IN" }));
    const body = await res.json();

    expect(body).toEqual({ error: "invalid_request" });
    expect(Object.keys(body)).toEqual(["error"]);
  });
});

describe("POST /api/explain rate limiting", () => {
  it("returns 429 with a Retry-After header once a caller exceeds the window", async () => {
    __resetRateLimitForTests();
    const headers = { "content-type": "application/json", "x-forwarded-for": "203.0.113.9" };
    const send = () =>
      POST(
        new Request("http://localhost/api/explain", {
          method: "POST",
          body: JSON.stringify({ answers, langCode: "en-IN" }),
          headers,
        }),
      );

    for (let i = 0; i < RATE_LIMIT.MAX_REQUESTS_PER_WINDOW; i++) {
      expect((await send()).status, `request ${i + 1}`).toBe(200);
    }

    const blocked = await send();
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    // The refusal says nothing about the caller and echoes nothing they sent.
    expect(await blocked.json()).toEqual({ error: "rate_limited" });
  });

  it("does not let one caller's limit block a different caller", async () => {
    __resetRateLimitForTests();
    const body = JSON.stringify({ answers, langCode: "en-IN" });
    const send = (ip: string) =>
      POST(
        new Request("http://localhost/api/explain", {
          method: "POST",
          body,
          headers: { "content-type": "application/json", "x-forwarded-for": ip },
        }),
      );

    for (let i = 0; i < RATE_LIMIT.MAX_REQUESTS_PER_WINDOW; i++) await send("198.51.100.1");
    expect((await send("198.51.100.1")).status).toBe(429);
    expect((await send("198.51.100.2")).status).toBe(200);
  });
});
