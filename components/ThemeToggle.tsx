"use client";

import { useEffect, useState } from "react";
import { t } from "@/content/i18n";

type Theme = "light" | "dark";

/**
 * The one thing this app puts in browser storage, and deliberately the only one: a single
 * string, "light" or "dark". It is a display preference, not personal data — none of the
 * answers, and nothing derived from them, is ever persisted (see the README). Without it
 * the theme resets on every navigation, which is worse than storing five characters.
 */
const STORAGE_KEY = "haqdaar-theme";

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function ThemeToggle({ langCode }: { langCode: string }) {
  // `null` until mounted: the server cannot know the visitor's theme, so rendering a
  // definite label during SSR would guarantee a hydration mismatch on half of all visits.
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    setTheme(stored === "light" || stored === "dark" ? stored : systemTheme());
  }, []);

  useEffect(() => {
    if (!theme) return;
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = t(langCode, next === "dark" ? "theme.dark" : "theme.light");

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-pressed={theme === "dark"}
      className="flex min-h-12 items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-lg font-medium text-text-muted transition-colors hover:border-border-strong hover:text-text"
    >
      {/* The icon repeats the word beside it; it never carries the meaning alone. */}
      <span aria-hidden="true" className="text-xl leading-none">
        {next === "dark" ? "◒" : "◓"}
      </span>
      <span suppressHydrationWarning>{label}</span>
    </button>
  );
}
