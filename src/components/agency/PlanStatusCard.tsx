import { AlertTriangle, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { fillText, formatPlanDate, getPlanStatus, type AgencyPlanFields } from "@/lib/agencyPlan";

const PlanStatusCard = ({ agency }: { agency: AgencyPlanFields }) => {
  const { t, lang: language } = useLanguage();
  const text = t.agencyPlan;
  const { phase, isTrial, endsAt, hiddenAt, daysLeft } = getPlanStatus(agency);

  if (phase === "none") return null;

  const date = endsAt ? formatPlanDate(endsAt, language) : "";
  const hiddenDate = hiddenAt ? formatPlanDate(hiddenAt, language) : "";
  const plan = agency.plan_tier.charAt(0).toUpperCase() + agency.plan_tier.slice(1);

  const content = {
    pending: { title: text.pendingTitle, body: text.pendingText },
    active: isTrial
      ? { title: text.trialTitle, body: fillText(text.trialText, { date }) }
      : { title: fillText(text.paidTitle, { plan }), body: fillText(text.paidText, { date }) },
    ending: { title: isTrial ? text.trialEndingTitle : text.paidEndingTitle, body: fillText(text.endingText, { date }) },
    grace: { title: isTrial ? text.trialGraceTitle : text.paidGraceTitle, body: fillText(text.graceText, { date: hiddenDate }) },
    expired: { title: text.expiredTitle, body: fillText(text.expiredText, { date }) },
  }[phase];

  const needsPlan = phase === "ending" || phase === "grace" || phase === "expired";
  // Only a problem gets an icon and a color; the rest stays quiet
  const Icon = phase === "expired" ? EyeOff : AlertTriangle;
  const iconColor = phase === "expired" ? "text-destructive" : "text-yellow-700 dark:text-yellow-400";

  return (
    <section data-phase={phase} className="rounded-xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
      <div className="flex-1 min-w-0">
        <h2 className="flex items-center gap-2 font-display font-medium text-lg text-foreground">
          {needsPlan && <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${iconColor}`} strokeWidth={1.5} aria-hidden="true" />}
          {content.title}
        </h2>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed max-w-2xl">{content.body}</p>
      </div>
      {(phase === "active" || phase === "ending") && (
        <p className="text-sm font-medium text-foreground tabular-nums whitespace-nowrap">
          {daysLeft === 1 ? text.oneDayLeft : fillText(text.daysLeft, { days: daysLeft })}
        </p>
      )}
      {needsPlan && (
        <Link
          to="/pricing"
          className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors whitespace-nowrap"
        >
          {text.choosePlan}
        </Link>
      )}
    </section>
  );
};

export default PlanStatusCard;
