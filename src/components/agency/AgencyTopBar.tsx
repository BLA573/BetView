import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ArrowLeft, LogOut } from "lucide-react";
import SignOutConfirmDialog from "@/components/shared/SignOutConfirmDialog";
import LanguageToggle from "@/components/shared/LanguageToggle";
import ThemeToggle from "@/components/shared/ThemeToggle";

const AgencyTopBar = () => {
  const { user, agencyId } = useAuth();
  const { t } = useLanguage();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [agencyName, setAgencyName] = useState<string | null>(null);

  useEffect(() => {
    if (!agencyId) return;
    supabase
      .from("agencies")
      .select("name")
      .eq("id", agencyId)
      .single()
      .then(({ data }) => {
        if (data?.name) setAgencyName(data.name);
      });
  }, [agencyId]);

  const displayLabel = agencyName || user?.email?.split("@")[0] || "Agency";

  return (
    <>
      <header className="sticky top-0 z-50 h-14 flex items-center gap-2 sm:gap-4 px-3 sm:px-4 bg-card border-b border-border">
        <SidebarTrigger className="text-muted-foreground flex-shrink-0" />
        <div className="flex-1" />
        <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
          <LanguageToggle compact />
          <ThemeToggle compact />
          <Link to="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5 rounded-lg hover:bg-secondary" aria-label={t.agency.homeLink}>
            <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">{t.agency.homeLink}</span>
          </Link>
          <div className="flex items-center gap-2 pl-2 border-l border-border">
            <div className="w-8 h-8 rounded-full gradient-blue flex items-center justify-center">
              <span className="text-primary-foreground text-xs font-semibold">{displayLabel[0]?.toUpperCase() || "A"}</span>
            </div>
            <span className="text-sm font-medium text-foreground hidden md:block max-w-[140px] truncate">{displayLabel}</span>
            <button onClick={() => setSignOutOpen(true)} className="p-2 rounded-lg hover:bg-secondary transition-colors" title="Sign Out">
              <LogOut className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>
      </header>
      <SignOutConfirmDialog open={signOutOpen} onClose={() => setSignOutOpen(false)} />
    </>
  );
};

export default AgencyTopBar;
