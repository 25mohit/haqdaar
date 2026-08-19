import { describe, it, expect } from "vitest";
import { verify } from "@/lib/explain/verify";
import type { Explanation, ExplainInput } from "@/lib/explain/client";
import type { Scheme } from "@/lib/rules/types";

const scheme: Scheme = {
  id: "fixture",
  name: "Fixture Pension",
  authority: "central",
  benefit: "₹1,000 a month",
  documents: ["Aadhaar card", "Bank passbook"],
  office: "Block Development Office",
  commonRejections: ["Name mismatch"],
  stateTopUpPossible: false,
  sources: [{ url: "https://example.gov.in/f", checkedOn: "2026-08-19" }],
  criteria: [{ id: "age60", describe: "You are 60 or older", test: () => true }],
};

const explanation: Explanation = {
  headline: "Fixture Pension",
  whatYouGet: "₹1,000 a month",
  documents: ["Aadhaar card", "Bank passbook"],
  whereToGo: "Block Development Office",
  whyRejected: ["Name mismatch"],
  nextStep: "Go to the office.",
};

const input = {
  scheme,
  determination: { schemeId: "fixture", outcome: "qualifies" as const, failed: [], blocking: null },
  langCode: "en-IN",
};

describe("verify", () => {
  it("returns the explanation unchanged in stub mode", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    await expect(verify(explanation, input)).resolves.toEqual(explanation);
  });

  it("never throws, whatever it is given", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const broken = { ...explanation, documents: null as unknown as string[] };
    await expect(verify(broken, input)).resolves.toBeDefined();
  });

  it("returns the explanation untouched when the input itself is broken (the catch path)", async () => {
    // The module's central guarantee is "never raise, never make it worse". Every other
    // test here reaches a normal return; this one forces the throw, by handing verify()
    // an input with no scheme at all, and asserts the caller still gets usable prose.
    delete process.env.ANTHROPIC_API_KEY;
    const brokenInput = { ...input, scheme: undefined as unknown as Scheme } as ExplainInput;
    await expect(verify(explanation, brokenInput)).resolves.toEqual(explanation);
  });

  it("keeps a fully translated document list of the correct length", async () => {
    // This assertion replaces one that required exact string identity with the English
    // rule file, which every translation fails by construction. The invariant is that the
    // model may not invent or drop a document, not that it may not translate one — the
    // old check emptied the list for all twelve non-English languages and silently
    // restored the English text.
    delete process.env.ANTHROPIC_API_KEY;
    const translated = { ...explanation, documents: ["आधार कार्ड", "बैंक पासबुक"] };
    const out = await verify(translated, input);
    expect(out.documents).toEqual(["आधार कार्ड", "बैंक पासबुक"]);
  });

  it("falls back to the rule file's list when the model added a document", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const padded = {
      ...explanation,
      documents: ["आधार कार्ड", "बैंक पासबुक", "मतदाता पहचान पत्र"],
    };
    const out = await verify(padded, input);
    expect(out.documents).toEqual(scheme.documents);
  });

  it("falls back to the rule file's list when the model dropped a document", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const short = { ...explanation, documents: ["आधार कार्ड"] };
    const out = await verify(short, input);
    expect(out.documents).toEqual(scheme.documents);
  });

  it("falls back to the rule file's list when an entry is empty or not a string", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const blank = { ...explanation, documents: ["आधार कार्ड", "   "] };
    expect((await verify(blank, input)).documents).toEqual(scheme.documents);

    const nonString = {
      ...explanation,
      documents: ["आधार कार्ड", 7 as unknown as string],
    };
    expect((await verify(nonString, input)).documents).toEqual(scheme.documents);
  });
});
