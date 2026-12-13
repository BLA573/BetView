import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Archive, Edit, CheckCircle, XCircle, Clock, Eye } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import PropertyFormModal from "@/components/admin/PropertyFormModal";
import QueryErrorAlert from "@/components/shared/QueryErrorAlert";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";

interface DbProperty {
  id: string;
  title: string;
  location: string;
  price: string;
  mode: string;
  type: string;
  rooms: number;
  images: string[];
  status: string;
  created_at: string;
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  approved: { label: "Approved", variant: "default" },
  pending: { label: "Pending", variant: "secondary" },
  rejected: { label: "Rejected", variant: "destructive" },
  archived: { label: "Archived", variant: "outline" },
};

const AdminListings = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [properties, setProperties] = useState<DbProperty[]>([]);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<string>("all");

  const fetchProperties = useCallback(async () => {
    setFetching(true);
    setFetchError(null);
    let query = supabase
      .from("properties")
      .select("id, title, location, price, mode, type, rooms, images, status, created_at, agency_id")
      .order("created_at", { ascending: false });

    if (filter === "orphan") {
      query = (query as any).is("agency_id", null);
    } else if (filter !== "all") {
      query = query.eq("status", filter);
    }

    const { data, error } = await query;
    if (error) {
      setFetchError(error.message || "Failed to load listings.");
      toast({ title: "Error loading", description: error.message, variant: "destructive" });
    } else {
      setProperties((data as DbProperty[]) || []);
    }
    setFetching(false);
  }, [filter, toast]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("properties").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: `Property ${status}` });
      // Log activity
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("activity_logs").insert({
          admin_id: user.id,
          action: `Property ${status}`,
          target_table: "properties",
          target_id: id,
        });
      }
      fetchProperties();
    }
  };

  const handleArchive = async (id: string) => {
    if (!confirm("Archive this listing? It will be hidden from public view while keeping all inquiry and visit history.")) return;
    const { error } = await supabase.from("properties").update({ status: "archived" }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Property archived", description: "Listing hidden from public view; inquiries preserved." });
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("activity_logs").insert({
          admin_id: user.id,
          action: "Property archived",
          target_table: "properties",
          target_id: id,
        });
      }
      fetchProperties();
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">{t.admin.listingsTitle}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t.admin.listingsSubtitle}</p>
          </div>
          <button
            onClick={() => { setEditId(null); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl gradient-blue text-primary-foreground font-medium shadow-blue hover:opacity-90 transition-all text-sm"
          >
            <Plus className="w-4 h-4" /> {t.admin.addProperty}
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2">
          {["all", "approved", "pending", "rejected", "archived", "orphan"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                filter === f ? "gradient-blue text-primary-foreground shadow-blue" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {fetching ? (
          <div className="flex justify-center py-16" role="status" aria-label="Loading listings">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : fetchError ? (
          <QueryErrorAlert title="Unable to load listings" message={fetchError} onRetry={fetchProperties} />
        ) : properties.length === 0 ? (
          <p className="text-center text-muted-foreground py-16">{t.admin.noProperties}</p>
        ) : (
          <>
          {/* Mobile card view */}
          <div className="sm:hidden space-y-3">
            {properties.map((p) => {
              const sc = statusConfig[p.status] || statusConfig.approved;
              return (
                <div key={p.id} className="p-4 rounded-xl border border-border bg-card space-y-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={p.images?.[0] || "/placeholder.svg"}
                      alt={p.title}
                      className="w-14 h-12 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-foreground truncate">{p.title}</p>
                        <Badge variant={sc.variant}>{sc.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{p.type} · {p.mode}</p>
                      <p className="text-sm font-semibold text-foreground mt-1">{p.price}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1 pt-2 border-t border-border">
                    {p.status !== "approved" && (
                      <button type="button" onClick={() => updateStatus(p.id, "approved")} className="p-2 rounded-lg hover:bg-emerald-50 transition-colors" title="Approve" aria-label={`Approve ${p.title}`}>
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                      </button>
                    )}
                    {p.status !== "rejected" && (
                      <button type="button" onClick={() => updateStatus(p.id, "rejected")} className="p-2 rounded-lg hover:bg-destructive/10 transition-colors" title="Reject" aria-label={`Reject ${p.title}`}>
                        <XCircle className="w-4 h-4 text-destructive" />
                      </button>
                    )}
                    {p.status !== "pending" && (
                      <button type="button" onClick={() => updateStatus(p.id, "pending")} className="p-2 rounded-lg hover:bg-amber-50 transition-colors" title="Set Pending" aria-label={`Set ${p.title} pending`}>
                        <Clock className="w-4 h-4 text-amber-600" />
                      </button>
                    )}
                    <button type="button" onClick={() => { setEditId(p.id); setShowForm(true); }} className="p-2 rounded-lg hover:bg-secondary transition-colors" title="Edit" aria-label={`Edit ${p.title}`}>
                      <Edit className="w-4 h-4 text-muted-foreground" />
                    </button>
                    {p.status !== "archived" && (
                      <button type="button" onClick={() => handleArchive(p.id)} className="p-2 rounded-lg hover:bg-destructive/10 transition-colors" title="Archive listing (preserves inquiries)" aria-label={`Archive ${p.title}`}>
                        <Archive className="w-4 h-4 text-destructive" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden sm:block overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-3 font-medium text-muted-foreground">Property</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Location</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Price</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((p) => {
                  const sc = statusConfig[p.status] || statusConfig.approved;
                  return (
                    <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images?.[0] || "/placeholder.svg"}
                            alt={p.title}
                            className="w-12 h-10 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">{p.title}</p>
                            <p className="text-xs text-muted-foreground">{p.type} · {p.mode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground hidden md:table-cell">{p.location}</td>
                      <td className="p-3 font-medium text-foreground">{p.price}</td>
                      <td className="p-3">
                        <Badge variant={sc.variant}>{sc.label}</Badge>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-1">
                          {p.status !== "approved" && (
                            <button onClick={() => updateStatus(p.id, "approved")} className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors" title="Approve">
                              <CheckCircle className="w-4 h-4 text-emerald-600" />
                            </button>
                          )}
                          {p.status !== "rejected" && (
                            <button onClick={() => updateStatus(p.id, "rejected")} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors" title="Reject">
                              <XCircle className="w-4 h-4 text-destructive" />
                            </button>
                          )}
                          {p.status !== "pending" && (
                            <button onClick={() => updateStatus(p.id, "pending")} className="p-1.5 rounded-lg hover:bg-amber-50 transition-colors" title="Set Pending">
                              <Clock className="w-4 h-4 text-amber-600" />
                            </button>
                          )}
                          <button onClick={() => { setEditId(p.id); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-secondary transition-colors" title="Edit">
                            <Edit className="w-4 h-4 text-muted-foreground" />
                          </button>
                          {p.status !== "archived" && (
                            <button onClick={() => handleArchive(p.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors" title="Archive listing (preserves inquiries)" aria-label="Archive listing">
                              <Archive className="w-4 h-4 text-destructive" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {showForm && (
        <PropertyFormModal
          propertyId={editId}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); fetchProperties(); }}
        />
      )}
    </AdminLayout>
  );
};

export default AdminListings;
