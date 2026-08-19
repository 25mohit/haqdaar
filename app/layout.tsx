import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {
  Noto_Sans_Devanagari,
  Noto_Sans_Bengali,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
  Noto_Sans_Kannada,
  Noto_Sans_Gujarati,
  Noto_Sans_Malayalam,
  Noto_Sans_Gurmukhi,
  Noto_Sans_Oriya,
  Noto_Sans_Arabic,
} from "next/font/google";
import { APP_NAME } from "@/lib/config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * One `next/font/google` family per script in the 13-language roster (see
 * `lib/languages.ts`), each restricted to its own script subset only — no `latin` or
 * `latin-ext` — and to the two weights the UI actually uses (400 body text, 700
 * headings/bold labels; Tailwind's 500/600 classes fall back to the nearest match, which
 * is a standard, harmless browser behaviour).
 *
 * These are combined into one `--font-script-stack` CSS variable in `globals.css`, in the
 * same order as the imports below, with `ui-sans-serif`/system fonts last. A single CSS
 * `font-family` list resolves per *character*, not per element: the browser picks the
 * first font in the stack that has a glyph for each character it is rendering. Because
 * `next/font` also emits a distinct `unicode-range` per script, the browser only ever
 * downloads the specific script's font file(s) once a character from that script actually
 * appears in the DOM — so the picker (which shows all 13 native labels at once) fetches
 * every script, but any single questionnaire/results screen — which renders only one
 * language at a time — fetches at most one script's files. This is the "per-script
 * loading" the task asks for; it falls out of normal CSS font-matching rather than manual
 * route-based code-splitting.
 */
const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "700"],
  display: "swap",
});
const notoBengali = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali"],
  weight: ["400", "700"],
  display: "swap",
});
const notoTamil = Noto_Sans_Tamil({
  variable: "--font-noto-tamil",
  subsets: ["tamil"],
  weight: ["400", "700"],
  display: "swap",
});
const notoTelugu = Noto_Sans_Telugu({
  variable: "--font-noto-telugu",
  subsets: ["telugu"],
  weight: ["400", "700"],
  display: "swap",
});
const notoKannada = Noto_Sans_Kannada({
  variable: "--font-noto-kannada",
  subsets: ["kannada"],
  weight: ["400", "700"],
  display: "swap",
});
const notoGujarati = Noto_Sans_Gujarati({
  variable: "--font-noto-gujarati",
  subsets: ["gujarati"],
  weight: ["400", "700"],
  display: "swap",
});
const notoMalayalam = Noto_Sans_Malayalam({
  variable: "--font-noto-malayalam",
  subsets: ["malayalam"],
  weight: ["400", "700"],
  display: "swap",
});
const notoGurmukhi = Noto_Sans_Gurmukhi({
  variable: "--font-noto-gurmukhi",
  subsets: ["gurmukhi"],
  weight: ["400", "700"],
  display: "swap",
});
const notoOriya = Noto_Sans_Oriya({
  variable: "--font-noto-oriya",
  subsets: ["oriya"],
  weight: ["400", "700"],
  display: "swap",
});
// Urdu is written in the Arabic script; Noto Sans Arabic also covers the Urdu-specific
// glyph shaping (it's the same Unicode block, not a separate subset).
const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

const SCRIPT_FONT_VARIABLES = [
  geistSans.variable,
  geistMono.variable,
  notoDevanagari.variable,
  notoBengali.variable,
  notoTamil.variable,
  notoTelugu.variable,
  notoKannada.variable,
  notoGujarati.variable,
  notoMalayalam.variable,
  notoGurmukhi.variable,
  notoOriya.variable,
  notoArabic.variable,
].join(" ");

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Find out what government support you may be entitled to.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${SCRIPT_FONT_VARIABLES} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
