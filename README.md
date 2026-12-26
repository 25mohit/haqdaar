# Haqdaar

Haqdaar ("the one entitled to it") is a mobile web questionnaire that tells a low-income
person in India which central government welfare schemes they appear to qualify for or can
join, in their own language, on a phone with a small screen and a slow connection.

It is built for someone who has likely never filled in a government form online: one
question per screen, large tap targets, short plain-language text, a "how far are you from
qualifying" answer instead of a flat no, and thirteen languages including the person's own
script from the very first screen. There is no login and nothing is stored — see
[No storage, no accounts](#no-storage-no-accounts) below.

**This is a research/demo build.** Twelve of its non-English languages are
machine-translated and have not been checked by a native speaker — see
[Language status](#language-status) before showing this to a real user in any language
other than English.

## The architectural rule: the rules decide, the model explains

This is the single most important thing to understand about how the codebase is put
together, and every other design choice follows from it.

**Eligibility is decided by deterministic code, never by the language model.**
[`lib/engine/evaluate.ts`](lib/engine/evaluate.ts) is a pure, synchronous function — no
network call, no model, no clock — that runs a person's answers against a set of
hand-written rule files in [`lib/rules/`](lib/rules/) and returns one of three outcomes per
scheme:

- **`qualifies`** — every criterion passed.
- **`near_miss`** — every *failed* criterion is marked `withinReach` for this person (e.g.
  they're 57 and the cutoff is 60 — plausibly true soon, or a paperwork gap rather than a
  hard fact). This is deliberately a separate bucket from a flat rejection: it's the
  difference between "you don't qualify" and "you're close, here's what would change it."
- **`not_eligible`** — at least one failed criterion is not within reach.

Each rule file (`lib/rules/ignoaps.ts`, `nfsa.ts`, `pmjay.ts`, `pmkisan.ts`, `ignwps.ts`,
`igndps.ts`) is plain data: a list of `criteria`, each a small `test(answers) => boolean`
plus an optional `withinReach(answers) => boolean`, together with the scheme's benefit
amount, required documents, where to apply, common rejection reasons, and its official
source citations. None of that is generated — it is researched and written by a person and
reviewed like any other code change.

**The language model only explains a decision that has already been made.** Once
`evaluate()` has produced a determination, [`lib/explain/client.ts`](lib/explain/client.ts)
asks Claude to turn the scheme's facts and the determination into a short, sixth-grade-level
paragraph in the person's language — headline, what you get, documents, where to go, why
people are rejected, next step. The system prompt is explicit that the model must never
decide eligibility, never add a scheme, and never state a benefit amount that isn't in the
input; it may only rephrase what the rules have already produced. A best-effort
[`verify()`](lib/explain/verify.ts) pass then checks that deterministically: the document
checklist must come back with exactly the number of entries the rule file listed (a longer
list means an invented document, a shorter one a dropped document — either way the rule
file's own list is restored), and every rupee figure in the benefit text must appear as a
rupee figure in the rule file's own `benefit` string — the spec's *"the interface never
renders a benefit amount that is not present in a rule file"* made deterministic rather
than left to the prompt. Both are count/provenance checks rather than string-identity
checks, because the model is asked to write in the person's language and a translated line
can never string-match the English source. Both `explain()` and `verify()` are written so a
model or network failure can never raise — they fall back to a deterministic template built
straight from the rule file's own words (`stubExplanation` in `lib/explain/client.ts`),
never to nothing and never to a made-up answer.

This split exists because the two halves have different tolerances for being wrong. Getting
someone's eligibility wrong can cost them a benefit they were entitled to, or send them to an
office for nothing — that has to be deterministic and testable. Getting the *phrasing* wrong
is a clarity problem, not a safety problem — that's exactly the kind of judgment a language
model is good at, and where rigid template text would read as cold or confusing to someone
with little schooling.

One practical consequence: with no `ANTHROPIC_API_KEY` set (the default for local dev and
for the whole test suite), `explain()` always takes the stub path. The app still works
end-to-end and gives correct eligibility answers — the prose is just the plain rule-file
sentences instead of Claude's rephrasing. This is what makes local development and CI fully
offline.

## How to add a scheme

Every scheme goes through the same four-step process. Skipping a step is how a wrong
eligibility rule ends up shipped to someone who needs it to be right.

1. **Research the scheme from an official source.** Central ministry guidelines PDFs and
   `*.gov.in` / `*.nic.in` portals only — not aggregator or news sites, which routinely
   restate rules that were dropped, changed, or never existed at the central level in the
   first place. `lib/rules/ignoaps.ts` documents a concrete example of this: several
   aggregator sites list a land/asset ceiling and an "already receives another pension"
   exclusion for IGNOAPS that do not appear anywhere in the Ministry's own guidelines, so
   they are explicitly *not* encoded, with a comment explaining why. If a rule can't be
   traced to an official document, it doesn't go in the rule file — see
   [No value ships without a source](#no-value-ships-without-a-source).

2. **Write the rule file.** Create `lib/rules/<schemeId>.ts` exporting a default `Scheme`
   (the shape is in [`lib/rules/types.ts`](lib/rules/types.ts)): `id`, `name`, `authority`
   (`"central"` or `"state"`), `benefit`, `documents`, `office`, `commonRejections`,
   `stateTopUpPossible`, `sources` (at least one `{ url, checkedOn }`), and `criteria` (each
   with a unique `id`, a plain-language `describe` used as source-of-truth English text, a
   `test`, and usually a `withinReach`). Follow an existing file's structure and comment
   style — in particular, note in a comment anything you deliberately left out and why, and
   any state-level variation you found and how you resolved it (see the "Maharashtra"
   comment in `lib/rules/ignoaps.ts` for the pattern).

3. **Write boundary tests in both directions.** `tests/rules/<schemeId>.test.ts` should
   assert, for every numeric threshold: a value that clearly qualifies, a value exactly at
   the boundary, a value one unit below the boundary (should fail), and a value inside the
   `withinReach` band beyond that (should be `near_miss`, not `not_eligible`). See
   `tests/rules/ignoaps.test.ts` for the pattern — age 70 (qualifies), 60 (exactly at
   threshold), 59 (fails), 57 (near miss), 56 (not eligible, just outside the reach band).
   Also assert the scheme cites at least one `.gov.in`/`.nic.in` source with a `checkedOn`
   date, and lists at least one document, an office, and one rejection reason.

4. **Register it.** Add the import and add it to the `SCHEMES` array in
   [`lib/rules/index.ts`](lib/rules/index.ts). `tests/rules/registry.test.ts` will then
   enforce, for every registered scheme: no duplicate scheme or criterion ids, at least one
   criterion and one source, every criterion has a real (>10 character) plain-language
   description, and every source's `checkedOn` date is no earlier than the project start
   date — a cheap trip-wire against a source citation that was copied from another scheme
   and never actually checked.

Run `npm test` after each step — the registry and per-scheme tests are fast and will catch
most mistakes before you touch anything else.

## How to add a language

1. Add a row to `LANGUAGES` in [`lib/languages.ts`](lib/languages.ts): BCP-47 `code`,
   `englishName`, `nativeLabel` (the label shown on the picker, in the language's own
   script), `rtl` (`true` only for Urdu today), and `nativeSpeakerReviewed` (`false` until
   a native speaker has genuinely read the whole translation file).
2. Create `content/i18n/<code>.ts` exporting a `Record<MessageKey, string>` — every key
   listed in [`content/i18n/keys.ts`](content/i18n/keys.ts) must have a non-empty
   translation. `tests/i18n.test.ts` enforces both "every language has a table" and "every
   key in every table" — an incomplete translation file fails the suite, not just a lint
   warning.
3. Register the new file in [`content/i18n/index.ts`](content/i18n/index.ts) (import + add
   to the `MESSAGES` map).
4. Start the file with a `Native-speaker reviewed: NO — machine-translated. Must be
   reviewed by a native speaker before this language is offered to a real user.` comment
   (or `YES` once it genuinely has been) — every existing non-English file in
   `content/i18n/` carries this today. The comment and the `nativeSpeakerReviewed` flag
   from step 1 are the same fact and must be flipped together: the comment is for whoever
   reads the source, the flag is what puts the `language.unreviewed` notice in front of
   the person actually using the app, on both the questionnaire and the results screen.
   `tests/languages.test.ts` asserts that everything except `en-IN` is currently flagged
   unreviewed, so flipping one is a deliberate diff. See
   [Language status](#language-status).
5. If the script isn't already covered in `app/layout.tsx`, add its Noto Sans family via
   `next/font/google`, subsetted to that script only, and add its CSS variable to the
   `--font-script-stack` list in `app/globals.css` (see
   [Fonts and right-to-left support](#fonts-and-right-to-left-support)). All thirteen
   launch scripts are already covered, so this only matters for a fourteenth language.
6. If the language is right-to-left, set `rtl: true` — every screen already reads `dir`
   off `getLanguage(langCode).rtl` and mirrors accordingly (see that section for how far
   that mirroring currently reaches).

`tests/languages.test.ts` and `tests/i18n.test.ts` will fail loudly if any of this is
incomplete, which is the intended safety net — it is very easy to add eleven of thirteen
translations for a new key and not notice.

## No value ships without a source

Every number, every document requirement, and every office in a rule file has to trace
back to an official source in that scheme's `sources` array, and every source carries a
`checkedOn` date recording when it was actually verified. This is enforced, not just a
convention: `tests/rules/registry.test.ts` requires every scheme to have at least one
source and rejects a stale `checkedOn` date, and each scheme's own test file asserts its
source URLs actually look like `.gov.in`/`.nic.in` addresses.

**`commonRejections` is the one field where that claim has to be weaker, and it is worth
saying so plainly.** No government page publishes a list of why applications are turned
away. For `ignwps.ts`, `igndps.ts` and `pmjay.ts` the research notes recorded that row as
NOT FOUND outright; the rejection reasons those files carry are *derived* from rows that
were verified — the document list, the BPL condition, the age band, a state divergence —
and each of those three files now says so in its header comment. They are written as
things to check and ask about, and they must not be presented as an official enumeration.
`nfsa.ts` and `pmkisan.ts` are better off here: their rejection reasons (eKYC/biometric
failure, the Rs.10,000 pension rule and its Class IV/MTS exemption) do come from cited
advisories and operational guidelines.

The `checkedOn` date is not just an internal bookkeeping field — it is shown to the person
using the app, next to the source link, on every scheme card in the results screen
(`components/SchemeCard.tsx`, rendered via the `results.source` / `results.checkedOn` i18n
keys). Government scheme rules change; showing the date a rule was last checked is what
lets a person — or the next engineer — judge how current the information in front of them
actually is.

**A specific trap worth recording so nobody repeats the research time it cost:**
`nsap.nic.in`, the old NSAP (National Social Assistance Programme) portal domain that shows
up all over search results and older documentation, is dead. The live portal, as of this
writing, is **`nsap.dord.gov.in`**. The pension scheme rule files in this repo
(`ignoaps.ts`, `ignwps.ts`, `igndps.ts`) already cite the `.dord.gov.in` domain — if you're
researching a new scheme and land on an `nsap.nic.in` link, that's a dead end; go find the
`dord.gov.in` equivalent instead.

## Language status

The thirteen languages are: English, Hindi, Bengali, Tamil, Telugu, Marathi, Kannada,
Gujarati, Malayalam, Punjabi, Odia, Urdu, and Assamese
(see [`lib/languages.ts`](lib/languages.ts)).

**English is the source of truth.** Every `content/i18n/<code>.ts` file other than
`en-IN.ts` was produced by machine translation and has **not** been reviewed by a native
speaker. Each of those files says so at the top of the file, in a comment:

```ts
// Native-speaker reviewed: NO — machine-translated. Must be reviewed by a
// native speaker before this language is offered to a real user.
```

Every one of those twelve also carries `nativeSpeakerReviewed: false` in
[`lib/languages.ts`](lib/languages.ts), and every questionnaire screen and the results
screen render the `language.unreviewed` notice off that flag — so the person reading the
app is told, in their own language, that a computer translated it and nobody who speaks it
has checked it yet. Do not point a real user at any of the twelve non-English languages
until that review has happened, the comment has been updated to `YES`, and the flag has
been flipped with it. This applies to the fixed UI strings in
`content/i18n/`; it does not apply to the Claude-generated explanation prose, which is
produced live, in the requested language, by the model described above (and which itself
degrades to English stub text with no API key set, as it does throughout this repo's test
suite and local dev by default).

## Fonts and right-to-left support

`app/layout.tsx` loads one `next/font/google` Noto Sans family per script in the roster —
Devanagari, Bengali, Tamil, Telugu, Kannada, Gujarati, Malayalam, Gurmukhi (Punjabi), Odia,
and Arabic (Urdu) — each restricted to its own script subset (no `latin`/`latin-ext`) and to
the two weights the UI actually uses (400 regular, 700 bold). `app/globals.css` combines
all of them into one `--font-script-stack` CSS variable applied to `body`, Latin/Geist
first, each Noto family after it, ending in the system sans-serif stack. A CSS
`font-family` list resolves per *character* — for each glyph the browser needs, it walks
the list until it finds a font that has that glyph — so this one stack is what makes every
script render correctly no matter which language is currently on screen, without any
per-route font switching in markup.

This also keeps the network cost down, but a script's font file being fetched only once a
character from that script is rendered is **not**, by itself, enough — `next/font/google`
defaults every font it loads to `preload: true`, which emits an eager fetch hint for that
font on *every route*, whether or not that route's page contains any text in that script.
Left at the default, a Tamil-speaking user on the questionnaire — a page that only ever
renders Tamil and Latin text — would still eagerly download Odia, Malayalam, Gurmukhi,
Arabic, and every other script's files too. `app/layout.tsx` sets `preload: false` on every
script family except Hindi/Devanagari (the default language, `DEFAULT_LANGUAGE_CODE` in
`lib/languages.ts`) and Geist (the base Latin UI font, needed on every route including the
picker); those two keep the default preload since they're genuinely on the likely
first-paint path.

Measured against a local dev server (Chrome, actual response byte counts, not estimates):
the language picker — which shows all thirteen native labels on one screen and is therefore
the unavoidable worst case — loads 11 font files, **~860 KB**. A cold, direct visit to a
single language's questionnaire page with no prior picker visit (e.g. Tamil, reached
straight from a bookmarked or shared link) dropped from **~1.02 MB before this fix to ~219
KB after it** — a ~79% reduction — because it now fetches only Tamil's own file plus the two
always-preloaded Latin/Devanagari files, instead of eagerly fetching all thirteen scripts
regardless of what the page actually shows. **The picker's ~860 KB is real and largely
irreducible** without changing what the picker shows (it genuinely renders all thirteen
scripts at once); every page after it is not — and no longer is, since the `preload: false`
fix — anywhere near that cost.

Urdu (`ur-IN`) is the only right-to-left language in the roster. Every screen reads
`dir` off `getLanguage(langCode).rtl` and renders the outer container with that `dir`
attribute, which mirrors headings, body text, back/primary buttons, and the results screen
(including flex-row elements like the document checklist, which reverse automatically under
`dir="rtl"`) without any Urdu-specific code path. The questionnaire's choice buttons (ration
card, marital status, the yes/no questions, and the state list) and the state list's
scrollable container use Tailwind's logical properties (`text-start`, `pe-1`) rather than
physical ones (`text-left`, `pr-1`), so they mirror correctly under `dir="rtl"` too, with no
behavior change for the other twelve left-to-right languages.

## No storage, no accounts

There is no database, no login, no analytics, and no logging of answers. A person's answers
live only in the browser's memory for the duration of one session
(`lib/resultsStore.ts` holds the pending result set in-module, read exactly once by the
results screen and then discarded) and in the one request body sent to `/api/explain`,
which is never persisted server-side. Refreshing the results page, or opening it without
having just completed the questionnaire, intentionally shows an empty-state screen that
sends the person back to start over, rather than ever rendering a blank "you qualify for
nothing" page.

### What leaves the server, when a key is set

`/api/explain` is not the end of the road. With `ANTHROPIC_API_KEY` set, each scheme's
explanation is generated by a call to the **Anthropic API**, and that call carries derived
facts about the person. Stated exactly, the payload
(`lib/explain/client.ts`) contains:

- the requested language,
- the outcome the rules already produced (`qualifies` / `near_miss` / `not_eligible`),
- the scheme's own public text — name, benefit, documents, office, rejection reasons,
- and the plain-language `describe` string of each criterion the person **passed** and each
  they **failed**.

That last line is the disclosure that matters, because those strings are derived personal
facts: "You are 60 years old or above", "Your household is on the BPL (Below Poverty Line)
list", "You are widowed", "You hold a disability certificate", "Your family owns cultivable
land in your own name". Which side of the pass/fail split each one lands on says something
true about the person.

What is **not** sent: no raw answer, no number they typed (no age, no income figure, no
acreage, no household size, no disability percentage), no state, no field name from the
`Answers` model, no IP-linked identifier of any kind, and no name — the app never asks for
one. `tests/explain.test.ts` asserts the payload contains none of the ten `Answers` field
names, so this is a test, not a promise.

Nothing about that call is logged or persisted by this app. Anthropic's own handling of API
requests is governed by its API terms, not by anything in this repo; treat it as a
third-party processor when assessing this tool, and note that a real deployment serving
real people would need a privacy notice saying so in each of the thirteen languages.

With no key set — the default for local dev and for the entire test suite — no request
leaves the process at all and the explanation prose comes from the rule files themselves.

## Running it locally

Requires Node.js (developed against Node 24; anything reasonably current should work) and
npm.

```bash
git clone <this repo>
cd haqdaar
npm install
npm run dev       # http://localhost:3000
```

No environment variables or API key are required to run the app locally or to run the test
suite — see [`.env.example`](.env.example). Without `ANTHROPIC_API_KEY` set, the
explanation layer (`lib/explain/client.ts`) returns deterministic stub prose built from the
rule file's own `benefit`/`documents`/`office`/`commonRejections` text instead of calling
Claude. The app is fully functional in this mode — eligibility decisions are unaffected,
since those come entirely from `lib/engine/evaluate.ts`, which never touches the network —
only the phrasing of the explanation is templated instead of model-generated.

```bash
npm test          # full suite, offline, no API key needed
npm run lint       # eslint
npm run build      # production build
```

The suite is 134 tests across 18 files and runs in a few seconds with no network access at
all — this is deliberate, so both local development and CI never depend on Claude API
availability, quota, or cost.

## What's unfinished

- Twelve of the thirteen languages are machine-translated and unreviewed by a native
  speaker (see [Language status](#language-status)).
- `docs/superpowers/specs/2026-08-19-entitlements-navigator-design.md` notes an open
  product question — whether a "near miss" framing risks giving false hope — that this
  build resolves by giving it its own separate results heading rather than folding it into
  either the qualifying or the rejected group; collapsing that distinction is a
  one-line change (in `app/[lang]/results/page.tsx`'s `GROUPS` array) once there's a real
  user to ask.
- This has not been deployed anywhere. There is no live URL yet.

## Rate limiting

`/api/explain` makes one Claude call per scheme on every submission (eleven today), so it is capped per caller: eight
requests a minute, keyed on the forwarded client address, refusing with `429` and a
`Retry-After` header.

Be clear about what that buys. The counter lives in one serverless instance's memory;
Vercel runs many and recycles them, so spreading requests across instances defeats it. It
reliably stops the common cases — a runaway script, an accidental retry loop, one client
hammering a warm instance — and costs nothing to run. Exact limits need a shared store
(Vercel KV, Upstash) or the platform's own edge rate limiting, which is the right place
for it if this ever carries real traffic.

The address is a bucket key only. It is never logged and never stored beyond the counter,
which drops it when the window expires.
