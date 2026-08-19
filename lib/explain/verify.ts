import type { Explanation, ExplainInput } from "@/lib/explain/client";

/**
 * Best-effort review of generated prose. It must never raise and never make the
 * result worse — on any doubt it returns what it was given.
 *
 * The document check is deterministic on purpose: the model may not invent a
 * document the rule file did not list, and that is cheap to enforce without a
 * second API call.
 */
export async function verify(
  explanation: Explanation,
  input: ExplainInput,
): Promise<Explanation> {
  try {
    const allowed = new Set(input.scheme.documents);
    const documents = Array.isArray(explanation.documents)
      ? explanation.documents.filter((d) => allowed.has(d))
      : [...input.scheme.documents];

    return {
      ...explanation,
      documents: documents.length > 0 ? documents : [...input.scheme.documents],
    };
  } catch {
    return explanation;
  }
}
