import type { MessageKey } from "./keys";

const messages: Record<MessageKey, string> = {
  "app.tagline": "Find out what help you can get from the government.",
  "picker.heading": "Choose your language",
  "q.age.label": "How old are you?",
  "q.age.example": "For example: 67",
  "q.income.label": "About how much money does your household earn in a month?",
  "q.income.example": "Count everyone who lives with you. For example: 2000 rupees",
  "q.land.label": "Do you own any farmland?",
  "q.land.example": "If you do not own land, enter 0",
  "q.household.label": "How many people live in your home, including you?",
  "q.household.example": "For example: 2",
  "q.rationCard.label": "Do you have a ration card?",
  "q.rationCard.example": "If yes, look at the colour and words printed on it",
  "q.marital.label": "Are you married, widowed, or single?",
  "q.marital.example": "Answer for yourself, not for anyone else",
  "q.disability.label": "Do you have a disability certificate?",
  "q.disability.example": "The certificate shows a percentage on it",
  "q.existingPension.label": "Do you already receive any government pension?",
  "q.existingPension.example": "Money that comes to your bank account every month",
  "nav.next": "Next",
  "nav.back": "Back",
  "nav.submit": "Show what I can get",
  "results.qualifies.heading": "You appear to meet the rules for these",
  "results.nearMiss.heading": "You are close to these",
  "results.notEligible.heading": "These do not apply to you now",
  "results.documents": "Papers to carry",
  "results.office": "Where to go",
  "results.rejections": "Why people are sent back",
  "results.source": "Government page for this",
  "results.checkedOn": "Checked on",
  "results.stateTopUp": "Your state may add more money to this. Ask at the office.",
  "results.disclaimer":
    "This is not a decision. The office decides. Carry your papers and ask them.",
  "error.generic": "Something went wrong. Please try again.",
};

export default messages;
