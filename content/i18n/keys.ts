export const KEYS = [
  "app.tagline",
  "picker.heading",
  "q.age.label", "q.age.example",
  "q.income.label", "q.income.example",
  "q.land.label", "q.land.example",
  "q.household.label", "q.household.example",
  "q.rationCard.label", "q.rationCard.example",
  "q.marital.label", "q.marital.example",
  "q.disability.label", "q.disability.example",
  "q.existingPension.label", "q.existingPension.example",
  "nav.next", "nav.back", "nav.submit",
  "results.qualifies.heading",
  "results.nearMiss.heading",
  "results.notEligible.heading",
  "results.documents", "results.office", "results.rejections",
  "results.source", "results.checkedOn", "results.stateTopUp",
  "results.disclaimer",
  "error.generic",
] as const;

export type MessageKey = (typeof KEYS)[number];
