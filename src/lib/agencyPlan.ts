/** Listings stay visible for this long after the end date (same as agency_plan_expired() in the database). */
export const GRACE_DAYS = 7;
export const REMINDER_DAYS = 14;

const DAY = 24 * 60 * 60 * 1000;

/** Approved listings allowed per plan (same as enforce_listing_limit() in the database). */
export const PLAN_LIMITS = { basic: 5, pro: 15, enterprise: null } as const;

export interface AgencyPlanFields {
  status: string;
  plan_tier: string;
  plan_ends_at: string | null;
  plan_is_trial: boolean;
}

export type PlanPhase = "pending" | "active" | "ending" | "grace" | "expired" | "none";

export interface PlanStatus {
  phase: PlanPhase;
  isTrial: boolean;
  endsAt: Date | null;
  /** When the listings are hidden from buyers. */
  hiddenAt: Date | null;
  daysLeft: number;
}

export const getPlanStatus = (agency: AgencyPlanFields, now = new Date()): PlanStatus => {
  const endsAt = agency.plan_ends_at ? new Date(agency.plan_ends_at) : null;
  const hiddenAt = endsAt && new Date(endsAt.getTime() + GRACE_DAYS * DAY);
  const daysLeft = endsAt ? Math.max(0, Math.ceil((endsAt.getTime() - now.getTime()) / DAY)) : 0;

  let phase: PlanPhase = "none";
  if (agency.status === "pending") phase = "pending";
  else if (agency.status === "approved" && endsAt && hiddenAt) {
    if (now >= hiddenAt) phase = "expired";
    else if (now >= endsAt) phase = "grace";
    else phase = daysLeft <= REMINDER_DAYS ? "ending" : "active";
  }

  return { phase, isTrial: agency.plan_is_trial, endsAt, hiddenAt, daysLeft };
};

export const formatPlanDate = (date: Date, language: "en" | "am") =>
  date.toLocaleDateString(language === "am" ? "am-ET" : "en-GB", { day: "numeric", month: "long", year: "numeric", calendar: "gregory" });

export const fillText = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
