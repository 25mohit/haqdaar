import { describe, it, expect } from "vitest";
import { verify } from "@/lib/explain/verify";
import type { Explanation, ExplainInput } from "@/lib/explain/client";
import type { Scheme } from "@/lib/rules/types";
import { SCHEMES } from "@/lib/rules";
import { stubExplanation } from "@/lib/explain/client";

const scheme: Scheme = {
  id: "fixture",
  name: "Fixture Pension",
  authority: "central",
  benefitHeadline: "₹1,000 a month",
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

describe("verify - benefit amount", () => {
  it("keeps a translated benefit whose rupee figure matches the rule file", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const translated = { ...explanation, whatYouGet: "हर महीने ₹1,000 मिलेंगे।" };
    const out = await verify(translated, input);
    expect(out.whatYouGet).toBe("हर महीने ₹1,000 मिलेंगे।");
  });

  it("tolerates digit grouping and non-Latin digits for the same amount", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    expect((await verify({ ...explanation, whatYouGet: "Rs. 1000 a month" }, input)).whatYouGet).toBe(
      "Rs. 1000 a month",
    );
    expect((await verify({ ...explanation, whatYouGet: "₹१,००० हर महीने" }, input)).whatYouGet).toBe(
      "₹१,००० हर महीने",
    );
    expect((await verify({ ...explanation, whatYouGet: "1,000 rupees a month" }, input)).whatYouGet).toBe(
      "1,000 rupees a month",
    );
  });

  it("falls back to the rule file's benefit when the model invents an amount", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const inflated = { ...explanation, whatYouGet: "हर महीने ₹5,000 मिलेंगे।" };
    expect((await verify(inflated, input)).whatYouGet).toBe(scheme.benefit);

    // an extra invented figure alongside the real one is caught too
    const padded = { ...explanation, whatYouGet: "₹1,000 a month, plus a bonus of Rs.2,000" };
    expect((await verify(padded, input)).whatYouGet).toBe(scheme.benefit);
  });

  it("falls back when the rule file names no rupee amount at all but the model does", async () => {
    // NFSA's benefit is foodgrain, not money — any rupee figure there is invented.
    delete process.env.ANTHROPIC_API_KEY;
    const foodScheme = { ...scheme, benefit: "35 kg of foodgrain a month, free of cost." };
    const foodInput = { ...input, scheme: foodScheme };
    const moneyClaim = { ...explanation, whatYouGet: "You get Rs.1,000 a month." };
    expect((await verify(moneyClaim, foodInput)).whatYouGet).toBe(foodScheme.benefit);
  });

  it("leaves prose carrying no rupee figure alone", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const wordy = { ...explanation, whatYouGet: "A small pension every month." };
    expect((await verify(wordy, input)).whatYouGet).toBe("A small pension every month.");
  });

  it("does not read a rupee figure out of a word that merely ends in 'rs'", async () => {
    // "years 60" must not be extracted as a Rs.60 claim and trigger a spurious fallback.
    delete process.env.ANTHROPIC_API_KEY;
    const aged = { ...explanation, whatYouGet: "₹1,000 a month once you are 60 years old." };
    expect((await verify(aged, input)).whatYouGet).toBe("₹1,000 a month once you are 60 years old.");
  });
});

describe("verify - against the real rule files", () => {
  it("never falls back on a scheme's own stub prose", async () => {
    // A check that rejects the rule file's own words would replace a translated card with
    // English on every single result. Every registered scheme's stub output must survive
    // both the document check and the benefit check untouched.
    delete process.env.ANTHROPIC_API_KEY;
    for (const s of SCHEMES) {
      const stubInput = {
        scheme: s,
        determination: {
          schemeId: s.id,
          outcome: "qualifies" as const,
          failed: [],
          blocking: null,
        },
        langCode: "en-IN",
      };
      const stub = stubExplanation(stubInput);
      const out = await verify(stub, stubInput);
      expect(out, `${s.id} was altered by verify()`).toEqual(stub);
    }
  });
});
