import { NextResponse } from "next/server";
import { z } from "zod";
import { AnswersSchema } from "@/lib/answers";
import { SCHEMES } from "@/lib/rules";
import { evaluate } from "@/lib/engine/evaluate";
import { explain, type Explanation, type ExplainInput } from "@/lib/explain/client";
import { verify } from "@/lib/explain/verify";
import { isSupported } from "@/lib/languages";

const BodySchema = z.object({
  answers: AnswersSchema,
  langCode: z.string().refine(isSupported, "unsupported language"),
});

const ORDER = { qualifies: 0, near_miss: 1, not_eligible: 2 } as const;

/**
 * Mirrors the private `stubExplanation`/`stubNextStep` fallback in lib/explain/client.ts.
 *
 * `explain()` and `verify()` are documented as best-effort and are not supposed to reject,
 * but that contract is enforced by a comment, not by the type system — both still return a
 * rejectable `Promise<Explanation>`. This route defends itself: if the chain rejects anyway,
 * this scheme degrades to the same rule-file-only content the stub path would have produced,
 * rather than the whole six-scheme response failing over one bad call.
 */
function fallbackNextStep(input: ExplainInput): string {
  const { scheme, determination } = input;

  if (determination.outcome === "qualifies") {
    return `Take your papers to the ${scheme.office} and ask about ${scheme.name}.`;
  }

  if (determination.outcome === "near_miss") {
    return determination.blocking?.describe ?? "This does not apply to you right now.";
  }

  const failedDescriptions = scheme.criteria
    .filter((c) => determination.failed.includes(c.id))
    .map((c) => c.describe);
  return failedDescriptions.length > 0
    ? failedDescriptions.join(" ")
    : "This does not apply to you right now.";
}

function fallbackExplanation(input: ExplainInput): Explanation {
  const { scheme } = input;
  return {
    headline: scheme.name,
    whatYouGet: scheme.benefit,
    documents: [...scheme.documents],
    whereToGo: scheme.office,
    whyRejected: [...scheme.commonRejections],
    nextStep: fallbackNextStep(input),
  };
}

export async function POST(request: Request) {
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await request.json());
  } catch {
    // Deliberately not echoing the parse error — the body holds sensitive answers.
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const determinations = evaluate(body.answers, SCHEMES);

  const results = await Promise.all(
    determinations.map(async (determination) => {
      const scheme = SCHEMES.find((s) => s.id === determination.schemeId)!;
      const input = { scheme, determination, langCode: body.langCode };

      let explanation: Explanation;
      try {
        explanation = await verify(await explain(input), input);
      } catch {
        // One scheme's prose generation failing must not cost the person the other five
        // determinations — degrade this entry only, using the rule file's own words.
        explanation = fallbackExplanation(input);
      }

      return {
        schemeId: scheme.id,
        outcome: determination.outcome,
        explanation,
        sources: scheme.sources,
        stateTopUpPossible: scheme.stateTopUpPossible,
      };
    }),
  );

  results.sort((a, b) => ORDER[a.outcome] - ORDER[b.outcome]);

  return NextResponse.json({ results });
}
