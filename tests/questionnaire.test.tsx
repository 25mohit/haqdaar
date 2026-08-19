import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LanguagePicker from "@/app/page";

describe("language picker", () => {
  it("says what the tool is before asking anything, in Hindi and in English", () => {
    // The first screen used to render nothing but the brand name and thirteen buttons.
    render(<LanguagePicker />);
    expect(screen.getByText("Find out what help you can get from the government.")).toBeDefined();
    expect(screen.getByText(/सरकार से आपको क्या मदद मिल सकती है/)).toBeDefined();
    expect(screen.getByText(/Choose your language/)).toBeDefined();
    expect(screen.getByText(/अपनी भाषा चुनें/)).toBeDefined();
  });

  it("offers every language in its own script", () => {
    render(<LanguagePicker />);
    expect(screen.getByText("हिन्दी")).toBeDefined();
    expect(screen.getByText("اردو")).toBeDefined();
    expect(screen.getByText("English")).toBeDefined();
  });
});
