import { AlertTriangle, EyeOff, Gift } from "lucide-react";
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
  const tone =
    phase === "expired"
      ? "border-destructive/40 bg-destructive/5"
      : needsPlan
        ? "border-yellow-500/40 bg-yellow-500/10"
        : "border-primary/40 bg-primary/5";
  const Icon = phase === "expired" ? EyeOff : needsPlan ? AlertTriangle : Gift;
  const iconColor = phase === "expired" ? "text-destructive" : needsPlan ? "text-yellow-600 dark:text-yellow-400" : "text-primary";

  return (
    <section data-phase={phase} className={`rounded-xl border-2 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 ${tone}`}>
      <Icon className={`w-7 h-7 flex-shrink-0 ${iconColor}`} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <h2 className="font-display font-semibold text-lg text-foreground">{content.title}</h2>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{content.body}</p>
      </div>
      {(phase === "active" || phase === "ending") && (
        <span className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-card border border-border text-sm font-semibold text-foreground whitespace-nowrap">
          {daysLeft === 1 ? text.oneDayLeft : fillText(text.daysLeft, { days: daysLeft })}
        </span>
      )}
      {needsPlan && (
        <Link
          to="/pricing"
          className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-95 transition-opacity whitespace-nowrap"
        >
          {text.choosePlan}
        </Link>
      )}
    </section>
  );
};

export default PlanStatusCard;
