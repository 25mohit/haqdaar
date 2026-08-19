import type { Explanation, ExplainInput } from "@/lib/explain/client";

/**
 * Best-effort review of generated prose. It must never raise and never make the
 * result worse — on any doubt it returns what it was given.
 *
 * The checks here are deterministic on purpose: no second API call, no second chance
 * for a model to be wrong about whether a model was wrong.
 */
export async function verify(
  explanation: Explanation,
  input: ExplainInput,
): Promise<Explanation> {
  try {
    return {
      ...explanation,
      documents: verifiedDocuments(explanation, input),
    };
  } catch {
    return explanation;
  }
}

/**
 * The invariant is that the model may not **invent** or **drop** a document — not that it
 * may not **translate** one. Those are different things, and an earlier version of this
 * function conflated them: it filtered `explanation.documents` by exact string membership
 * in the English `scheme.documents` set, which every Hindi, Tamil or Urdu translation
 * fails by construction. The array emptied, the English list was silently restored, and
 * twelve of the thirteen audiences would have been shown the single most actionable field
 * on the card in a language they may not read — the moment an API key was set. (The test
 * suite could not see it, because in stub mode the documents already *are* the English
 * array.)
 *
 * So the check is count-and-provenance rather than string identity: the list must be an
 * array of the same length as the rule file's, every entry a non-empty string. A list that
 * grew means an invented document; one that shrank means a dropped one; both are wrong and
 * both fall back to the rule file's own words. A list of the right length is accepted as a
 * translation of it.
 *
 * The alternative considered was having the model return indices into the input list
 * alongside the translated text, which would pin each translated line to a specific source
 * document. It was not taken: it widens the structured-output contract the model has to
 * honour, and a model that ignores "do not add documents" is exactly the model that will
 * also emit a wrong index — so the failure mode moves rather than closes, at the cost of a
 * check that no longer works on output the model got structurally wrong.
 *
 * RESIDUAL RISK, stated plainly: this permits *substitution*. A model that replaces one
 * document with a different one, keeping the count identical, passes this check. The system
 * prompt forbids it; nothing here can catch it. Closing that gap needs either a second
 * model call (which this layer deliberately does not make) or the index scheme above.
 */
function verifiedDocuments(explanation: Explanation, input: ExplainInput): string[] {
  const expected = input.scheme.documents;

  if (!Array.isArray(explanation.documents)) return [...expected];
  if (explanation.documents.length !== expected.length) return [...expected];
  if (explanation.documents.some((d) => typeof d !== "string" || d.trim().length === 0)) {
    return [...expected];
  }

  return explanation.documents;
}
