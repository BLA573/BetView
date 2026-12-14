import heroVr from "@/assets/hero-vr.jpg";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import SignOutConfirmDialog from "@/components/shared/SignOutConfirmDialog";
import LanguageToggle from "@/components/shared/LanguageToggle";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useLanguage } from "@/contexts/LanguageContext";
import { Menu, X, LayoutDashboard, Shield, User, LogOut, LogIn } from "lucide-react";

const HeroSection = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isAgency } = useAuth();
  const { t } = useLanguage();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToForm = () => {
    document.getElementById("booking-form")?.scrollIntoView({ behavior: "smooth" });
  };
  const scrollToDemo = () => {
    document.getElementById("vr-demo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={heroVr}
          alt="BetView VR real estate platform"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 gradient-hero opacity-85" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-navy" style={{ background: 'linear-gradient(to bottom, transparent 60%, hsl(215,66%,10%) 100%)' }} />
      </div>

      {/* ── NAVBAR (original desktop layout, hamburger added for mobile) ── */}
      <nav className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-6 md:px-16 py-4 sm:py-6">
        {/* Logo — always visible */}
        <div className="flex items-center min-w-0">
          <img
            src="/betview_logo_primary.png"
            alt="BetView logo"
            className="h-9 sm:h-10 w-auto object-contain flex-shrink-0"
          />

          <span className="font-display font-semibold text-lg sm:text-xl text-white tracking-tight truncate">
            BetView <span className="text-blue-glow font-light">ቤት View</span>
          </span>
        </div>

        {/* Desktop nav — UNCHANGED from original */}
        <div className="hidden md:flex items-center gap-6">
          <a href="#vr-demo" className="text-sm text-white/70 hover:text-white transition-colors">{t.common.vrDemo}</a>
          <Link to="/browse" className="text-sm text-white/70 hover:text-white transition-colors">{t.common.browse}</Link>
          <Link to="/pricing" className="text-sm text-white/70 hover:text-white transition-colors">{t.common.pricing}</Link>
          <a href="#solution" className="text-sm text-white/70 hover:text-white transition-colors">{t.common.howItWorks}</a>
          <a href="#agencies" className="text-sm text-white/70 hover:text-white transition-colors">{t.common.forAgencies}</a>
          {isAdmin && (
            <Link to="/admin" className="text-sm text-white/70 hover:text-white transition-colors">{t.common.admin}</Link>
          )}
          {isAgency && (
            <Link to="/agency" className="text-sm text-white/70 hover:text-white transition-colors">{t.common.dashboard}</Link>
          )}
          {user && !isAgency && !isAdmin && (
            <Link to="/profile" className="text-sm text-white/70 hover:text-white transition-colors">{t.common.profile}</Link>
          )}
          {user ? (
            <button onClick={() => setSignOutOpen(true)} className="px-5 py-2 rounded-lg gradient-blue text-sm font-medium text-white shadow-blue hover:opacity-90 transition-opacity">
              {t.common.signOut}
            </button>
          ) : (
            <Link to="/auth" className="px-5 py-2 rounded-lg gradient-blue text-sm font-medium text-white shadow-blue hover:opacity-90 transition-opacity">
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
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-all"
          >
            <Menu className="w-6 h-6" />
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
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 py-12 sm:py-20">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass mb-6 sm:mb-8 animate-fade-up">
          <div className="w-2 h-2 rounded-full bg-blue-glow animate-pulse flex-shrink-0" />
          <span className="text-[11px] sm:text-xs text-white/85 font-medium tracking-wide">{t.hero.badge}</span>
        </div>

        <h1 className="font-display font-bold text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-white max-w-4xl leading-tight animate-fade-up animation-delay-200">
          {t.hero.titleStart}
          <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'var(--gradient-blue)' }}>
            {t.hero.titleHighlight}
          </span>
        </h1>

        <p className="mt-4 sm:mt-6 text-sm sm:text-base md:text-xl text-white/70 max-w-2xl leading-relaxed animate-fade-up animation-delay-400">
          {t.hero.subtitle}
        </p>

        <div className="mt-8 sm:mt-10 w-full sm:w-auto flex flex-col sm:flex-row gap-3 sm:gap-4 animate-fade-up animation-delay-600">
          <button
            onClick={() => navigate('/browse')}
            className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-xl gradient-blue text-white font-semibold shadow-blue pulse-blue hover:opacity-90 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {t.hero.ctaBrowse}
          </button>
          <button
            onClick={scrollToDemo}
            className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-xl glass text-white font-medium hover:bg-white/10 transition-all flex items-center gap-2 justify-center"
          >
            <span className="w-5 h-5 rounded-full border border-white/50 flex items-center justify-center">
              <svg className="w-2.5 h-2.5 ml-0.5" fill="currentColor" viewBox="0 0 8 10">
                <path d="M0 0l8 5-8 5V0z" />
              </svg>
            </span>
            {t.common.vrDemo}
          </button>
        </div>

        {/* Stats */}
        <div className="mt-12 sm:mt-20 grid grid-cols-3 gap-4 sm:flex sm:gap-10 w-full max-w-md sm:max-w-none justify-center animate-fade-up animation-delay-800">
          {[
            { value: "360°", label: t.hero.statTours },
            { value: "3D", label: t.hero.statVerified },
            { value: "24/7", label: t.hero.statCities },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center">
              <span className="font-display font-bold text-2xl sm:text-3xl text-white">{stat.value}</span>
              <span className="text-xs sm:text-sm text-white/55 mt-1">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="relative z-10 flex justify-center pb-8 animate-bounce">
        <div className="w-6 h-10 rounded-full border border-white/20 flex items-start justify-center pt-1.5">
          <div className="w-1 h-2.5 rounded-full bg-white/40" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
