import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { explain, isStub } from "@/lib/explain/client";
import type { Scheme } from "@/lib/rules/types";

const { mockParse } = vi.hoisted(() => ({ mockParse: vi.fn() }));

// Mocking the SDK's constructor keeps the degradation-path tests below from ever opening a
// socket: `messages.parse` is fully stubbed, so no request leaves the process. Vitest hoists
// this above the static imports above, so `explain()` picks up the mocked constructor.
vi.mock("@anthropic-ai/sdk", () => ({
  default: vi.fn().mockImplementation(function MockAnthropic(this: { messages: unknown }) {
    this.messages = { parse: mockParse };
  }),
}));

const scheme: Scheme = {
  id: "fixture",
  name: "Fixture Pension",
  authority: "central",
  benefit: "₹1,000 a month",
  documents: ["Aadhaar card", "Bank passbook"],
  office: "Block Development Office",
  commonRejections: ["Name spelled differently on Aadhaar and passbook"],
  stateTopUpPossible: true,
  sources: [{ url: "https://example.gov.in/f", checkedOn: "2026-08-19" }],
  criteria: [
    { id: "age60", describe: "You are 60 or older", test: () => true },
    { id: "income", describe: "Your household income is below the limit", test: () => true },
  ],
};

describe("explain", () => {
  beforeEach(() => {
    delete process.env.ANTHROPIC_API_KEY;
  });

  it("runs in stub mode with no API key", () => {
    expect(isStub()).toBe(true);
  });

  it("returns the rule file's own content as the stub explanation", async () => {
    const out = await explain({
      scheme,
      determination: { schemeId: "fixture", outcome: "qualifies", failed: [], blocking: null },
      langCode: "en-IN",
    });
    expect(out.whatYouGet).toContain("₹1,000");
    expect(out.documents).toEqual(["Aadhaar card", "Bank passbook"]);
    expect(out.whereToGo).toContain("Block Development Office");
  });

  it("never returns an empty document list when the scheme has documents", async () => {
    const out = await explain({
      scheme,
      determination: { schemeId: "fixture", outcome: "qualifies", failed: [], blocking: null },
      langCode: "hi-IN",
    });
    expect(out.documents.length).toBe(2);
  });

  it("stub next step for near_miss uses the blocking criterion's own description", async () => {
    const blocking = scheme.criteria[1];
    const out = await explain({
      scheme,
      determination: {
        schemeId: "fixture",
        outcome: "near_miss",
        failed: [blocking.id],
        blocking,
      },
      langCode: "en-IN",
    });
    expect(out.nextStep).toBe("Your household income is below the limit");
  });

  it("stub next step for not_eligible falls back to the failed criteria's own descriptions, not a content-free message", async () => {
    const out = await explain({
      scheme,
      determination: {
        schemeId: "fixture",
        outcome: "not_eligible",
        failed: ["age60", "income"],
        blocking: null,
      },
      langCode: "en-IN",
    });
    expect(out.nextStep).toBe("You are 60 or older Your household income is below the limit");
  });

  it("stub next step for not_eligible with no failed ids falls back to the generic message", async () => {
    const out = await explain({
      scheme,
      determination: { schemeId: "fixture", outcome: "not_eligible", failed: [], blocking: null },
      langCode: "en-IN",
    });
    expect(out.nextStep).toBe("This does not apply to you right now.");
  });
});

describe("explain - degradation paths", () => {
  beforeEach(() => {
    mockParse.mockReset();
  });

  afterEach(() => {
    // The dummy key must never leak into a later test's process.env.
    delete process.env.ANTHROPIC_API_KEY;
  });

  it("returns the stub when messages.parse throws, with no network call reaching the SDK's transport", async () => {
    process.env.ANTHROPIC_API_KEY = "sk-ant-test-dummy-key";
    mockParse.mockRejectedValueOnce(new Error("simulated network failure"));

    const out = await explain({
      scheme,
      determination: { schemeId: "fixture", outcome: "qualifies", failed: [], blocking: null },
      langCode: "en-IN",
    });

    expect(mockParse).toHaveBeenCalledTimes(1);
    expect(out.whatYouGet).toContain("₹1,000");
    expect(out.documents).toEqual(["Aadhaar card", "Bank passbook"]);
    expect(out.whereToGo).toContain("Block Development Office");
  });

  it("returns the stub when parsed_output is null", async () => {
    process.env.ANTHROPIC_API_KEY = "sk-ant-test-dummy-key";
    mockParse.mockResolvedValueOnce({ parsed_output: null });

    const out = await explain({
      scheme,
      determination: { schemeId: "fixture", outcome: "qualifies", failed: [], blocking: null },
      langCode: "en-IN",
    });

    expect(mockParse).toHaveBeenCalledTimes(1);
    expect(out.whatYouGet).toContain("₹1,000");
    expect(out.documents).toEqual(["Aadhaar card", "Bank passbook"]);
    expect(out.whereToGo).toContain("Block Development Office");
  });
});
