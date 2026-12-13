import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AlertCircle, Building2, Users, MessageSquare, Flag, Clock, CheckCircle, Loader2, RefreshCw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useLanguage } from "@/contexts/LanguageContext";

interface Stats {
  totalUsers: number;
  totalListings: number;
  activeInquiries: number;
  pendingApprovals: number;
  flaggedReports: number;
  handledInquiries: number;
}

const StatCard = ({ label, value, icon: Icon, color }: { label: string; value: number; icon: LucideIcon; color: string }) => (
  <div className="p-5 rounded-xl border border-border bg-card shadow-card">
    <div className="flex items-center justify-between mb-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5 text-primary-foreground" />
      </div>
    </div>
    <p className="text-2xl font-display font-bold text-foreground">{value}</p>
    <p className="text-sm text-muted-foreground mt-1">{label}</p>
  </div>
);

const AdminOverview = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0, totalListings: 0, activeInquiries: 0,
    pendingApprovals: 0, flaggedReports: 0, handledInquiries: 0,
  });
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    const [users, listings, inquiries, pending, reports, handled] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("properties").select("id", { count: "exact", head: true }),
      supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("properties").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "handled"),
    ]);

    const firstError = users.error || listings.error || inquiries.error || pending.error || reports.error || handled.error;
    if (firstError) {
      setFetchError(firstError.message || "Failed to load dashboard statistics.");
      setLoading(false);
      return;
    }

    setStats({
      totalUsers: users.count ?? 0,
      totalListings: listings.count ?? 0,
      activeInquiries: inquiries.count ?? 0,
      pendingApprovals: pending.count ?? 0,
      flaggedReports: reports.count ?? 0,
      handledInquiries: handled.count ?? 0,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">{t.admin.overviewTitle}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t.admin.overviewSubtitle}</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16" role="status" aria-label="Loading dashboard statistics">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : fetchError ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-foreground">Unable to load dashboard overview</p>
                <p className="text-sm text-muted-foreground mt-0.5">{fetchError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchStats}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity self-start sm:self-auto"
            >
              <RefreshCw className="w-4 h-4" /> Try again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard label={t.admin.totalUsers} value={stats.totalUsers} icon={Users} color="gradient-blue" />
            <StatCard label={t.admin.totalListings} value={stats.totalListings} icon={Building2} color="bg-accent" />
            <StatCard label={t.admin.activeInquiries} value={stats.activeInquiries} icon={MessageSquare} color="bg-primary" />
            <StatCard label={t.admin.pendingApprovals} value={stats.pendingApprovals} icon={Clock} color="bg-amber-500" />
            <StatCard label={t.admin.flaggedReports} value={stats.flaggedReports} icon={Flag} color="bg-destructive" />
            <StatCard label={t.admin.handledInquiries} value={stats.handledInquiries} icon={CheckCircle} color="bg-emerald-500" />
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminOverview;
