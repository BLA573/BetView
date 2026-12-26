import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageToggle from "@/components/shared/LanguageToggle";
import { getSafeReturnPath } from "@/lib/utils";
import { Building2, User } from "lucide-react";

type AccountType = "buyer" | "agency";

const Auth = () => {
  const location = useLocation();
  // The pricing page sends new agencies straight to the agency sign-up form
  const signUpAsAgency = (location.state as { signUpAs?: string } | null)?.signUpAs === "agency";
  const [isLogin, setIsLogin] = useState(!signUpAsAgency);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [accountType, setAccountType] = useState<AccountType>(signUpAsAgency ? "agency" : "buyer");
  const [agencyName, setAgencyName] = useState("");
  const [agencyPhone, setAgencyPhone] = useState("");
  const [agencyLicense, setAgencyLicense] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [agencySyncing, setAgencySyncing] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user, isAdmin, isAgency, loading, refreshRoles } = useAuth();

  useEffect(() => {
    if (!user || loading) return;
    const defaultPath = isAdmin ? "/admin" : isAgency ? "/agency" : "/browse";
    const targetPath = getSafeReturnPath(location.state, defaultPath);
    if (targetPath.startsWith("/admin") && !isAdmin) {
      navigate(defaultPath, { replace: true });
      return;
    }
    if (targetPath.startsWith("/agency") && !isAgency) {
      navigate(defaultPath, { replace: true });
      return;
    }
    navigate(targetPath, { replace: true });
  }, [user, isAdmin, isAgency, loading, navigate, location.state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast({ title: "Welcome back!" });
        // Redirect is handled by useEffect above when auth state updates
      } else {
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
              account_type: accountType,
              agency_name: accountType === "agency" ? agencyName : null,
              agency_phone: accountType === "agency" ? agencyPhone : null,
              agency_license: accountType === "agency" ? agencyLicense : null,
            },
          },
        });
        if (signUpError) throw signUpError;

        if (!signUpData.user) {
          throw new Error("Signup did not return a user.");
        }

        if (!signUpData.session) {
          toast({
            title: "Account created",
            description: "Check your inbox and confirm your email to finish setup.",
          });
          setIsLogin(true);
          return;
        }

        if (accountType === "agency") {
          await createAgencyProfile(
            {
            name: agencyName,
            phone: agencyPhone,
            license_number: agencyLicense,
            },
            email.trim(),
          );
        }

        toast({ title: "Account created!" });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const createAgencyProfile = useCallback(async (
    agencyData: { name: string; phone: string; license_number: string },
    contactEmail?: string,
  ) => {
    const cleanAgencyData = {
      name: agencyData.name.trim(),
      phone: agencyData.phone.trim(),
      license_number: agencyData.license_number.trim(),
    };

    if (!cleanAgencyData.name || !cleanAgencyData.phone) {
      throw new Error("Agency name and phone are required.");
    }

    const { data, error } = await supabase.rpc("register_agency_account", {
      _name: cleanAgencyData.name,
      _phone: cleanAgencyData.phone,
      _license_number: cleanAgencyData.license_number || null,
      _email: contactEmail?.trim() || email.trim() || null,
    });

    if (error) {
      throw error;
    }

    await refreshRoles();
    return data;
  }, [email, refreshRoles]);

  useEffect(() => {
    if (!user || loading || isAgency || agencySyncing) return;

    const metadata = (user.user_metadata || {}) as {
      account_type?: string;
      agency_name?: string | null;
      agency_phone?: string | null;
      agency_license?: string | null;
    };

    if (metadata.account_type !== "agency") return;
    if (!metadata.agency_name || !metadata.agency_phone) return;

    setAgencySyncing(true);
    void createAgencyProfile(
      {
        name: metadata.agency_name,
        phone: metadata.agency_phone,
        license_number: metadata.agency_license || "",
      },
      user.email || undefined,
    )
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Failed to finish agency setup.";
        toast({ title: "Agency setup pending", description: message, variant: "destructive" });
      })
      .finally(() => setAgencySyncing(false));
  }, [user, loading, isAgency, agencySyncing, createAgencyProfile, toast]);

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 relative">
      <div className="absolute top-4 right-4">
        <LanguageToggle compact />
      </div>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <img
              src="/betview_logo_primary.png"
              alt="BetView Logo"
              className="h-8 w-auto object-contain"
            />
            <span className="font-display font-semibold text-xl text-foreground tracking-tight">
              BetView <span className="text-accent font-light">ቤት View</span>
            </span>
          </Link>
          <h1 className="font-display font-bold text-2xl text-foreground">
            {isLogin ? t.auth.welcomeBack : t.auth.createAccountTitle}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isLogin ? t.auth.signInSubtitle : t.auth.signUpSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 rounded-xl border border-border bg-card shadow-card">
          {/* Role Selector (sign-up only) */}
          {!isLogin && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAccountType("buyer")}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                    accountType === "buyer"
                      ? "border-primary bg-primary/5 shadow-blue"
                      : "border-border bg-secondary/30 hover:border-primary/40"
                  }`}
                >
                  <User className={`w-6 h-6 ${accountType === "buyer" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-sm font-semibold ${accountType === "buyer" ? "text-primary" : "text-foreground"}`}>
                    {t.auth.buyerAccount}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType("agency")}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                    accountType === "agency"
                      ? "border-primary bg-primary/5 shadow-blue"
                      : "border-border bg-secondary/30 hover:border-primary/40"
                  }`}
                >
                  <Building2 className={`w-6 h-6 ${accountType === "agency" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-sm font-semibold ${accountType === "agency" ? "text-primary" : "text-foreground"}`}>
                    {t.auth.agencyAccount}
                  </span>
                </button>
              </div>
            </div>
          )}

          {!isLogin && (
            <div className="space-y-2">
              <Label htmlFor="displayName">{t.auth.displayName}</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t.auth.displayNamePlaceholder}
                required={!isLogin}
              />
            </div>
          )}

          {/* Agency-specific fields */}
          {!isLogin && accountType === "agency" && (
            <div className="space-y-3 p-4 rounded-lg bg-secondary/50 border border-border">
              <p className="text-sm font-medium text-primary">{t.agencyPlan.signupNote}</p>
              <div className="space-y-2">
                <Label htmlFor="agencyName">{t.auth.agencyName}</Label>
                <Input
                  id="agencyName"
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  placeholder={t.auth.agencyNamePlaceholder}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="agencyPhone">{t.auth.agencyPhone}</Label>
                <Input
                  id="agencyPhone"
                  value={agencyPhone}
                  onChange={(e) => setAgencyPhone(e.target.value)}
                  placeholder={t.auth.agencyPhonePlaceholder}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="agencyLicense">{t.auth.agencyLicense}</Label>
                <Input
                  id="agencyLicense"
                  value={agencyLicense}
                  onChange={(e) => setAgencyLicense(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">{t.auth.emailLabel}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t.auth.passwordLabel}</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl gradient-blue text-primary-foreground font-semibold shadow-blue hover:opacity-90 transition-all disabled:opacity-50"
          >
            {submitting
              ? t.auth.pleaseWait
              : isLogin
                ? t.auth.signInBtn
                : t.auth.signUpBtn
            }
          </button>
          {isLogin && (
            <div className="text-right -mt-2">
              <Link to="/forgot-password" className="text-xs text-primary font-medium hover:underline">
                {t.auth.forgotPassword}
              </Link>
            </div>
          )}
          <p className="text-center text-sm text-muted-foreground">
            {isLogin ? t.auth.noAccount : t.auth.hasAccount}{" "}
            <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-primary font-medium hover:underline">
              {isLogin ? t.auth.createOne : t.auth.signInLink}
            </button>
          </p>
        </form>

        {!isLogin && accountType === "agency" && (
          <p className="text-center text-xs text-muted-foreground">
            Agency accounts require approval. You'll get access to your dashboard immediately with limited features until approved.
          </p>
        )}
      </div>
    </main>
  );
};

export default Auth;
