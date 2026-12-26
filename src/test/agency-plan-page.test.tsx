// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/en";
import AgencyPlan from "@/pages/agency/AgencyPlan";

const h = vi.hoisted(() => ({ tier: "basic", count: 0, filters: [] as unknown[][] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ agencyId: "a1" }) }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ t: en, lang: "en" }) }));
vi.mock("@/components/agency/AgencyLayout", () => ({ default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const query = {
        select: () => query,
        eq: (...args: unknown[]) => {
          if (table === "properties") h.filters.push(args);
          return query;
        },
        single: async () => ({ data: { status: "approved", plan_tier: h.tier, plan_ends_at: null, plan_is_trial: false } }),
        then: (resolve: (value: unknown) => void) => resolve({ count: h.count }),
      };
      return query;
    },
  },
}));

afterEach(() => {
  cleanup();
  h.filters.length = 0;
});

describe("My Plan listing limit", () => {
  it.each([
    ["basic", 4, "4 of 5", false],
    ["basic", 5, "5 of 5", true],
    ["pro", 15, "15 of 15", true],
    ["enterprise", 40, "40 of unlimited", false],
  ])("%s with %i listings", async (tier, count, used, warns) => {
    h.tier = tier;
    h.count = count;
    render(<MemoryRouter><AgencyPlan /></MemoryRouter>);
    expect(await screen.findByText(`${used} active listings used`)).toBeTruthy();
    expect(!!screen.queryByText(/reached your limit/)).toBe(warns);
    expect(h.filters).toContainEqual(["status", "approved"]);
  });
});
