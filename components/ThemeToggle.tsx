"use client";

import { useSyncExternalStore } from "react";
import { t } from "@/content/i18n";

type Theme = "light" | "dark";

/**
 * The one thing this app puts in browser storage, and deliberately the only one: a single
 * string, "light" or "dark". It is a display preference, not personal data — no answer, and
 * nothing derived from one, is ever persisted (see the README). Without it the theme resets
 * on every navigation, which is worse than storing five characters.
 */
const STORAGE_KEY = "haqdaar-theme";
const CHANGE_EVENT = "haqdaar-theme-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * The theme lives in the DOM (`data-theme`) and the OS, not in React — so it is read with
 * `useSyncExternalStore` rather than mirrored into state by an effect. That keeps a single
 * source of truth and avoids the cascading render an effect-then-setState pair causes.
 */
function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/** The server cannot know the visitor's theme; the label corrects itself on hydration. */
function serverTheme(): Theme {
  return "light";
}

export default function ThemeToggle({ langCode }: { langCode: string }) {
  const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = t(langCode, next === "dark" ? "theme.dark" : "theme.light");

  function toggle() {
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private browsing or a full quota: the theme still applies for this page view.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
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
