import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Home, Building2, CreditCard, Shield, LayoutDashboard, User, LogIn, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

interface MobileNavDrawerProps {
  onSignOut: () => void;
}

/** Mobile-only hamburger trigger and slide-over menu with navigation and Sign In/Out controls. */
const MobileNavDrawer = ({ onSignOut }: MobileNavDrawerProps) => {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, isAgency } = useAuth();
  const { t } = useLanguage();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="sm:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {open && (
        <div className="fixed inset-0 h-[100dvh] z-[60] sm:hidden flex">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative ml-auto w-72 max-w-[85vw] h-full bg-card border-l border-border flex flex-col pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <span className="font-display font-semibold text-base text-foreground">BetView</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-secondary min-h-[44px]">
                <Home className="w-4 h-4 text-muted-foreground" /> {t.agency.homeLink}
              </Link>
              <Link to="/browse" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-secondary min-h-[44px]">
                <Building2 className="w-4 h-4 text-muted-foreground" /> {t.common.browse}
              </Link>
              <Link to="/pricing" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-secondary min-h-[44px]">
                <CreditCard className="w-4 h-4 text-muted-foreground" /> {t.common.pricing}
              </Link>
              {isAdmin && (
                <Link to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-secondary min-h-[44px]">
                  <Shield className="w-4 h-4 text-muted-foreground" /> {t.common.admin}
                </Link>
              )}
              {isAgency && (
                <Link to="/agency" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-secondary min-h-[44px]">
                  <LayoutDashboard className="w-4 h-4 text-muted-foreground" /> {t.common.dashboard}
                </Link>
              )}
              {user && !isAgency && !isAdmin && (
                <Link to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-secondary min-h-[44px]">
                  <User className="w-4 h-4 text-muted-foreground" /> {t.common.profile}
                </Link>
              )}

              <div className="pt-3 mt-3 border-t border-border">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-border text-foreground hover:bg-secondary transition-colors text-sm font-semibold min-h-[44px]"
                  >
                    <LogOut className="w-4 h-4" /> {t.common.signOut}
                  </button>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setOpen(false)}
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
    </>
  );
};

export default MobileNavDrawer;
