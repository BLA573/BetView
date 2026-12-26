// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import { privacyPolicy } from "@/i18n/privacyPolicy";

let lang: "en" | "am" = "en";
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ lang }) }));
vi.mock("@/components/landing/FooterSection", () => ({ default: () => null }));
vi.mock("@/components/shared/LanguageToggle", () => ({ default: () => null }));
vi.mock("@/components/shared/ThemeToggle", () => ({ default: () => null }));

afterEach(cleanup);

describe("privacy policy", () => {
  it.each(["en", "am"] as const)("shows every section in %s, without template or personal details", (language) => {
    lang = language;
    const { container } = render(<MemoryRouter><PrivacyPolicy /></MemoryRouter>);
    for (const section of privacyPolicy[language].sections) {
      expect(screen.getByRole("heading", { name: section.title })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "info@betview.et" })).toHaveAttribute("href", "mailto:info@betview.et");
    expect(container.innerHTML).not.toMatch(/template|gmail/i);
  });

  it("has the same sections and list lengths in both languages", () => {
    const shape = (language: "en" | "am") => privacyPolicy[language].sections.map((s) => [s.id, s.paragraphs.length, s.items?.length]);
    expect(shape("am")).toEqual(shape("en"));
  });
});
