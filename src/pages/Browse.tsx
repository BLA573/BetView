import { useState } from "react";
import BrowseSection from "@/components/landing/BrowseSection";
import FooterSection from "@/components/landing/FooterSection";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import SignOutConfirmDialog from "@/components/shared/SignOutConfirmDialog";
import LanguageToggle from "@/components/shared/LanguageToggle";
import MobileNavDrawer from "@/components/shared/MobileNavDrawer";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useLanguage } from "@/contexts/LanguageContext";


const Browse = () => {
  const { user, isAdmin, isAgency } = useAuth();
  const { t } = useLanguage();
  const [signOutOpen, setSignOutOpen] = useState(false);

  return (
    <main className="min-h-screen bg-background page-transition">
      <nav className="sticky top-0 z-50 flex items-center justify-between gap-2 px-4 sm:px-6 md:px-16 py-3 sm:py-4 bg-card/80 backdrop-blur-lg border-b border-border">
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
          {user && !isAgency && !isAdmin && (
            <Link to="/profile" className="hidden sm:inline text-sm text-muted-foreground hover:text-foreground transition-colors">{t.common.profile}</Link>
          )}
          {user ? (
            <button onClick={() => setSignOutOpen(true)} className="hidden sm:inline text-sm text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5">
              {t.common.signOut}
            </button>
          ) : (
            <Link to="/auth" className="hidden sm:inline px-4 py-1.5 rounded-lg gradient-blue text-sm font-medium text-white shadow-blue hover:opacity-90 transition-opacity">
              {t.common.signIn}
            </Link>
          )}
          <Link to="/" className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5 rounded-lg hover:bg-secondary">
            <ArrowLeft className="w-4 h-4" />
            <span>{t.common.back}</span>
          </Link>
          <MobileNavDrawer onSignOut={() => setSignOutOpen(true)} />
        </div>
      </nav>

      <BrowseSection />
      <FooterSection />
      <SignOutConfirmDialog open={signOutOpen} onClose={() => setSignOutOpen(false)} />
    </main>
  );
};

export default Browse;
