import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Flag, CheckCircle, XCircle, AlertTriangle, ExternalLink } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import QueryErrorAlert from "@/components/shared/QueryErrorAlert";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

interface Report {
  id: string;
  reporter_id: string;
  target_type: string;
  target_id: string;
  reason: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
  // Resolved display names
  target_label?: string;
  reporter_label?: string;
}

const AdminReports = () => {
  const { toast } = useToast();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setFetchError(null);

    const { data: rawReports, error } = await supabase
      .from("reports")
      .select("id, reporter_id, target_type, target_id, reason, status, admin_notes, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setFetchError(error.message || "Failed to load reports.");
      setLoading(false);
      return;
    }

    if (!rawReports || rawReports.length === 0) {
      setReports([]);
      setLoading(false);
      return;
    }

    // Collect IDs by type so we can batch-fetch labels
    const propertyIds = rawReports.filter(r => r.target_type === "property").map(r => r.target_id);
    const userIds     = rawReports.filter(r => r.target_type === "user").map(r => r.target_id);
    const reporterIds = rawReports.map(r => r.reporter_id);

    const [propertiesRes, profilesRes, reporterProfilesRes] = await Promise.all([
      propertyIds.length > 0
        ? supabase.from("properties").select("id, title").in("id", propertyIds)
        : Promise.resolve({ data: [] }),
      userIds.length > 0
        ? supabase.from("profiles").select("user_id, display_name").in("user_id", userIds)
        : Promise.resolve({ data: [] }),
      supabase.from("profiles").select("user_id, display_name").in("user_id", reporterIds),
    ]);

    const propertyMap = new Map((propertiesRes.data || []).map((p: any) => [p.id, p.title]));
    const profileMap  = new Map((profilesRes.data || []).map((p: any) => [p.user_id, p.display_name || "Unknown User"]));
    const reporterMap = new Map((reporterProfilesRes.data || []).map((p: any) => [p.user_id, p.display_name || "Unknown"]));

    const enriched: Report[] = (rawReports as Report[]).map(r => ({
      ...r,
      target_label:   r.target_type === "property"
        ? (propertyMap.get(r.target_id) ?? `Property ${r.target_id.slice(0, 8)}…`)
        : (profileMap.get(r.target_id) ?? `User ${r.target_id.slice(0, 8)}…`),
      reporter_label: reporterMap.get(r.reporter_id) ?? `User ${r.reporter_id.slice(0, 8)}…`,
    }));

    setReports(enriched);
    setLoading(false);
  }, []);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const updateReport = async (id: string, status: string, adminNotes?: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("reports").update({
      status,
      admin_notes: adminNotes || null,
      resolved_by: user?.id || null,
    }).eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: `Report ${status}` });
      if (user) {
        await supabase.from("activity_logs").insert({
          admin_id: user.id,
          action: `Report ${status}`,
          target_table: "reports",
          target_id: id,
        });
      }
      fetchReports();
    }
  };

  const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    pending:   "default",
    resolved:  "outline",
    dismissed: "secondary",
    actioned:  "destructive",
  };

  const targetLink = (r: Report) => {
    if (r.target_type === "property") {
      return (
        <Link
          to={`/property/${r.target_id}`}
          target="_blank"
          className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
        >
          {r.target_label}
          <ExternalLink className="w-3 h-3" />
        </Link>
      );
    }
    return <span className="font-medium text-foreground">{r.target_label}</span>;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Reports / Moderation</h1>
          <p className="text-sm text-muted-foreground mt-1">Review flagged properties and users</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16" role="status" aria-label="Loading reports">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : fetchError ? (
          <QueryErrorAlert title="Unable to load reports" message={fetchError} onRetry={fetchReports} />
        ) : reports.length === 0 ? (
          <div className="text-center py-16">
            <Flag className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No reports yet. The platform is clean!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="p-4 rounded-xl border border-border bg-card shadow-card space-y-3">
                {/* Header row */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground capitalize">
                      {r.target_type}
                    </span>
                    <Badge variant={statusVariant[r.status] || "outline"} className="capitalize">
                      {r.status}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(r.created_at).toLocaleDateString()}
                  </span>
                </div>

                {/* Target + reporter */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Reported: </span>
                    {targetLink(r)}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Reported by: </span>
                    <span className="font-medium text-foreground">{r.reporter_label}</span>
                  </div>
                </div>

                {/* Reason */}
                <p className="text-sm text-foreground bg-secondary/50 px-3 py-2 rounded-lg">
                  <span className="font-medium text-muted-foreground">Reason: </span>{r.reason}
                </p>

                {/* Admin notes */}
                {r.admin_notes && (
                  <p className="text-xs text-muted-foreground bg-secondary/30 px-3 py-2 rounded-lg">
                    Admin note: {r.admin_notes}
                  </p>
                )}

                {/* Actions */}
                {r.status === "pending" && (
                  <div className="flex gap-2 pt-1 flex-wrap">
                    <button
                      onClick={() => updateReport(r.id, "resolved")}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-700 transition-colors"
                    >
                      <CheckCircle className="w-3 h-3" /> Resolve
                    </button>
                    <button
                      onClick={() => updateReport(r.id, "actioned")}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors"
                    >
                      <XCircle className="w-3 h-3" /> Take Action
                    </button>
                    <button
                      onClick={() => updateReport(r.id, "dismissed")}
                      className="text-xs px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-colors"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminReports;
