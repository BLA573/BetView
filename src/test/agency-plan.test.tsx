// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import PlanStatusCard from "@/components/agency/PlanStatusCard";
import { am } from "@/i18n/am";
import { en } from "@/i18n/en";
import { fillText, getPlanStatus } from "@/lib/agencyPlan";

const h = vi.hoisted(() => ({ lang: "en" }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ t: h.lang === "am" ? am : en, lang: h.lang }) }));
afterEach(() => {
  cleanup();
  h.lang = "en";
});

const DAY = 864e5;
const now = new Date("2027-01-10T12:00:00Z");
const agency = (days: number | null, extra = {}, from = now) => ({
  status: "approved",
  plan_tier: "basic",
  plan_is_trial: true,
  plan_ends_at: days === null ? null : new Date(from.getTime() + days * DAY).toISOString(),
  ...extra,
});

describe("getPlanStatus", () => {
  it.each([
    [120, "active"], [15, "active"], [14, "ending"], [0.5, "ending"],
    [0, "grace"], [-6.9, "grace"], [-7, "expired"], [-30, "expired"], [null, "none"],
  ])("%s days before the end is %s", (days, phase) => {
    expect(getPlanStatus(agency(days), now).phase).toBe(phase);
  });

  it("waits for approval and ignores suspended agencies", () => {
    expect(getPlanStatus(agency(null, { status: "pending" }), now).phase).toBe("pending");
    expect(getPlanStatus(agency(-30, { status: "suspended" }), now).phase).toBe("none");
  });
});

describe("PlanStatusCard", () => {
  const show = (days: number | null, extra = {}) =>
    render(<MemoryRouter><PlanStatusCard agency={agency(days, extra, new Date())} /></MemoryRouter>).container;

  it.each([
    [null, { status: "pending" }, en.agencyPlan.pendingTitle, false],
    [100, {}, en.agencyPlan.trialTitle, false],
    [100, { plan_is_trial: false, plan_tier: "pro" }, "Your Pro plan is active", false],
    [5, {}, en.agencyPlan.trialEndingTitle, true],
    [-2, {}, en.agencyPlan.trialGraceTitle, true],
    [-9, {}, en.agencyPlan.expiredTitle, true],
  ])("%s days, %o: %s", (days, extra, title, hasButton) => {
    show(days, extra);
    expect(screen.getByRole("heading").textContent).toBe(title);
    expect(!!screen.queryByRole("link", { name: en.agencyPlan.choosePlan })).toBe(hasButton);
  });

  it.each(["en", "am"])("leaves no unfilled placeholder in %s", (lang) => {
    h.lang = lang;
    for (const days of [100, 5, 1, -2, -9]) {
      for (const plan_is_trial of [true, false]) {
        expect(show(days, { plan_is_trial }).textContent).not.toMatch(/[{}]|Invalid/);
        cleanup();
      }
    }
  });
});

it("uses the same placeholders in both languages", () => {
  const tags = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
  for (const key of Object.keys(en.agencyPlan) as (keyof typeof en.agencyPlan)[]) {
    expect(tags(am.agencyPlan[key])).toEqual(tags(en.agencyPlan[key]));
  }
  expect(fillText("{a} {b}", { a: 1 })).toBe("1 {b}");
});
