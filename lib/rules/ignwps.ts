import type { Scheme } from "@/lib/rules/types";

/**
 * Source of every value in this file: see `sources` below.
 *
 * On the age range: this scheme's own research note (research/ignwps.md)
 * could not reach nsap.nic.in (DNS dead) and recorded two conflicting
 * figures from state mirrors — 40-79 (Maharashtra, Nagaland, Assam) and
 * 40-64 (a 2009 West Bengal order). The encoding brief's ruling of 40-59
 * instead follows the live nsap.dord.gov.in portal's own eligibility text —
 * the controller's own direct fetch of https://nsap.dord.gov.in/, quoted
 * verbatim in the Task 5a section of
 * .superpowers/sdd/2026-08-19-haqdaar/progress.md — superseding both
 * state-mirror values for the age range and the ₹300 benefit figure.
 * The 2009 West Bengal order is not encoded.
 *
 * On `commonRejections`: this scheme's research note recorded the
 * rejection-reasons row as NOT FOUND — no government page publishes a list
 * of why IGNWPS applications are turned away. The reasons below are
 * therefore DERIVED from rows that WERE verified — the required documents,
 * the BPL condition, the remarriage clause and the age band — rather than
 * quoted from a published rejection list. They are written as things to
 * check and ask about, and must not be read, or presented, as an official
 * enumeration.
 *
 * Criteria omitted for lack of an official source:
 * - No "already receives another pension" exclusion — claimed on aggregator
 *   sites only, not traceable to a government page.
 * - No numeric income ceiling — the condition is BPL-list membership, not a
 *   rupee figure.
 */
const scheme: Scheme = {
  id: "ignwps",
  name: "Indira Gandhi National Widow Pension Scheme (IGNWPS)",
  authority: "central",
  benefitHeadline: "₹300 a month",
  benefit:
    "A monthly pension of ₹300. Many states add a top-up on top of this amount — ask your local office what your state pays.",
  documents: [
    "Husband's death registration certificate",
    "Bank or post office account passbook",
    "If your age is in question: birth certificate, school-leaving certificate, or a certificate from your Gram Panchayat",
  ],
  office:
    "Apply through your local self-government body — Gram Panchayat, Municipality, or Corporation office. The exact front-line office (e.g. Collector's Office, Tehsildar's Office) varies by state.",
  commonRejections: [
    "Missing the husband's death registration certificate.",
    "Your household is not on the BPL list — this is checked against the official list, not against your ration card alone.",
    "Remarriage ends the pension; the Gram Panchayat looks into a reported remarriage and gives you a hearing before deciding.",
    "At age 60 you move to the old-age pension (IGNOAPS) instead of the widow pension — check that scheme too.",
  ],
  stateTopUpPossible: true,
  sources: [
    { url: "https://nsap.dord.gov.in/", checkedOn: "2026-08-19" },
    {
      url: "https://prd.wb.gov.in/services/resources/Notification/05100010.pdf",
      checkedOn: "2026-08-19",
    },
    {
      url: "https://sjsa.maharashtra.gov.in/en/scheme/indira-gandhi-national-widow-pension-scheme/",
      checkedOn: "2026-08-19",
    },
    { url: "https://lsgkerala.gov.in/en/welfarepension/wp", checkedOn: "2026-08-19" },
  ],
  criteria: [
    {
      id: "bpl",
      describe: "Your household is on the BPL (Below Poverty Line) list",
      test: (a) => a.rationCard === "antyodaya" || a.rationCard === "priority",
      withinReach: () => true,
    },
    {
      id: "widowed",
      describe: "You are widowed",
      test: (a) => a.maritalStatus === "widowed",
    },
    {
      id: "age40to59",
      describe: "You are between 40 and 59 years old",
      test: (a) => a.ageYears >= 40 && a.ageYears <= 59,
      // The reach band must guard BOTH sides, because the criterion is bounded on both
      // sides. A 67-year-old widow is eight years past the upper bound and can never
      // return to it — telling her she is "close to" this pension, with a checklist that
      // includes her husband's death certificate and an office to visit, is a pure
      // over-claim. She is covered by IGNOAPS instead (see `commonRejections`).
      withinReach: (a) => a.ageYears >= 37 && a.ageYears <= 59,
    },
  ],
};

export default scheme;
