import { NextResponse } from "next/server";
import { z } from "zod";
import { AnswersSchema } from "@/lib/answers";
import { SCHEMES } from "@/lib/rules";
import { localizeScheme, translationNote } from "@/content/schemes";
import { evaluate } from "@/lib/engine/evaluate";
import { explain, stubExplanation, type Explanation } from "@/lib/explain/client";
import { verify } from "@/lib/explain/verify";
import { isSupported } from "@/lib/languages";
import { checkRateLimit, clientIdFrom } from "@/lib/rateLimit";

const BodySchema = z.object({
  answers: AnswersSchema,
  langCode: z.string().refine(isSupported, "unsupported language"),
});

const ORDER = { qualifies: 0, near_miss: 1, not_eligible: 2 } as const;

export async function POST(request: Request) {
  // Before anything else: this endpoint makes one model call per scheme on every submission, so the cheap
  // guard runs before the body is even read. The response carries no detail about the
  // caller and nothing is logged.
  const limit = checkRateLimit(clientIdFrom(request.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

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
        // generation failing must not cost the person every other determination —
        // degrade this entry only, using the rule file's own words.
        explanation = stubExplanation(input);
      }

      return {
        schemeId: scheme.id,
        outcome: determination.outcome,
        explanation,
        sources: scheme.sources,
        stateTopUpPossible: scheme.stateTopUpPossible,
        translationNote: translationNote(body.langCode),
        // Every failed criterion's own words, not just `determination.blocking` (which is
        // only the first of them). This is what lets the card tell a near-miss person the
        // whole reason they are a near miss instead of one arbitrary part of it. They never go
        // through the model: a translation comes from `content/schemes`, or it is the rule
        // file's English.
        failedCriteria: localizeScheme(scheme, body.langCode).criteria
          .filter((c) => determination.failed.includes(c.id))
          .map((c) => c.describe),
      };
    }),
  );

  results.sort((a, b) => ORDER[a.outcome] - ORDER[b.outcome]);

  return NextResponse.json({ results });
}
