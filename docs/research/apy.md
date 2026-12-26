# Atal Pension Yojana — research findings
Researched: 2026-08-19. Re-checked: 2026-12-26

## Applicability to this software's audience (people already 60+)
**APY is NOT applicable to this software's core audience.** APY is a working-life
enrolment scheme: the maximum age to *join* is 40 years (18–40 at entry), and the
pension only starts being paid out from age 60. A person who is already 60 or older
cannot enrol in APY at all — there is no provision found on any official source for
late enrolment above age 40, and none of the sources fetched mention any exception.

Source for the age ceiling: PFRDA, "Atal Pension Yojana (APY)" scheme page —
https://pfrda.org.in/schemes/atal-pension-yojana-apy — "Minimum age: 18 years,
Maximum age: 40 years"; corroborated by PFRDA's own FAQ page
(https://www.pfrda.org.in/w/faqs/atal-pension-yojana), which additionally notes the
effective cutoff is the 40th birthday ("must enroll by 40th birthday").

**Update, 2026-12-26 — now encoded.** The first version of Haqdaar was only for people
already 60 or over, so APY was left out. The questionnaire now also serves younger adults,
and APY is in `lib/rules/apy.ts`. Anyone aged 40 or over is still shown as not eligible.

The upper edge was re-checked on that date, and both official FAQs agree that "40" means the
40th birthday, not the end of the year in which a person is 40:

- PFRDA: "A person can join APY till his/ her 40th birthday." In its example, someone who
  turns 40 on 1 January is ineligible from 2 January.
  (https://www.pfrda.org.in/w/faqs/atal-pension-yojana)
- Department of Financial Services: "18 years to 39 years 364 days".
  (https://financialservices.gov.in/atal-pension-yojana)

The questionnaire holds completed years, so the rule passes 18 to 39 and stops at 40. The
monthly contribution figures come from a Press Information Bureau factsheet of 8 May 2025:
https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/may/doc202558551701.pdf

## Sources fetched
- https://pfrda.org.in/schemes/atal-pension-yojana-apy — PFRDA official APY scheme page — enrolment age range (18–40), income-tax-payer bar effective date (1 Oct 2022), bank account requirement, pension tiers (₹1,000–₹5,000), death/spouse/nominee provisions, enrolment channels (bank/post office/eAPY)
- https://www.pfrda.org.in/w/faqs/atal-pension-yojana — PFRDA official APY FAQ page — confirms 18–40 age range and "must enrol by 40th birthday", confirms 1 Oct 2022 income-tax-payer cutoff and that pre-existing (on/before 30 Sep 2022) subscribers who later become taxpayers are unaffected, Aadhaar "desirable not mandatory", nomination mandatory, spouse as default nominee, contribution frequency options (monthly/quarterly/half-yearly), pre-60 vs post-60 death benefit structure
- https://www.pfrda.org.in/documents/33652/307349/APY%20Subscriber%20Information%20Brochure%20English — PFRDA official APY Subscriber Information Brochure (PDF) — confirms 18–40 enrolment age, pension start age 60, government co-contribution formula (50% of contribution or ₹1,000/year, whichever lower), enrolment via PFRDA/NSDL/NPS Trust portals, spouse-continuation / nominee-corpus death provisions
- https://financialservices.gov.in/atal-pension-yojana — Department of Financial Services (Ministry of Finance) official APY page — confirms 18–40 (specifically up to 39 years 364 days) enrolment age, pension start age 60, Aadhaar notified under Aadhaar Act Section 7 for identification, income-tax bar applies to co-contribution eligibility, government co-contribution formula/deadline (joined 1 Jun 2015–31 Mar 2016, paid for FY2015-16 to FY2019-20), enrolment at bank/post office branch holding the savings account, spouse/nominee death provisions

## Verified values
| Item | Value | Source URL |
|---|---|---|
| Enrolment age range | 18 to 40 years (must join before 40th birthday) | https://pfrda.org.in/schemes/atal-pension-yojana-apy ; https://www.pfrda.org.in/w/faqs/atal-pension-yojana |
| Pension begins at | Age 60 | https://pfrda.org.in/schemes/atal-pension-yojana-apy ; https://financialservices.gov.in/atal-pension-yojana |
| Income-tax payers barred? | Yes, from 1 October 2022 — any citizen who is or has been an income-tax payer as of the application date is not eligible to open a NEW APY account. Subscribers who joined on/before 30 September 2022 may continue their existing account and contributions even if they later become a taxpayer. | https://pfrda.org.in/schemes/atal-pension-yojana-apy ; https://www.pfrda.org.in/w/faqs/atal-pension-yojana |
| Bank/Aadhaar requirement | Savings bank account (bank or Department of Posts) is mandatory to join. Aadhaar is "desirable (not mandatory)" at enrolment for identification, but must be submitted in due course if not given upfront. | https://www.pfrda.org.in/w/faqs/atal-pension-yojana |
| Pension tiers | Subscriber chooses one of five fixed monthly pension amounts payable from age 60: ₹1,000 / ₹2,000 / ₹3,000 / ₹4,000 / ₹5,000 | https://pfrda.org.in/schemes/atal-pension-yojana-apy |
| Contribution basis | Contribution amount is determined by the subscriber's age at the time of opening the account, the contribution frequency chosen (monthly/quarterly/half-yearly, via auto-debit), and the pension tier selected — younger entrants pay less. Government co-contributed 50% of the subscriber's contribution or ₹1,000/year (whichever lower) for subscribers who joined between 1 June 2015 and 31 March 2016, were not covered by any other statutory social security scheme, and were not income-tax payers; this co-contribution ran for 5 financial years (FY2015-16 to FY2019-20) and is not available to anyone joining now. | https://www.pfrda.org.in/w/faqs/atal-pension-yojana ; https://financialservices.gov.in/atal-pension-yojana |
| Documents | Mandatory: savings bank account (or Post Office savings account) in the subscriber's name; nominee details (mandatory) — spouse is default nominee if married. Aadhaar number is desirable but not mandatory at enrolment (must be provided eventually). No PAN, ID-proof, or other document list was found spelled out on the official pages fetched. | https://www.pfrda.org.in/w/faqs/atal-pension-yojana |
| Where to enrol | The bank branch or post office where the subscriber holds (or opens) their savings account; also referenced online channels — PFRDA (pfrda.org.in), NSDL/Protean CRA (npscra.nsdl.co.in), NPS Trust (npstrust.org.in), and the eNPS/eAPY online registration route. | https://pfrda.org.in/schemes/atal-pension-yojana-apy ; https://www.pfrda.org.in/documents/33652/307349/APY%20Subscriber%20Information%20Brochure%20English ; https://financialservices.gov.in/atal-pension-yojana |
| On death of subscriber | Before age 60: spouse may continue the subscriber's APY account (making contributions) until the original subscriber would have reached 60, or may withdraw the entire accumulated corpus instead. After age 60 (subscriber died while receiving pension): spouse receives the same monthly pension amount until the spouse's own death; after both subscriber and spouse have died, the nominee receives the accumulated pension wealth (as it stood at the subscriber's age 60). | https://www.pfrda.org.in/w/faqs/atal-pension-yojana ; https://pfrda.org.in/schemes/atal-pension-yojana-apy |

## Could NOT verify
- Full itemized "documents required" checklist (e.g., whether a physical ID proof like voter ID/driving licence is accepted as an alternative when Aadhaar isn't provided, exact registration form fields) — I looked at the PFRDA FAQ page and tried to fetch the official NSDL/Protean CRA FAQ PDF (`https://npscra.nsdl.co.in/nsdl/faq/Final_APY_FAQs_English_18.10.2023.pdf`) and the APY Subscriber Registration Form, but the `npscra.nsdl.co.in` domain would not resolve from my fetch tool (DNS error), and the mirrored `npscra.proteantech.in` copy of the FAQ PDF returned only unreadable/partial binary content that a summarization pass could not extract text from. The PFRDA FAQ page itself explicitly does not provide a full KYC checklist beyond "savings account mandatory, Aadhaar desirable, nomination mandatory."
- Whether any exception or late-enrolment provision exists for people over 40 (e.g., special categories, government scheme migrations) — none was mentioned on any official page fetched; treating "40 is a hard ceiling" as confirmed by absence plus explicit "must enrol by 40th birthday" wording, not as a gap.

## Unverified values seen on non-government sources (DO NOT ENCODE)
- None were used as the basis for any value above. All values in the table came from `pfrda.org.in` or `financialservices.gov.in`. (WebSearch previews surfaced non-government aggregator sites such as coinswitch.co, gripinvest.in, cleartax.in, and nextias.com for the co-contribution query, but these were not fetched or used — the co-contribution figures in this note were confirmed directly from the PFRDA FAQ page and the DFS official page instead.)
