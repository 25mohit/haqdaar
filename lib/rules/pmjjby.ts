import type { Scheme } from "@/lib/rules/types";

/**
 * Source of every value in this file: see `sources` below and docs/research/pmjjby.md. The
 * primary source is the scheme's own "Revised Rules" (w.e.f. 1 June 2022).
 *
 * This is a scheme a person JOINS, not one they are granted: "qualifies" means "may
 * enrol", and the benefit text says plainly that it costs ₹436 a year.
 *
 * Upper age: the rules say "50 years (age nearer birthday)", so someone more than about six
 * months past their 50th birthday counts as 51. The Answers model holds completed years and
 * cannot see that, so 50 passes the test and `commonRejections` states the exact rule.
 *
 * Cover then continues to 55 for anyone who joined in time and keeps renewing — a
 * continuation rule for existing members, not an entry rule, so it is not a criterion.
 *
 * The 30-day waiting period is in the benefit text because a family that does not know
 * about it would believe itself covered when it is not.
 *
 * Criteria omitted: the savings bank / post office account requirement has no field in
 * the Answers model, so it is a document, not a criterion.
 *
 * `commonRejections`: no official list exists; each line restates a verified rule.
 */
const scheme: Scheme = {
  id: "pmjjby",
  name: "Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)",
  authority: "central",
  benefitHeadline: "₹2 lakh life cover",
  benefit:
    "Life insurance of ₹2 lakh, paid to your family if you die from any cause. You pay ₹436 " +
    "a year, taken automatically from your bank or post office account. There is no medical " +
    "test. In the first 30 days after you join, only death from an accident is covered. " +
    "Cover runs from 1 June to 31 May each year, and continues up to age 55 if you keep " +
    "renewing. If you join from September onwards, the first payment is smaller.",
  documents: [
    "A savings bank or post office savings account",
    "Aadhaar (for basic KYC)",
    "The consent-cum-declaration form, filled in at the bank or post office",
  ],
  office:
    "Your bank branch, or the post office if your account is a post office savings account. Many banks also let you join online.",
  commonRejections: [
    "You can join only between ages 18 and 50. Age is counted to the nearest birthday, so if you are more than about six months past 50 you may be refused.",
    "There is not enough money in your account on the day the yearly ₹436 is taken — your cover depends on that payment going through.",
  ],
  stateTopUpPossible: false,
  sources: [
    {
      url: "https://jansuraksha.gov.in/Files/PMJJBY/English/Rules.pdf",
      checkedOn: "2026-12-26",
    },
    { url: "https://financialservices.gov.in/pmjjby", checkedOn: "2026-12-26" },
    {
      url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/may/doc202558551501.pdf",
      checkedOn: "2026-12-26",
    },
  ],
  criteria: [
    {
      id: "age18to50",
      describe: "You are between 18 and 50 years old",
      test: (a) => a.ageYears >= 18 && a.ageYears <= 50,
      withinReach: (a) => a.ageYears >= 16 && a.ageYears < 18,
    },
  ],
};

export default scheme;
