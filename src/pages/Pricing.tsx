import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Building2, Rocket, Star, ArrowLeft, Gift, Smartphone, CreditCard } from "lucide-react";
import FooterSection from "@/components/landing/FooterSection";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageToggle from "@/components/shared/LanguageToggle";
import MobileNavDrawer from "@/components/shared/MobileNavDrawer";
import SignOutConfirmDialog from "@/components/shared/SignOutConfirmDialog";
import ThemeToggle from "@/components/shared/ThemeToggle";


const agencyTiers = [
  {
    name: "Basic",
    price: "3,000",
    yearly: "30,600",
    icon: Building2,
    listings: "5",
    popular: false,
    features: ["Up to 5 active listings", "Lead notifications", "Agency public profile", "Request property scans", "Basic support"],
  },
  {
    name: "Pro",
    price: "7,000",
    yearly: "71,400",
    icon: Star,
    listings: "15",
    popular: true,
    features: ["Up to 15 active listings", "Lead notifications + priority routing", "Agency public profile with badge", "Request property scans", "Priority support"],
  },
  {
    name: "Enterprise",
    price: "15,000",
    yearly: "153,000",
    icon: Rocket,
    listings: "Unlimited",
    popular: false,
    features: ["Unlimited active listings", "Priority lead routing", "Premium agency profile", "Dedicated account manager", "Bulk scan pricing", "Custom analytics dashboard", "24/7 priority support"],
  },
];

const PaymentBadges = () => (
  <div className="flex items-center gap-3 mt-4 flex-wrap">
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-xs font-medium text-foreground">
      <CreditCard className="w-3.5 h-3.5 text-primary" /> CBE Transfer
    </div>
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-xs font-medium text-foreground">
      <Smartphone className="w-3.5 h-3.5 text-primary" /> Telebirr
    </div>
  </div>
);

const Pricing = () => {
  const { user, isAgency } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isYearly, setIsYearly] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const startAgencySignUp = () => navigate("/auth", { state: { signUpAs: "agency" } });

  const handleSelectPlan = (tier: typeof agencyTiers[0]) => {
    if (!user || !isAgency) {
      startAgencySignUp();
      return;
    }
    navigate("/checkout", {
      state: {
        plan: {
          name: tier.name,
          price: isYearly ? tier.yearly : tier.price,
          period: isYearly ? "per year" : "per month",
          cycle: isYearly ? "yearly" : "monthly",
        },
      },
    });
  };

  return (
    <main className="min-h-screen bg-background page-transition">
      {/* Header */}
      <nav className="sticky top-0 z-50 flex items-center justify-between gap-2 px-4 sm:px-6 md:px-16 py-3 sm:py-5 bg-card/80 backdrop-blur-lg border-b border-border">
        <Link to="/" className="flex items-center gap-2 min-w-0">
          <img
            src="/betview_logo_primary.png"
            alt="BetView Logo"
            className="h-8 w-auto object-contain flex-shrink-0"
          />
          <span className="font-display font-semibold text-base sm:text-xl text-foreground tracking-tight truncate">
            BetView <span className="text-accent font-light hidden sm:inline">ቤት View</span>
          </span>
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
          <LanguageToggle compact />
          <ThemeToggle compact />
          <Link to="/" className="hidden sm:flex text-sm text-muted-foreground hover:text-foreground transition-colors items-center gap-1 px-2 py-1.5">
            <ArrowLeft className="w-4 h-4" />
            <span>{t.common.back}</span>
          </Link>
          {user ? (
            <button onClick={() => setSignOutOpen(true)} className="hidden sm:inline text-sm text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5">
              {t.common.signOut}
            </button>
          ) : (
            <Link to="/auth" className="hidden sm:inline px-5 py-2 rounded-lg gradient-blue text-sm font-medium text-white shadow-blue hover:opacity-90 transition-opacity">
              {t.common.signIn}
            </Link>
          )}
          <MobileNavDrawer onSignOut={() => setSignOutOpen(true)} />
        </div>
      </nav>

      {/* Hero */}
      <section className="py-12 sm:py-16 md:py-20 text-center px-4 sm:px-6">
        <p className="text-[13px] font-medium text-primary mb-3">
          {t.pricing.badge}
        </p>
        <h1 className="font-display font-medium text-3xl sm:text-4xl md:text-5xl text-foreground max-w-3xl mx-auto leading-[1.12] tracking-[-0.02em]">
          {t.pricing.titleStart}
          {t.pricing.titleHighlight}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto leading-[1.6]">
          {t.pricing.subtitle}
        </p>
      </section>

      {/* Stream 1: Agency SaaS Tiers */}
      <section className="pb-16 sm:pb-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display font-medium text-2xl sm:text-3xl text-foreground text-center mb-3 tracking-[-0.02em]">{t.pricing.forAgencies}</h2>
          <p className="text-muted-foreground text-center mb-6 max-w-2xl mx-auto">{t.pricing.forAgenciesSub}</p>

          {/* Free months offer */}
          <div className="mb-10 rounded-xl border-2 border-primary/40 bg-primary/5 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <Gift className="w-7 h-7 text-primary flex-shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <h3 className="font-display font-semibold text-xl text-foreground">{t.agencyPlan.bannerTitle}</h3>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{t.agencyPlan.bannerText}</p>
            </div>
            <button
              onClick={() => (isAgency ? navigate("/agency") : startAgencySignUp())}
              className="min-h-[44px] px-6 rounded-lg bg-primary text-primary-foreground text-sm font-medium shadow-blue hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              {isAgency ? t.agencyPlan.goToDashboard : t.agencyPlan.startFree}
            </button>
          </div>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-10">
            <span className={`text-sm font-medium transition-colors ${!isYearly ? "text-foreground" : "text-muted-foreground"}`}>{t.pricing.monthly}</span>
            <button
              onClick={() => setIsYearly((v) => !v)}
              aria-pressed={isYearly}
              aria-label="Toggle billing period"
              className={`relative w-14 h-7 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isYearly ? "bg-primary" : "bg-secondary border border-border"
                }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform duration-200 ${isYearly ? "translate-x-7" : "translate-x-0"
                  }`}
              />
            </button>
            <span className={`flex items-center gap-2 text-sm font-medium transition-colors ${isYearly ? "text-foreground" : "text-muted-foreground"}`}>
              {t.pricing.yearly}
              <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-primary text-primary-foreground">
                {t.pricing.save15}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {agencyTiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative rounded-xl p-6 sm:p-8 border ${tier.popular
                    ? "border-primary bg-primary/[0.03]"
                    : "border-border bg-card"
                  }`}
              >
                {tier.name === "Basic" && (
                  <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-md bg-emerald-700 text-xs font-medium text-white">
                    {t.agencyPlan.basicBadge}
                  </span>
                )}
                {tier.popular && (
                  <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-md bg-primary text-xs font-medium text-primary-foreground">
                    {t.pricing.popularBadge}
                  </span>
                )}
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tier.popular ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}>
                    <tier.icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-display font-medium text-lg text-foreground">{tier.name}</h3>
                    <p className="text-xs text-muted-foreground">Up to {tier.listings} listings</p>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display font-medium text-3xl text-foreground tabular-nums">
                      {isYearly ? tier.yearly : tier.price}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {isYearly ? "ETB/yr" : "ETB/mo"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                    {isYearly
                      ? `≈ ${Math.round(Number(tier.yearly.replace(/,/g, "")) / 12).toLocaleString()} ETB/mo`
                      : `or ${tier.yearly} ETB/year `}
                    {!isYearly && <span className="text-primary font-medium">(save 15%)</span>}
                  </p>
                </div>

                {/* Payment methods */}
                <PaymentBadges />

                <ul className="space-y-3 my-6">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSelectPlan(tier)}
                  className={`block w-full min-h-[44px] py-2.5 rounded-lg text-center font-medium text-sm transition-opacity ${tier.popular
                      ? "bg-primary text-primary-foreground shadow-blue hover:opacity-95"
                      : "border border-border text-foreground hover:bg-secondary"
                    }`}
                >
                  {isAgency ? `${t.pricing.subscribePrefix} — ${tier.name}` : tier.name === "Basic" ? t.agencyPlan.startFree : `${t.pricing.getPlanPrefix} (${tier.name})`}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stream 2: Optional On-Site 360° Scanning */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[hsl(215,66%,8%)] border-t border-white/[0.08]">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[13px] font-medium text-white/60 mb-3">
            {t.pricing.scanBadge}
          </p>
          <h2 className="font-display font-medium text-2xl sm:text-3xl text-white mb-4 tracking-[-0.02em]">{t.pricing.scanTitle}</h2>
          <p className="text-base sm:text-lg mb-10 text-white/65 max-w-2xl mx-auto leading-[1.6]">
            {t.pricing.scanSubtitle}
          </p>
          <div className="rounded-xl p-6 sm:p-8 md:p-10 text-center bg-white/[0.025] border border-white/10">
            <div className="flex items-baseline justify-center gap-2 mb-2">
              <span className="font-display font-medium text-3xl sm:text-4xl text-white tabular-nums">10,000 – 25,000</span>
              <span className="text-white/65">ETB</span>
            </div>
            <p className="text-white/55 mb-6 text-sm sm:text-base">{t.pricing.scanPerProperty}</p>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-sm text-white/75 mb-8">
              {["HD 360° Capture", "Room-by-Room Navigation", "Verified Badge Eligible", "Hosted on BetView", "Complete in 3–5 Days"].map((f) => (
                <span key={f} className="inline-flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  <span>{f}</span>
                </span>
              ))}
            </div>
            <Link
              to="/#booking-form"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-lg bg-primary text-primary-foreground text-sm sm:text-[15px] font-medium shadow-blue hover:opacity-95 transition-opacity"
            >
              {t.pricing.scanCta}
            </Link>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section id="contact-pricing" className="py-16 sm:py-20 px-4 sm:px-6 bg-[hsl(215,66%,8%)] border-t border-white/[0.08]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display font-medium text-2xl sm:text-3xl text-white mb-4 tracking-[-0.02em]">{t.pricing.readyTitle}</h2>
          <p className="text-base sm:text-lg mb-8 text-white/65">
            {t.pricing.readySub}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="mailto:info@betview.et" className="min-h-[44px] px-6 py-3 rounded-lg bg-primary text-primary-foreground text-sm sm:text-[15px] font-medium shadow-blue hover:opacity-95 transition-opacity inline-flex items-center justify-center">
              {t.pricing.contactUs} — info@betview.et
            </a>
            <a href="tel:+251931503581" className="min-h-[44px] px-6 py-3 rounded-lg border border-white/20 bg-white/[0.04] text-white text-sm sm:text-[15px] font-medium hover:bg-white/[0.09] transition-colors inline-flex items-center justify-center">
              {t.pricing.callUs}
            </a>
          </div>
        </div>
      </section>

      <FooterSection />
      <SignOutConfirmDialog open={signOutOpen} onClose={() => setSignOutOpen(false)} />
    </main>
  );
};

export default Pricing;
