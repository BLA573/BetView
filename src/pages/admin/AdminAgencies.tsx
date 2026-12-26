import { useCallback, useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import QueryErrorAlert from "@/components/shared/QueryErrorAlert";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPlanDate, getPlanStatus } from "@/lib/agencyPlan";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, X, ShieldAlert } from "lucide-react";

interface Agency {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  status: "pending" | "approved" | "suspended" | "rejected";
  plan_tier: string;
  plan_ends_at: string | null;
  plan_is_trial: boolean;
  created_at: string;
}

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  approved: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  suspended: "bg-red-500/10 text-red-600 border-red-500/20",
  rejected: "bg-muted text-muted-foreground border-border",
};

const PlanEnd = ({ agency }: { agency: Agency }) => {
  const { phase, endsAt, hiddenAt, daysLeft } = getPlanStatus(agency);
  if (agency.status !== "approved") return <>—</>;
  if (!endsAt || !hiddenAt) return <>No end date</>;
  const kind = agency.plan_is_trial ? "Free" : "Paid";
  const date = formatPlanDate(endsAt, "en");
  if (phase === "expired") return <span className="font-medium text-destructive">Ended {date} · listings hidden</span>;
  if (phase === "grace") {
    return <span className="font-medium text-yellow-700 dark:text-yellow-400">Ended {date} · listings hide on {formatPlanDate(hiddenAt, "en")}</span>;
  }
  return (
    <span className={phase === "ending" ? "font-medium text-yellow-700 dark:text-yellow-400" : undefined}>
      {kind} until {date} ({daysLeft} {daysLeft === 1 ? "day" : "days"} left)
    </span>
  );
};

const AdminAgencies = () => {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchAgencies = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    const { data, error } = await supabase
      .from("agencies")
      .select("id, name, email, phone, status, plan_tier, plan_ends_at, plan_is_trial, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      setFetchError(error.message || "Failed to load agencies.");
      toast({ title: "Failed to load agencies", description: error.message, variant: "destructive" });
      setAgencies([]);
    } else {
      setAgencies((data as Agency[]) || []);
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchAgencies();
  }, [fetchAgencies]);

  const handleUpdateStatus = async (id: string, status: Agency["status"]) => {
    // The first approval starts the 4 free months in the database, so read the dates back
    const { data, error } = await supabase
      .from("agencies")
      .update({ status })
      .eq("id", id)
      .select("status, plan_tier, plan_ends_at, plan_is_trial");
    if (error || !data?.length) {
      toast({ title: "Failed to update", description: error?.message || "The agency was not changed.", variant: "destructive" });
    } else {
      toast({ title: "Agency status updated" });
      setAgencies((prev) => prev.map((a) => (a.id === id ? { ...a, ...data[0], status } : a)));
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
          <div>
            <h1 className="font-display font-medium text-2xl text-foreground">Agencies</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage platform agencies and subscriptions</p>
          </div>

          {fetchError ? (
            <QueryErrorAlert title="Unable to load agencies" message={fetchError} onRetry={fetchAgencies} />
          ) : loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : agencies.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
              No agencies found.
            </div>
          ) : (
            <>
              {/* Mobile card view */}
              <div className="sm:hidden space-y-3">
                {agencies.map((agency) => (
                  <div key={agency.id} className="p-4 rounded-xl border border-border bg-card space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{agency.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{agency.email || "No public email"}</p>
                        <p className="text-xs text-muted-foreground">{agency.phone}</p>
                      </div>
                      <Badge variant="outline" className={statusColors[agency.status]}>
                        {agency.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground"><PlanEnd agency={agency} /></p>
                    <div className="flex items-center justify-between pt-2 border-t border-border gap-2">
                      <span className="text-xs text-muted-foreground capitalize">Plan: <strong className="text-foreground">{agency.plan_tier}</strong></span>
                      <div className="flex flex-wrap gap-1.5">
                        {agency.status === "pending" && (
                          <>
                            <Button size="sm" variant="outline" className="text-emerald-600 hover:text-emerald-700" onClick={() => handleUpdateStatus(agency.id, "approved")}>
                              <Check className="w-4 h-4 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => handleUpdateStatus(agency.id, "rejected")}>
                              <X className="w-4 h-4 mr-1" /> Reject
                            </Button>
                          </>
                        )}
                        {agency.status === "approved" && (
                          <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => handleUpdateStatus(agency.id, "suspended")}>
                            <ShieldAlert className="w-4 h-4 mr-1" /> Suspend
                          </Button>
                        )}
                        {agency.status === "suspended" && (
                          <Button size="sm" variant="outline" className="text-emerald-600 hover:text-emerald-700" onClick={() => handleUpdateStatus(agency.id, "approved")}>
                            <Check className="w-4 h-4 mr-1" /> Unsuspend
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden sm:block rounded-xl border border-border bg-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agency Name</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Ends</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agencies.map((agency) => (
                      <TableRow key={agency.id}>
                        <TableCell className="font-medium">{agency.name}</TableCell>
                        <TableCell>
                          <div className="text-sm">{agency.email || "No public email"}</div>
                          <div className="text-xs text-muted-foreground">{agency.phone}</div>
                        </TableCell>
                        <TableCell className="capitalize">{agency.plan_tier}</TableCell>
                        <TableCell className="text-sm tabular-nums"><PlanEnd agency={agency} /></TableCell>
                        <TableCell>
                          <Badge variant="outline" className={statusColors[agency.status]}>
                            {agency.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          {agency.status === "pending" && (
                            <>
                              <Button size="sm" variant="outline" className="text-emerald-600 hover:text-emerald-700" onClick={() => handleUpdateStatus(agency.id, "approved")}>
                                <Check className="w-4 h-4 mr-1" /> Approve
                              </Button>
                              <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => handleUpdateStatus(agency.id, "rejected")}>
                                <X className="w-4 h-4 mr-1" /> Reject
                              </Button>
                            </>
                          )}
                          {agency.status === "approved" && (
                            <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => handleUpdateStatus(agency.id, "suspended")}>
                              <ShieldAlert className="w-4 h-4 mr-1" /> Suspend
                            </Button>
                          )}
                          {agency.status === "suspended" && (
                            <Button size="sm" variant="outline" className="text-emerald-600 hover:text-emerald-700" onClick={() => handleUpdateStatus(agency.id, "approved")}>
                              <Check className="w-4 h-4 mr-1" /> Unsuspend
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
      </div>
    </AdminLayout>
  );
};

export default AdminAgencies;
