import type { Scheme } from "@/lib/rules/types";

/**
 * Source of every value in this file: see `sources` below.
 *
 * On the age range and benefit: this scheme's own research note
 * (research/igndps.md) could not reach nsap.nic.in (DNS dead) and recorded
 * conflicting figures from state mirrors (age 18-79 nearly everywhere; a
 * central benefit of ₹300 in most states but ₹200 in two Madhya
 * Pradesh districts). The encoding brief's ruling of 18-59 and ₹300
 * instead follows the live nsap.dord.gov.in portal's own eligibility text —
 * the controller's own direct fetch of https://nsap.dord.gov.in/, quoted
 * verbatim in the Task 5a section of
 * .superpowers/sdd/2026-08-19-haqdaar/progress.md — superseding the
 * state-mirror figures.
 *
 * On `commonRejections`: this scheme's research note recorded the
 * rejection-reasons row as NOT FOUND — no government page publishes a list
 * of why IGNDPS applications are turned away. The reasons below are
 * therefore DERIVED from rows that WERE verified — the required documents,
 * the BPL condition, and the state divergence on the disability percentage
 * — rather than quoted from a published rejection list. They are written
 * as things to check and ask about, and must not be read, or presented, as
 * an official enumeration.
 *
 * Criteria omitted for lack of an official source:
 * - No disability-percentage test. The ministry's own wording is "severe
 *   and multiple disabilities" and names no percentage. State practice
 *   diverges (80% common; Kerala states 40%) — that divergence is recorded
 *   in `commonRejections`, not encoded as a rule.
 * - No "already receives another pension" exclusion — this is stated only
 *   on Kerala's page for its own state-run variant, which also uses a
 *   different (40%) disability threshold, so it is not treated as a
 *   general central-scheme rule.
 */
const scheme: Scheme = {
  id: "igndps",
  name: "Indira Gandhi National Disability Pension Scheme (IGNDPS)",
  authority: "central",
  benefitHeadline: "₹300 a month",
  benefit:
    "A monthly pension of ₹300. Many states add a top-up on top of this amount — ask your local office what your state pays.",
  documents: [
    "Application form",
    "Passport-size photograph",
    "Age proof",
    "Disability certificate from a recognized government medical board",
    "BPL certificate or proof that your household is on the BPL list",
    "Bank or post office account details",
  ],
  office:
    "Apply through your local self-government body — Gram Panchayat, Janpad Panchayat, or Municipality. The exact front-line office varies by state; enrolment is also available via the UMANG app.",
  commonRejections: [
    "The disability percentage required differs by state — commonly 80%, but some states (such as Kerala) use a lower figure. Carry your disability certificate and ask locally what percentage your state requires.",
    "Missing a valid disability certificate from a recognized medical board.",
    "Your household is not on the BPL list — this is checked against the official list, not against your ration card alone.",
  ],
  stateTopUpPossible: true,
  sources: [
    { url: "https://nsap.dord.gov.in/", checkedOn: "2026-08-19" },
    {
      url: "https://khargone.nic.in/en/scheme/indira-gandhi-national-disabled-pension-scheme/",
      checkedOn: "2026-08-19",
    },
    { url: "https://lsgkerala.gov.in/en/welfarepension/ipcp", checkedOn: "2026-08-19" },
  ],
  criteria: [
    {
      id: "bpl",
      describe: "Your household is on the BPL (Below Poverty Line) list",
      test: (a) => a.rationCard === "antyodaya" || a.rationCard === "priority",
      withinReach: () => true,
    },
    {
      id: "hasDisabilityCertificate",
      describe: "You hold a disability certificate",
      test: (a) => a.hasDisability === true,
    },
    {
      id: "age18to59",
      describe: "You are between 18 and 59 years old",
      test: (a) => a.ageYears >= 18 && a.ageYears <= 59,
    },
  ],
};

export default scheme;
