import type { Scheme } from "@/lib/rules/types";

/**
 * Source of every value in this file: see `sources` below and docs/research/pmsby.md. The
 * primary source is the scheme's own rules (w.e.f. 1 June 2022).
 *
 * This is a scheme a person JOINS, not one they are granted: "qualifies" means "may
 * enrol", and the benefit text says plainly that it costs ₹20 a year.
 *
 * Upper age: the rules admit people up to "70 years (age nearer birthday)" and also end the
 * cover "on attaining age 70 years (age nearest birthday)". The published band is encoded
 * as written, and `commonRejections` tells anyone close to 70 to ask before paying.
 *
 * Partial disability is narrow: the rules pay ₹1 lakh for losing the sight of one eye or the
 * use of one hand or foot, and the scheme's FAQ says other partial disability pays nothing.
 *
 * Criteria omitted: the savings bank / post office account requirement has no field in
 * the Answers model, so it is a document, not a criterion.
 *
 * `commonRejections`: no official list exists; each line restates a verified rule.
 */
const scheme: Scheme = {
  id: "pmsby",
  name: "Pradhan Mantri Suraksha Bima Yojana (PMSBY)",
  authority: "central",
  benefitHeadline: "₹2 lakh accident cover",
  benefit:
    "Accident insurance: ₹2 lakh if you die or are permanently and totally disabled in an " +
    "accident, and ₹1 lakh for permanent partial disability — losing the sight of one eye, or " +
    "the use of one hand or foot. You pay ₹20 a year, taken automatically from your bank or " +
    "post office account. Cover runs from 1 June to 31 May and renews every year.",
  documents: [
    "A savings bank or post office savings account",
    "A signed one-time consent for the yearly premium to be taken from that account",
  ],
  office:
    "Your bank branch, a Bank Mitra (BC) point, or your bank's website — or the post office if your account is a post office savings account.",
  commonRejections: [
    "You can join only between ages 18 and 70, and cover ends when you reach 70, counted to the nearest birthday. If you are close to 70, ask the bank before you pay.",
    "It covers death or disability from an accident only — not illness or natural death.",
    "There is not enough money in your account on the day the yearly ₹20 is taken — your cover depends on that payment going through.",
  ],
  stateTopUpPossible: false,
  sources: [
    {
      url: "https://jansuraksha.gov.in/Files/PMSBY/English/Rules.pdf",
      checkedOn: "2026-12-26",
    },
    { url: "https://jansuraksha.gov.in/Files/PMSBY/English/FAQ.pdf", checkedOn: "2026-12-26" },
    { url: "https://financialservices.gov.in/pmsby", checkedOn: "2026-12-26" },
    {
      url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2023/may/doc202359196601.pdf",
      checkedOn: "2026-12-26",
    },
  ],
  criteria: [
    {
      id: "age18to70",
      describe: "You are between 18 and 70 years old",
      test: (a) => a.ageYears >= 18 && a.ageYears <= 70,
      withinReach: (a) => a.ageYears >= 16 && a.ageYears < 18,
    },
  ],
};

export default scheme;
