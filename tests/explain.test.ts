import { describe, it, expect, beforeEach } from "vitest";
import { explain, isStub } from "@/lib/explain/client";
import type { Scheme } from "@/lib/rules/types";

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
  criteria: [{ id: "age60", describe: "You are 60 or older", test: () => true }],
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
});
