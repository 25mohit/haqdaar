import type { Scheme } from "@/lib/rules/types";

/**
 * Source of every value in this file: see `sources` below and docs/research/pmkmy.md. The
 * primary source is the scheme's Operational Guidelines (Department of Agriculture letter
 * F. No. 1-5/2019, 8 August 2019).
 *
 * This is a scheme a person JOINS and pays into: "qualifies" means "may enrol".
 *
 * Age: para 4 says "18 years and above and upto the age of 40 years", and the contribution
 * table has a row for entry at 40, so 40 passes.
 *
 * Land: the limit is "cultivable land upto 2 hectare as per land records". The Answers model
 * records acres, so the limit is converted once: 1 hectare = 2.47105 acres, 2 hectares =
 * 4.9421 acres. Above it there is no reach band — a smaller holding is not something a
 * person can move toward.
 *
 * Criteria omitted, because the Answers model has no field for them; all are carried in
 * `commonRejections` instead: being in the land records on 1 August 2019, and the para 5
 * exclusions (NPS/ESIC/EPFO cover, PM-SYM or the traders' pension, government employees and
 * retirees, income-tax payers, registered professionals, holders of public office).
 */
export const TWO_HECTARES_IN_ACRES = 4.9421;

const scheme: Scheme = {
  id: "pmkmy",
  name: "Pradhan Mantri Kisan Maandhan Yojana (PM-KMY)",
  authority: "central",
  benefitHeadline: "₹3,000 a month from 60",
  benefit:
    "A pension of ₹3,000 a month from age 60 for life, for small and marginal farmers. You " +
    "pay ₹55 to ₹200 a month depending on your age when you join, and the government puts " +
    "in the same amount. If you get PM-KISAN, you can choose to pay from that money. If " +
    "you die after 60, your husband or wife gets ₹1,500 a month.",
  documents: [
    "Aadhaar number",
    "Bank account number and IFSC/MICR code",
    "Mobile number",
    "Your and your husband's or wife's name and date of birth",
  ],
  office:
    "Your nearest Common Service Centre (CSC), or the PM-Kisan Nodal Officer appointed by your state. You can also register on pmkmy.gov.in.",
  commonRejections: [
    "Your name was not in the state land records as of 1 August 2019.",
    "Your family's cultivable land is more than 2 hectares (about 4.9 acres).",
    "You are covered by NPS, ESIC or EPF, or have already joined PM-SYM or the traders' pension — you can be in only one of these.",
    "You paid income tax in the last assessment year.",
    "You are a serving or retired government or public-sector employee (Multi-Tasking Staff, Class IV and Group D are exempt).",
    "You are a practising doctor, engineer, lawyer, chartered accountant or architect, or hold or have held a constitutional or elected office such as minister, MP, MLA, mayor or district panchayat chair.",
  ],
  stateTopUpPossible: false,
  sources: [
    {
      url: "https://cdnbbsr.s3waas.gov.in/s371e09b16e21f7b6919bbfc43f6a5b2f0/uploads/2023/02/2023022168.pdf",
      checkedOn: "2026-12-26",
    },
    {
      url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/sep/doc202499390501.pdf",
      checkedOn: "2026-12-26",
    },
  ],
  criteria: [
    {
      id: "age18to40",
      describe: "You are between 18 and 40 years old",
      test: (a) => a.ageYears >= 18 && a.ageYears <= 40,
      withinReach: (a) => a.ageYears >= 16 && a.ageYears < 18,
    },
    {
      id: "ownsLand",
      describe: "Your family owns cultivable land in your own name",
      test: (a) => a.landOwnedAcres > 0,
    },
    {
      id: "upTo2Hectares",
      describe: "Your family's cultivable land is 2 hectares (about 4.9 acres) or less",
      test: (a) => a.landOwnedAcres <= TWO_HECTARES_IN_ACRES,
    },
  ],
};

export default scheme;
