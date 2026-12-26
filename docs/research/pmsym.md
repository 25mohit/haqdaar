# Pradhan Mantri Shram Yogi Maan-dhan — research findings
Researched: 2026-12-26

## Sources fetched
- https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf — Press Information Bureau factsheet for the Ministry of Labour and Employment, 4 March 2025 — the main source: eligibility, exclusions, documents, contribution table, enrolment, helpline.
- https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/mar/doc20223923901.pdf — Press Information Bureau factsheet, 9 March 2022 — confirms age, income, EPF/NPS/ESIC and income-tax conditions.
- https://licindia.in/documents/d/guest/pm-mandhan-scheme-details-1 — Life Insurance Corporation of India, the scheme's pension fund manager — confirms age, income-tax and NPS/ESI/EPF conditions and the pension amount.
- https://cdnbbsr.s3waas.gov.in/s371e09b16e21f7b6919bbfc43f6a5b2f0/uploads/2023/02/2023022168.pdf — PM-KMY Operational Guidelines, para 5.1(ii) — a person in PM-SYM cannot also join PM-KMY.
- https://labour.gov.in/pm-sym — attempted; the page is drawn by JavaScript and returned no scheme text. https://maandhan.in/ timed out from outside India. No values taken.

## Verified values
| Item | Value | Source URL |
|---|---|---|
| Entry age | 18 to 40 years. The contribution table has a row for entry at 40. | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf |
| Income | The worker's own monthly income of ₹15,000 or less | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf ; https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/mar/doc20223923901.pdf |
| Work | Unorganised sector (street vendors, domestic, construction, agricultural workers and similar) | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf |
| Excluded | Members of EPF, ESIC or NPS; income-tax payers; anyone receiving benefits from another government pension scheme | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf |
| Pension | ₹3,000 a month from age 60 | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf |
| Family pension | 50% to the husband or wife | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf |
| Contribution | ₹55 (joining at 18) to ₹200 (joining at 40) a month, matched by the government. First payment in cash, then auto-debit. | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf |
| Documents | Aadhaar card, savings or Jan Dhan account with IFSC, mobile number | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf |
| Where to apply | Common Service Centre or maandhan.in. Helpline 1800 2676 888. | https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc202534512301.pdf |

## Conflicts between sources
- LIC's page says earnings "less than Rs. 15000"; both PIB factsheets say "₹15,000 or less" / "Rs 15000 or below". The Ministry's own wording (via PIB) is encoded, so exactly ₹15,000 passes.

## Could NOT verify
- The gazette notification itself was not found, so the age and income wording rests on PIB and LIC.
- An official list of common rejection reasons. None was found; the lines in the rule file restate the exclusions above.

## How this is encoded
- The questionnaire asks for household income, but the limit is on the worker's own income. At or under ₹15,000 for the household, the worker's own income must be too, so the rule passes. Above it the answer is unknown, so the result is "you are close", never a flat no.

## Unverified values seen on non-government sources (DO NOT ENCODE)
- None used.
