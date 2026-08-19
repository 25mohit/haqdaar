import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "@/app/page";
import { SCHEMES } from "@/lib/rules";

/**
 * The home page runs before a language has been chosen, so its job is narrow and testable:
 * say what the tool is in both pre-language languages, be honest about what it is not, and
 * offer every language as a way in.
 *
 * The literal strings here were updated when the page grew from a bare picker into a home
 * page — the copy changed deliberately, the assertions follow it. What is asserted is
 * unchanged: both languages present, and a route into all thirteen.
 */
describe("home page", () => {
  it("says what the tool is before asking anything, in Hindi and in English", () => {
    render(<Home />);
    expect(screen.getByText("Find out what help the government owes you.")).toBeDefined();
    expect(screen.getByText(/सरकार से आपको क्या मदद मिल सकती है/)).toBeDefined();
    // "Choose your language" is deliberately in two places: the hero call to action and
    // the heading above the picker itself. Both are the route in.
    expect(screen.getAllByText(/Choose your language/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/अपनी भाषा चुनिए/).length).toBeGreaterThanOrEqual(1);
  });

  it("offers every language in its own script", () => {
    render(<Home />);
    expect(screen.getByText("हिन्दी")).toBeDefined();
    expect(screen.getByText("اردو")).toBeDefined();
    // Every tile now carries its English name as a second line for a helper, so "English"
    // appears both as a native label and as en-IN's own English name.
    expect(screen.getAllByText("English").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Malayalam")).toBeDefined();
    expect(screen.getAllByRole("link", { name: /./ }).length).toBeGreaterThanOrEqual(13);
  });

  it("names the schemes it checks, from the registry rather than retyped copy", () => {
    render(<Home />);
    for (const scheme of SCHEMES) {
      // getAllByText, not getByText: one scheme also appears in the hero preview card, so
      // its name is legitimately on the page twice.
      expect(
        screen.getAllByText(scheme.name).length,
        `${scheme.id} missing`,
      ).toBeGreaterThanOrEqual(1);
    }
  });

  it("states plainly that it is not a government site and stores nothing", () => {
    render(<Home />);
    expect(screen.getByText(/This is not a government site/)).toBeDefined();
    expect(screen.getByText(/Your answers are not kept/)).toBeDefined();
  });
});
