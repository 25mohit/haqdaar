import type { Explanation, ExplainInput } from "@/lib/explain/client";
import { localizeScheme } from "@/content/schemes";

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
      whatYouGet: verifiedBenefit(explanation, input),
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
  const expected = localizeScheme(input.scheme, input.langCode).documents;

  if (!Array.isArray(explanation.documents)) return [...expected];
  if (explanation.documents.length !== expected.length) return [...expected];
  if (explanation.documents.some((d) => typeof d !== "string" || d.trim().length === 0)) {
    return [...expected];
  }

  return explanation.documents;
}

/**
 * The spec states it as an absolute: *"The interface never renders a benefit amount that is
 * not present in a rule file."* Until now nothing enforced that — `verify()` inspected the
 * document list and nothing else, so a hallucinated rupee figure in `whatYouGet` passed
 * straight through to the person, guarded only by the system prompt, which is not a
 * deterministic layer.
 *
 * Every rupee figure the model wrote must appear as a rupee figure in the rule file's own
 * `benefit` string. Anything else, and the rule file's text is rendered verbatim instead.
 *
 * Two deliberate tolerances, because a false fallback costs a translated sentence and a
 * passed-through invented amount costs a person a bus fare and a day's wage:
 *
 * - Digit grouping and script. `1,000`, `1000` and `१,०००` are the same amount, so figures
 *   are compared after Indic digits are folded to ASCII and separators are dropped.
 * - The currency marker may sit on either side of the number (`Rs.300`, `300 rupees`).
 *
 * Two known limits, both failing in the *lenient* direction and both stated so nobody
 * assumes more coverage than exists:
 *
 * - A figure written with a non-Latin currency word and no `₹`/`Rs` marker (e.g. Tamil
 *   "300 ரூபாய்") is not recognised as a rupee figure at all, so it is not checked. The
 *   list of thirteen currency words is not encoded here because getting one of them subtly
 *   wrong fails silently and open, which is indistinguishable from not having it.
 * - Restating the same amount in another form (`Rs.5 lakh` → `₹5,00,000`) reads as a
 *   mismatch and falls back. That is the cheap direction to be wrong in.
 */
function verifiedBenefit(explanation: Explanation, input: ExplainInput): string {
  const benefit = localizeScheme(input.scheme, input.langCode).benefit;
  if (typeof explanation.whatYouGet !== "string") return benefit;

  const allowed = new Set(rupeeFigures(input.scheme.benefit));
  const claimed = rupeeFigures(explanation.whatYouGet);
  if (claimed.some((figure) => !allowed.has(figure))) return benefit;

  return explanation.whatYouGet;
}

/**
 * First code point of each script's digit block in the thirteen-language roster; every
 * block runs 0-9 contiguously from there.
 */
const DIGIT_BLOCK_STARTS = [
  0x0660, // Arabic-Indic
  0x06f0, // Extended Arabic-Indic (Urdu)
  0x0966, // Devanagari (Hindi, Marathi)
  0x09e6, // Bengali, Assamese
  0x0a66, // Gurmukhi (Punjabi)
  0x0ae6, // Gujarati
  0x0b66, // Odia
  0x0be6, // Tamil
  0x0c66, // Telugu
  0x0ce6, // Kannada
  0x0d66, // Malayalam
];

function toAsciiDigits(text: string): string {
  let out = "";
  for (const character of text) {
    const codePoint = character.codePointAt(0) ?? 0;
    const start = DIGIT_BLOCK_STARTS.find((b) => codePoint >= b && codePoint <= b + 9);
    out += start === undefined ? character : String(codePoint - start);
  }
  return out;
}

/**
 * A number carrying a rupee marker on either side. The lookbehind is what stops `rs` being
 * matched inside a word: without it any word ending in those two letters followed by a
 * number — "years 60", "members 4" — hands back a figure that was never a rupee amount,
 * and a spurious extraction here means a spurious fallback to English.
 */
const RUPEE_FIGURE =
  /(?:₹|₨|(?<![\p{L}\p{N}])(?:rs\.?|inr))\s*(\d[\d,]*(?:\.\d+)?)|(\d[\d,]*(?:\.\d+)?)\s*rupees?(?![\p{L}])/giu;

function rupeeFigures(text: string): string[] {
  const figures: string[] = [];
  for (const match of toAsciiDigits(text).matchAll(RUPEE_FIGURE)) {
    const raw = match[1] ?? match[2];
    if (raw === undefined) continue;
    const value = Number(raw.replace(/,/g, ""));
    if (Number.isFinite(value)) figures.push(String(value));
  }
  return figures;
}
