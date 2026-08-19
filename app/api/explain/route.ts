import { NextResponse } from "next/server";
import { z } from "zod";
import { AnswersSchema } from "@/lib/answers";
import { SCHEMES } from "@/lib/rules";
import { evaluate } from "@/lib/engine/evaluate";
import { explain, stubExplanation, type Explanation } from "@/lib/explain/client";
import { verify } from "@/lib/explain/verify";
import { isSupported } from "@/lib/languages";

const BodySchema = z.object({
  answers: AnswersSchema,
  langCode: z.string().refine(isSupported, "unsupported language"),
});

const ORDER = { qualifies: 0, near_miss: 1, not_eligible: 2 } as const;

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
        // explain()/verify() are best-effort and documented as never throwing, but that
        // contract is enforced by convention, not by the type system. One scheme's prose
        // generation failing must not cost the person the other five determinations —
        // degrade this entry only, using the rule file's own words.
        explanation = stubExplanation(input);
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
