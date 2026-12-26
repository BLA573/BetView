import heroVr from "@/assets/hero-vr.webp";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import SignOutConfirmDialog from "@/components/shared/SignOutConfirmDialog";
import LanguageToggle from "@/components/shared/LanguageToggle";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useLanguage } from "@/contexts/LanguageContext";
import { Menu, X, LayoutDashboard, Shield, User, LogOut, LogIn, Play } from "lucide-react";

const HeroSection = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isAgency } = useAuth();
  const { t } = useLanguage();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToDemo = () => {
    document.getElementById("vr-demo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[88vh] sm:min-h-screen flex flex-col overflow-hidden bg-[hsl(215,66%,8%)]">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={heroVr}
          alt="BetView VR real estate platform"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, hsl(215 66% 7% / 0.72) 0%, hsl(215 66% 7% / 0.80) 58%, hsl(215 66% 8%) 100%)",
          }}
        />
      </div>

      {/* ── NAVBAR ── */}
      <nav className="relative z-10 flex items-center justify-between gap-2 container max-w-6xl mx-auto w-full px-4 sm:px-6 py-4 sm:py-5">
        {/* Logo — always visible */}
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="/betview_logo_primary.png"
            alt="BetView logo"
            className="h-8 sm:h-9 w-auto object-contain flex-shrink-0"
          />

          <span className="font-display font-medium text-base sm:text-lg text-white tracking-tight truncate">
            BetView <span className="text-white/65 font-normal">ቤት View</span>
          </span>
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <a href="#vr-demo" className="text-sm text-white/75 hover:text-white transition-colors">{t.common.vrDemo}</a>
          <Link to="/browse" className="text-sm text-white/75 hover:text-white transition-colors">{t.common.browse}</Link>
          <Link to="/pricing" className="text-sm text-white/75 hover:text-white transition-colors">{t.common.pricing}</Link>
          <a href="#solution" className="text-sm text-white/75 hover:text-white transition-colors">{t.common.howItWorks}</a>
          <a href="#agencies" className="text-sm text-white/75 hover:text-white transition-colors">{t.common.forAgencies}</a>
          {isAdmin && (
            <Link to="/admin" className="text-sm text-white/75 hover:text-white transition-colors">{t.common.admin}</Link>
          )}
          {isAgency && (
            <Link to="/agency" className="text-sm text-white/75 hover:text-white transition-colors">{t.common.dashboard}</Link>
          )}
          {user && !isAgency && !isAdmin && (
            <Link to="/profile" className="text-sm text-white/75 hover:text-white transition-colors">{t.common.profile}</Link>
          )}
          {user ? (
            <button onClick={() => setSignOutOpen(true)} className="h-9 px-4 rounded-lg bg-primary text-sm font-medium text-primary-foreground shadow-blue hover:opacity-90 transition-opacity inline-flex items-center">
              {t.common.signOut}
            </button>
          ) : (
            <Link to="/auth" className="h-9 px-4 rounded-lg bg-primary text-sm font-medium text-primary-foreground shadow-blue hover:opacity-90 transition-opacity inline-flex items-center">
              {t.common.signIn}
            </Link>
          )}
          <LanguageToggle compact />
          <ThemeToggle compact />
        </div>

        {/* Mobile-only: language + theme toggle + hamburger button */}
        <div className="flex md:hidden items-center gap-2">
          <LanguageToggle compact />
          <ThemeToggle compact />
          <button
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Menu className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>
      </nav>

      {/* ── MOBILE MENU OVERLAY (only renders on mobile) ── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 h-[100dvh] z-50 md:hidden flex">
          {/* Dim backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Slide-in panel from right */}
          <div
            className="relative ml-auto w-72 max-w-[85vw] h-full flex flex-col pb-[max(1rem,env(safe-area-inset-bottom))]"
            style={{ background: 'hsl(215,66%,8%)', borderLeft: '1px solid hsl(215,40%,18%)' }}
          >
            {/* Panel header */}
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'hsl(215,40%,18%)' }}>
              <div className="flex items-center gap-2">
                <img
                  src="/betview_logo_primary.png"
                  alt="BetView logo"
                  className="h-8 w-auto object-contain"
                />
                <span className="font-display font-semibold text-base text-white">BetView</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nav links + Account action directly in flow so Sign In/Out is always visible */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              <a href="#vr-demo" onClick={() => setMobileMenuOpen(false)} className="flex items-center w-full px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all min-h-[44px]">{t.common.vrDemo}</a>
              <Link to="/browse" onClick={() => setMobileMenuOpen(false)} className="flex items-center w-full px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all min-h-[44px]">{t.common.browse}</Link>
              <Link to="/pricing" onClick={() => setMobileMenuOpen(false)} className="flex items-center w-full px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all min-h-[44px]">{t.common.pricing}</Link>
              <a href="#solution" onClick={() => setMobileMenuOpen(false)} className="flex items-center w-full px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all min-h-[44px]">{t.common.howItWorks}</a>
              <a href="#agencies" onClick={() => setMobileMenuOpen(false)} className="flex items-center w-full px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all min-h-[44px]">{t.common.forAgencies}</a>
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all min-h-[44px]">
                  <Shield className="w-4 h-4 opacity-70" /> {t.common.admin}
                </Link>
              )}
              {isAgency && (
                <Link to="/agency" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all min-h-[44px]">
                  <LayoutDashboard className="w-4 h-4 opacity-70" /> {t.common.dashboard}
                </Link>
              )}
              {user && !isAgency && !isAdmin && (
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all min-h-[44px]">
                  <User className="w-4 h-4 opacity-70" /> {t.common.profile}
                </Link>
              )}

              <div className="pt-3 mt-3 border-t" style={{ borderColor: 'hsl(215,40%,18%)' }}>
                {user ? (
                  <button
                    type="button"
                    onClick={() => { setMobileMenuOpen(false); setSignOutOpen(true); }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-white/25 text-white hover:bg-white/10 transition-all text-sm font-semibold min-h-[44px]"
                  >
                    <LogOut className="w-4 h-4" /> {t.common.signOut}
                  </button>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-blue text-white shadow-blue hover:opacity-90 transition-opacity text-sm font-semibold min-h-[44px]"
                  >
                    <LogIn className="w-4 h-4" /> {t.common.signIn}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <SignOutConfirmDialog open={signOutOpen} onClose={() => setSignOutOpen(false)} />

      {/* ── HERO CONTENT ── */}
      <div className="relative z-10 flex-1 flex items-center w-full container max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 text-[13px] font-medium text-white/70 mb-6 animate-fade-up">
            <span className="inline-block w-6 h-px bg-white/35 flex-shrink-0" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="font-display font-medium text-4xl sm:text-5xl md:text-6xl text-white leading-[1.08] tracking-[-0.025em] animate-fade-up animation-delay-200">
            <span className="text-white/85">{t.hero.titleStart}</span>
            <span className="text-white">{t.hero.titleHighlight}</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-white/70 max-w-xl leading-[1.6] animate-fade-up animation-delay-400">
            {t.hero.subtitle}
          </p>

          <div className="mt-8 w-full sm:w-auto flex flex-col sm:flex-row gap-3 animate-fade-up animation-delay-600">
            <button
              onClick={() => navigate('/browse')}
              className="w-full sm:w-auto min-h-[44px] sm:h-12 px-6 rounded-lg bg-primary text-primary-foreground text-sm sm:text-[15px] font-medium shadow-blue hover:opacity-95 transition-opacity inline-flex items-center justify-center"
            >
              {t.hero.ctaBrowse}
            </button>
            <button
              onClick={scrollToDemo}
              className="w-full sm:w-auto min-h-[44px] sm:h-12 px-6 rounded-lg border border-white/20 bg-white/[0.04] text-white text-sm sm:text-[15px] font-medium hover:bg-white/[0.09] transition-[background-color,border-color] flex items-center gap-2.5 justify-center"
            >
              <Play className="w-4 h-4 text-white/80" strokeWidth={1.5} />
              {t.common.vrDemo}
            </button>
          </div>

          <div className="mt-4 animate-fade-up animation-delay-600">
            <a
              href="#booking-form"
              className="text-sm text-white/70 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
            >
              {t.hero.ctaDemo}
            </a>
          </div>

          {/* Metrics strip */}
          <div className="mt-10 sm:mt-14 pt-8 border-t border-white/10 grid grid-cols-3 gap-6 sm:gap-12 max-w-lg animate-fade-up animation-delay-800">
            {[
              { value: "360°", label: t.hero.statTours },
              { value: t.hero.statReviewedValue, label: t.hero.statReviewed },
              { value: "24/7", label: t.hero.statCities },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <span className="font-display font-medium text-2xl sm:text-[28px] text-white tabular-nums tracking-tight">
                  {stat.value}
                </span>
                <span className="text-xs sm:text-[13px] text-white/60 mt-1">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
