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
  benefitHeadline: "₹1,000 a month",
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

/** Every field name in the Answers model. None of these may appear in the model payload. */
const ANSWER_FIELD_NAMES = [
  "ageYears",
  "monthlyHouseholdIncomeInr",
  "landOwnedAcres",
  "householdSize",
  "rationCard",
  "maritalStatus",
  "hasDisability",
  "disabilityPercent",
  "alreadyReceivesGovernmentPension",
  "stateCode",
];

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

  it("stub next step for qualifies composes with a sentence-form office, not a noun phrase", async () => {
    // Every rule file writes `office` as a full sentence ("Apply through your Gram
    // Panchayat..."), so a template of the form "Take your papers to the ${office}" reads
    // as "Take your papers to the Apply through your Gram Panchayat...".
    const sentenceOffice = {
      ...scheme,
      office: "Apply through your Gram Panchayat (rural) or Municipality (urban).",
    };
    const out = await explain({
      scheme: sentenceOffice,
      determination: { schemeId: "fixture", outcome: "qualifies", failed: [], blocking: null },
      langCode: "en-IN",
    });
    expect(out.nextStep).toBe(
      "Apply through your Gram Panchayat (rural) or Municipality (urban). " +
        "Take your papers there and ask about Fixture Pension.",
    );
    expect(out.nextStep).not.toMatch(/to the Apply/);
  });

  it("stub next step for qualifies still reads as a sentence when office has no full stop", async () => {
    const out = await explain({
      scheme,
      determination: { schemeId: "fixture", outcome: "qualifies", failed: [], blocking: null },
      langCode: "en-IN",
    });
    expect(out.nextStep).toBe(
      "Block Development Office. Take your papers there and ask about Fixture Pension.",
    );
  });

  it("sends no raw answer field to the model", async () => {
    // The branch's most important privacy invariant: only derived facts (the outcome and
    // the criteria's own plain-language descriptions) leave the process, never the
    // person's answers or the field names they were collected under.
    mockParse.mockReset();
    process.env.ANTHROPIC_API_KEY = "sk-ant-test-dummy-key";
    mockParse.mockResolvedValueOnce({ parsed_output: null });

    await explain({
      scheme,
      determination: { schemeId: "fixture", outcome: "qualifies", failed: [], blocking: null },
      langCode: "en-IN",
    });

    const sent = JSON.stringify(mockParse.mock.calls[0][0]);
    for (const field of ANSWER_FIELD_NAMES) {
      expect(sent.includes(field), `payload leaked the field name ${field}`).toBe(false);
    }
    delete process.env.ANTHROPIC_API_KEY;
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
