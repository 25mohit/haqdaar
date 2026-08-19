/**
 * Renders a rule file's `checkedOn` date in the reader's own language and calendar
 * conventions: "19 Aug 2026", "19 अगस्त 2026", "19 ஆகஸ்ட் 2026".
 *
 * The raw ISO string was leaking to the screen. A date written `2026-08-19` is a
 * developer's format — it is not how anyone reads a date aloud, and for a reader with
 * limited literacy it is four numbers with punctuation rather than a month they recognise.
 *
 * Falls back to the input untouched if it cannot be parsed, so a malformed rule file shows
 * something honest rather than "Invalid Date".
 */
export function formatCheckedOn(iso: string, langCode: string): string {
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;

  try {
    return new Intl.DateTimeFormat(langCode, {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(parsed);
  } catch {
    // An unrecognised locale tag: better the English rendering than a thrown error.
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(parsed);
  }
}
