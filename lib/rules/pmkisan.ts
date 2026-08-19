import type { Scheme } from "@/lib/rules/types";

/**
 * Source of every value in this file: see `sources` below.
 *
 * There is no land ceiling: the original 2-hectare limit was removed
 * w.e.f. 01.06.2019, so `ownsLand` only checks that some land is owned.
 *
 * The pensioner exclusion is officially a monthly pension of ₹10,000 or
 * more, but the Answers model records only whether a government pension is
 * received (boolean), not its amount. `notHighPensioner` encodes the
 * logically safe conditional given in the encoding brief: no pension means
 * the exclusion cannot apply; a pension with household income under
 * ₹10,000 means the pension itself is necessarily under ₹10,000 (so it
 * provably qualifies); a pension with household income at or above
 * ₹10,000 is genuinely unknown and near-misses with the rule explained.
 *
 * Criteria omitted for lack of an official source: none — every exclusion
 * clause found (constitutional-post holders, MPs/MLAs, income-tax payers,
 * registered professionals) has no corresponding field in the Answers
 * model and is instead carried as text in `commonRejections`.
 */
const scheme: Scheme = {
  id: "pmkisan",
  name: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
  authority: "central",
  benefitHeadline: "₹6,000 a year",
  benefit:
    "₹6,000 a year, paid in three instalments of ₹2,000 every four months, directly to your " +
    "Aadhaar-seeded bank account. There is no ceiling on how much land your family owns.",
  documents: [
    "Aadhaar number",
    "Bank account number and IFSC code",
    "Land ownership is checked against your state's land records, not a document you submit",
    "Self-declaration that you meet the eligibility conditions",
  ],
  office:
    "Apply through your village Patwari or other designated revenue official, self-register on the PM-KISAN Portal (pmkisan.gov.in), or visit a Common Service Centre (CSC).",
  commonRejections: [
    "You draw a government pension of ₹10,000 a month or more (retired Multi-Tasking Staff, Class IV, and Group D employees are exempt from this rule).",
    "Your eKYC or Aadhaar-seeded bank account is incomplete — instalments stop until this is done.",
    "The land is not in your own name in the state land records — tenant and sharecropper farmers are not eligible.",
    "A household member holds a constitutional post, is a current or former MP/MLA, or pays income tax — this excludes the whole farmer family.",
  ],
  stateTopUpPossible: true,
  sources: [
    {
      url: "https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines(English).pdf",
      checkedOn: "2026-08-19",
    },
    { url: "https://pmkisan.gov.in/Documents/RevisedFAQ.pdf", checkedOn: "2026-08-19" },
  ],
  criteria: [
    {
      id: "ownsLand",
      describe: "Your family owns cultivable land in your own name",
      test: (a) => a.landOwnedAcres > 0,
    },
    {
      id: "notHighPensioner",
      describe: "You do not draw a government pension of ₹10,000 a month or more",
      test: (a) => !a.alreadyReceivesGovernmentPension || a.monthlyHouseholdIncomeInr < 10000,
      withinReach: () => true,
    },
  ],
};

export default scheme;
