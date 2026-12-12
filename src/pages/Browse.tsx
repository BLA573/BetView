import { useState } from "react";
import BrowseSection from "@/components/landing/BrowseSection";
import FooterSection from "@/components/landing/FooterSection";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import SignOutConfirmDialog from "@/components/shared/SignOutConfirmDialog";
import LanguageToggle from "@/components/shared/LanguageToggle";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useLanguage } from "@/contexts/LanguageContext";


const Browse = () => {
  const { user, isAdmin, isAgency } = useAuth();
  const { t } = useLanguage();
  const [signOutOpen, setSignOutOpen] = useState(false);

  return (
    <main className="min-h-screen bg-background page-transition">
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-16 py-4 bg-card/80 backdrop-blur-lg border-b border-border">
        <Link to="../property/PropertyDetail" className="flex items-center gap-2">
          <img
            src="/betview_logo_primary.png"
            alt="BetView Logo"
            className="h-8 w-auto object-contain"
          />
          <span className="font-display font-semibold text-xl text-foreground tracking-tight">
            BetView <span className="text-accent font-light">ቤት View</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <LanguageToggle compact />
          <ThemeToggle />
          {user && !isAgency && !isAdmin && (
            <Link to="/profile" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t.common.profile}</Link>
          )}
          {user && (
            <button onClick={() => setSignOutOpen(true)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {t.common.signOut}
            </button>
          )}
          <Link to="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {t.common.back}
          </Link>
        </div>
      </nav>

      <BrowseSection />
      <FooterSection />
      <SignOutConfirmDialog open={signOutOpen} onClose={() => setSignOutOpen(false)} />
    </main>
  );
};

export default Browse;
