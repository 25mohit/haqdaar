import { describe, it, expect } from "vitest";
import { verify } from "@/lib/explain/verify";
import type { Explanation } from "@/lib/explain/client";
import type { Scheme } from "@/lib/rules/types";

const scheme: Scheme = {
  id: "fixture",
  name: "Fixture Pension",
  authority: "central",
  benefit: "₹1,000 a month",
  documents: ["Aadhaar card"],
  office: "Block Development Office",
  commonRejections: ["Name mismatch"],
  stateTopUpPossible: false,
  sources: [{ url: "https://example.gov.in/f", checkedOn: "2026-08-19" }],
  criteria: [{ id: "age60", describe: "You are 60 or older", test: () => true }],
};

const explanation: Explanation = {
  headline: "Fixture Pension",
  whatYouGet: "₹1,000 a month",
  documents: ["Aadhaar card"],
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

  it("strips a document the scheme never listed", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const padded = { ...explanation, documents: ["Aadhaar card", "Voter ID"] };
    const out = await verify(padded, input);
    expect(out.documents).toEqual(["Aadhaar card"]);
  });
});
