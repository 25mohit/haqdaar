/**
 * Copy for the home page — the one screen that comes *before* a language is chosen, so it
 * cannot be written in the visitor's language. It is held here rather than in
 * `content/i18n` for the same reason `PRE_LANGUAGE_CODES` exists: these strings are shown
 * in Hindi and English only, and putting them through the thirteen-language table would
 * mean machine-translating marketing copy that nobody in those twelve languages will ever
 * see, and inflating the key set every one of those files must satisfy.
 *
 * Same discipline as the rest of the project applies to the words themselves: nothing here
 * promises an outcome, and nothing claims this is a government service.
 */

export type Bilingual = { en: string; hi: string };

export const HERO = {
  eyebrow: {
    en: "Free. No account. Nothing saved.",
    hi: "मुफ़्त। कोई खाता नहीं। कुछ भी सेव नहीं होता।",
  },
  title: {
    en: "Find out what help the government owes you.",
    hi: "जानिए सरकार से आपको क्या मदद मिल सकती है।",
  },
  body: {
    en: "Answer a few plain questions. See which schemes you appear to qualify for, which papers to carry, and which office to take them to.",
    hi: "कुछ आसान सवालों के जवाब दीजिए। देखिए आप किन योजनाओं के लिए पात्र लगते हैं, कौन से कागज़ ले जाने हैं, और किस दफ़्तर जाना है।",
  },
  cta: { en: "Choose your language", hi: "अपनी भाषा चुनिए" },
  start: { en: "Start now", hi: "अभी शुरू कीजिए" },
  howLink: { en: "How it works", hi: "यह कैसे काम करता है" },
  duration: {
    en: "About two minutes. No account, no forms to sign.",
    hi: "लगभग दो मिनट। न कोई खाता, न कोई फ़ॉर्म भरना।",
  },
} satisfies Record<string, Bilingual>;

/**
 * The counts are derived at render time from the registry and the language roster rather
 * than typed here, so the page cannot advertise "6 schemes" after a seventh is added. Only
 * the label is copy; the number is a fact the code already holds.
 */
export const STATS: { key: "schemes" | "languages" | "stored"; label: Bilingual }[] = [
  { key: "schemes", label: { en: "schemes checked", hi: "योजनाएँ जाँची जाती हैं" } },
  { key: "languages", label: { en: "languages", hi: "भाषाएँ" } },
  { key: "stored", label: { en: "answers stored", hi: "जवाब सेव होते हैं" } },
];

export const STEPS: { title: Bilingual; body: Bilingual }[] = [
  {
    title: { en: "Answer a few questions", hi: "कुछ सवालों के जवाब दीजिए" },
    body: {
      en: "Your age, what your household earns, whether you have a ration card. One question per screen, in your own language.",
      hi: "आपकी उम्र, घर की कमाई, राशन कार्ड है या नहीं। एक स्क्रीन पर एक सवाल, आपकी अपनी भाषा में।",
    },
  },
  {
    title: { en: "See what you may get", hi: "देखिए आपको क्या मिल सकता है" },
    body: {
      en: "Every answer comes from the scheme's own published rules, and each one shows the government page it came from and the date it was checked.",
      hi: "हर जवाब योजना के सरकारी नियमों से आता है, और हर एक के साथ वह सरकारी पन्ना और जाँच की तारीख़ दिखती है।",
    },
  },
  {
    title: { en: "Take the list to the office", hi: "सूची लेकर दफ़्तर जाइए" },
    body: {
      en: "You get the papers to carry and where to go — plus the reasons people are usually turned away, so you are not sent home twice.",
      hi: "आपको मिलती है ले जाने वाले कागज़ों की सूची और दफ़्तर का पता — साथ ही वे कारण जिनसे लोग लौटा दिए जाते हैं, ताकि आपको दोबारा न जाना पड़े।",
    },
  },
];

export const TRUST: {
  key: "sourced" | "rules" | "private" | "notGov";
  title: Bilingual;
  body: Bilingual;
}[] = [
  {
    key: "sourced",
    title: { en: "Every rule has a source", hi: "हर नियम का एक स्रोत है" },
    body: {
      en: "No eligibility rule is written from memory. Each links to the ministry page it was read from, with the date it was last checked.",
      hi: "कोई भी नियम याद से नहीं लिखा गया। हर नियम उस मंत्रालय के पन्ने से जुड़ा है जहाँ से वह पढ़ा गया, और जाँच की तारीख़ के साथ।",
    },
  },
  {
    key: "rules",
    title: { en: "The rules decide, not a chatbot", hi: "फ़ैसला नियम करते हैं, चैटबॉट नहीं" },
    body: {
      en: "Eligibility is worked out by code from those published rules. The AI only puts the answer into plain words — it can never change what you qualify for.",
      hi: "पात्रता उन्हीं प्रकाशित नियमों से कोड द्वारा तय होती है। AI सिर्फ़ जवाब को आसान भाषा में लिखता है — वह आपकी पात्रता बदल नहीं सकता।",
    },
  },
  {
    key: "private",
    title: { en: "Your answers are not kept", hi: "आपके जवाब रखे नहीं जाते" },
    body: {
      en: "No account, no cookies, no database. Your answers live in this browser tab and are gone when you close it.",
      hi: "न खाता, न कुकीज़, न कोई डेटाबेस। आपके जवाब इसी टैब में रहते हैं और बंद करते ही मिट जाते हैं।",
    },
  },
  {
    key: "notGov",
    title: { en: "This is not a government site", hi: "यह सरकारी वेबसाइट नहीं है" },
    body: {
      en: "It explains public schemes and points you at the right office. The office alone decides what you receive.",
      hi: "यह सरकारी योजनाएँ समझाता है और सही दफ़्तर तक पहुँचाता है। आपको क्या मिलेगा, यह सिर्फ़ दफ़्तर तय करता है।",
    },
  },
];

export const SCHEMES_HEADING: Bilingual = {
  en: "What it checks for you",
  hi: "यह आपके लिए क्या जाँचता है",
};

/** Section labels and sub-headings. Each section opens with an eyebrow and a heading. */
export const SECTION = {
  pickerEyebrow: { en: "Step one", hi: "पहला क़दम" },
  stepsEyebrow: { en: "How it works", hi: "यह कैसे काम करता है" },
  stepsHeading: {
    en: "Three steps, and you are done",
    hi: "तीन क़दम, और काम पूरा",
  },
  schemesEyebrow: { en: "Schemes", hi: "योजनाएँ" },
  schemesSub: {
    en: "Every scheme it checks, and what each one pays.",
    hi: "यह जिन योजनाओं को जाँचता है, और हर एक से क्या मिलता है।",
  },
  exampleEyebrow: { en: "Example result", hi: "उदाहरण परिणाम" },
  exampleHeading: {
    en: "What you take with you",
    hi: "आप क्या लेकर जाते हैं",
  },
  exampleSub: {
    en: "A card for each scheme: what you get, the papers to carry, the office to go to — and the government page every line came from.",
    hi: "हर योजना के लिए एक कार्ड: क्या मिलेगा, कौन से कागज़ ले जाने हैं, किस दफ़्तर जाना है — और वह सरकारी पन्ना जहाँ से हर बात ली गई है।",
  },
  trustEyebrow: { en: "Why trust it", hi: "भरोसा क्यों करें" },
  trustHeading: {
    en: "Nothing here is guesswork",
    hi: "यहाँ कुछ भी अंदाज़े से नहीं है",
  },
} satisfies Record<string, Bilingual>;

/** The closing band, which exists to send a reader who scrolled past the picker back to it. */
export const CLOSING = {
  title: { en: "Ready? Pick your language.", hi: "तैयार हैं? अपनी भाषा चुनिए।" },
  body: {
    en: "You will not be asked for your name, your Aadhaar number, or a phone number.",
    hi: "आपसे न नाम पूछा जाएगा, न आधार नंबर, न फ़ोन नंबर।",
  },
} satisfies Record<string, Bilingual>;

export const FOOTER_NOTE: Bilingual = {
  en: "Twelve of the thirteen languages were translated by a computer and have not yet been checked by a native speaker.",
  hi: "तेरह में से बारह भाषाओं का अनुवाद कंप्यूटर ने किया है और किसी मूल वक्ता ने अभी उसे जाँचा नहीं है।",
};

/** The three claims in the hero badge row, each shown with its own icon. */
export const TRUST_BADGES: { key: "free" | "noAccount" | "noDatabase"; text: Bilingual }[] = [
  { key: "free", text: { en: "Free", hi: "मुफ़्त" } },
  { key: "noAccount", text: { en: "No account", hi: "कोई खाता नहीं" } },
  { key: "noDatabase", text: { en: "Nothing saved", hi: "कुछ सेव नहीं होता" } },
];

export const EXAMPLE_LABEL: Bilingual = {
  en: "Example result",
  hi: "उदाहरण परिणाम",
};

export const VERIFIED_LABEL: Bilingual = {
  en: "Checked by a person who speaks this language",
  hi: "इस भाषा को बोलने वाले व्यक्ति ने जाँचा है",
};
