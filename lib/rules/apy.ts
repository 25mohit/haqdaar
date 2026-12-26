import type { Scheme } from "@/lib/rules/types";

/**
 * Source of every value in this file: see `sources` below and docs/research/apy.md.
 *
 * This is a scheme a person JOINS and pays into: "qualifies" means "may enrol". The benefit
 * text gives the published contribution range so nobody mistakes it for a free pension.
 *
 * Upper age: the headline band is "18 to 40", but both PFRDA's and the Department of
 * Financial Services' FAQs say what that means — joining is open only until the 40th
 * birthday ("39 years 364 days"). The Answers model holds completed years, and someone who
 * answers 40 has already had that birthday, so the test stops at 39. The single day of the
 * birthday itself cannot be told apart; `commonRejections` states the rule in words.
 *
 * Criteria omitted:
 * - Income-tax payers may not join from 1 October 2022. The Answers model does not ask
 *   about income tax, so this is carried in `commonRejections`, not encoded.
 * - The bank account requirement has no field in the Answers model, so it is a document.
 * - The government co-contribution applied only to people who joined between 1 June 2015
 *   and 31 March 2016. It is closed, so it is deliberately not mentioned in the benefit.
 */
const scheme: Scheme = {
  id: "apy",
  name: "Atal Pension Yojana (APY)",
  authority: "central",
  benefitHeadline: "₹1,000–₹5,000 a month from 60",
  benefit:
    "A guaranteed pension from age 60 for life. You choose the amount, from ₹1,000 to " +
    "₹5,000 a month in steps of ₹1,000. You pay in every month until 60: for example ₹42 to ₹210 a month if " +
    "you join at 18, or ₹291 to ₹1,454 a month if you join at the upper age limit. If you die, your husband " +
    "or wife gets the same pension, and your nominee gets the saved amount after that.",
  documents: [
    "A savings bank or post office savings account — the monthly amount is taken from it automatically",
    "Details of a nominee, and of your husband or wife if you are married",
  ],
  office:
    "The bank branch or post office where you have your savings account. Many banks also offer it through net banking, their mobile app, or e-APY.",
  commonRejections: [
    "You are, or have ever been, an income-tax payer — since 1 October 2022 you cannot join.",
    "You can join only from age 18 until your 40th birthday.",
    "Leaving before 60 is allowed only on death or terminal illness; if you leave by choice you get back only what you paid in, with interest.",
  ],
  stateTopUpPossible: false,
  sources: [
    { url: "https://www.pfrda.org.in/w/faqs/atal-pension-yojana", checkedOn: "2026-12-26" },
    { url: "https://financialservices.gov.in/atal-pension-yojana", checkedOn: "2026-12-26" },
    {
      url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/may/doc202558551701.pdf",
      checkedOn: "2026-12-26",
    },
  ],
  criteria: [
    {
      id: "age18to39",
      describe: "You are at least 18 and have not yet passed your 40th birthday",
      test: (a) => a.ageYears >= 18 && a.ageYears <= 39,
      withinReach: (a) => a.ageYears >= 16 && a.ageYears < 18,
    },
  ],
};

export default scheme;
