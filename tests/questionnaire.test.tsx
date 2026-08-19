import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LanguagePicker from "@/app/page";

describe("language picker", () => {
  it("offers every language in its own script", () => {
    render(<LanguagePicker />);
    expect(screen.getByText("हिन्दी")).toBeDefined();
    expect(screen.getByText("اردو")).toBeDefined();
    expect(screen.getByText("English")).toBeDefined();
  });
});
