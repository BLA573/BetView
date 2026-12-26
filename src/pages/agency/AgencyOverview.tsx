import { useCallback, useEffect, useState } from "react";
import AgencyLayout from "@/components/agency/AgencyLayout";
import PlanStatusCard from "@/components/agency/PlanStatusCard";
import QueryErrorAlert from "@/components/shared/QueryErrorAlert";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import type { AgencyPlanFields } from "@/lib/agencyPlan";
import { Building2, MessageSquare, Star, CreditCard, Loader2 } from "lucide-react";

interface Stats {
  listings: number;
  inquiries: number;
  featured: number;
  agency: AgencyPlanFields;
}

const AgencyOverview = () => {
  const { agencyId } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    if (!agencyId) {
      setLoading(false);
      setError("No agency profile is linked to this account.");
      return;
    }

    setLoading(true);
    setError(null);
    const [listingsRes, inquiriesRes, agencyRes] = await Promise.all([
      supabase.from("properties").select("id", { count: "exact", head: true }).eq("agency_id", agencyId),
      supabase
        .from("inquiries")
        .select("id, properties!inner(agency_id)", { count: "exact", head: true })
        .eq("properties.agency_id", agencyId),
      supabase.from("agencies").select("status, plan_tier, plan_ends_at, plan_is_trial").eq("id", agencyId).single(),
    ]);

    if (listingsRes.error || inquiriesRes.error || agencyRes.error) {
      setError(
        listingsRes.error?.message || inquiriesRes.error?.message || agencyRes.error?.message || "Failed to load agency dashboard.",
      );
      setLoading(false);
      return;
    }

    setStats({
      listings: listingsRes.count || 0,
      inquiries: inquiriesRes.count || 0,
      featured: 0,
      agency: agencyRes.data,
    });
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const cards = stats
    ? [
      { label: t.agency.myListingsCount, value: String(stats.listings), icon: Building2, color: "text-primary" },
      { label: t.agency.activeInquiriesCount, value: String(stats.inquiries), icon: MessageSquare, color: "text-blue-500" },
      { label: t.agency.featuredActiveCount, value: String(stats.featured), icon: Star, color: "text-yellow-500" },
      { label: t.agency.currentPlan, value: stats.agency.plan_tier.charAt(0).toUpperCase() + stats.agency.plan_tier.slice(1), icon: CreditCard, color: "text-emerald-500" },
    ]
    : [];

  return (
    <AgencyLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">{t.agency.overviewTitle}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t.agency.overviewSubtitle}</p>
        </div>

        {!loading && !error && stats && <PlanStatusCard agency={stats.agency} />}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : error ? (
          <QueryErrorAlert title="Unable to load agency dashboard" message={error} onRetry={fetchOverview} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card) => (
              <div key={card.label} className="p-5 rounded-xl border border-border bg-card shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">{card.label}</span>
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <p className="font-display font-bold text-2xl text-foreground">{card.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a href="/agency/scan-request" className="p-5 rounded-xl border border-border bg-card shadow-card hover:shadow-blue hover:-translate-y-0.5 transition-all group">
            <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">Request a Scan</h3>
            <p className="text-sm text-muted-foreground mt-1">Submit a property for professional 360° scanning</p>
          </a>
          <a href="/agency/leads" className="p-5 rounded-xl border border-border bg-card shadow-card hover:shadow-blue hover:-translate-y-0.5 transition-all group">
            <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">View Leads</h3>
            <p className="text-sm text-muted-foreground mt-1">See inquiries from interested buyers</p>
          </a>
        </div>
      </div>
    </AgencyLayout>
  );
};

export default AgencyOverview;
