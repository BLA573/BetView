import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database, Tables } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Loader2, RefreshCw, Shield, ShieldOff, UserCog } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";

type ProfileRow = Tables<"profiles">;
type UserRoleRow = Tables<"user_roles">;
type AppRole = Database["public"]["Enums"]["app_role"];

interface UserProfile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  is_blocked: boolean;
  created_at: string;
  roles: string[];
}

const AdminUsers = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    const [profilesRes, rolesRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, user_id, display_name, avatar_url, is_blocked, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role"),
    ]);

    if (profilesRes.error || rolesRes.error) {
      setFetchError((profilesRes.error || rolesRes.error)?.message || "Failed to load users.");
      setLoading(false);
      return;
    }

    const roleMap = new Map<string, string[]>();
    ((rolesRes.data as UserRoleRow[] | null) || []).forEach((r) => {
      const existing = roleMap.get(r.user_id) || [];
      existing.push(r.role);
      roleMap.set(r.user_id, existing);
    });

    setUsers(
      (((profilesRes.data as ProfileRow[] | null) || []).map((p) => ({
        ...p,
        roles: roleMap.get(p.user_id) || ["user"],
      })))
    );
    setLoading(false);
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleBlock = async (profile: UserProfile) => {
    if (busyUserId) return;
    setBusyUserId(profile.user_id);
    try {
      const newVal = !profile.is_blocked;
      const { error } = await supabase.from("profiles").update({ is_blocked: newVal }).eq("id", profile.id);
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: newVal ? "User blocked" : "User unblocked" });
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("activity_logs").insert({
            admin_id: user.id,
            action: newVal ? "User blocked" : "User unblocked",
            target_table: "profiles",
            target_id: profile.user_id,
          });
        }
        await fetchUsers();
      }
    } finally {
      setBusyUserId(null);
    }
  };

  const assignRole = async (userId: string, role: AppRole) => {
    if (busyUserId) return;
    setBusyUserId(userId);
    try {
      const { error } = await supabase.from("user_roles").upsert(
        { user_id: userId, role },
        { onConflict: "user_id,role" }
      );
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: `Role '${role}' assigned` });
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("activity_logs").insert({
            admin_id: user.id,
            action: `Assigned role: ${role}`,
            target_table: "user_roles",
            target_id: userId,
          });
        }
        await fetchUsers();
      }
    } finally {
      setBusyUserId(null);
    }
  };

  const removeRole = async (userId: string, role: AppRole) => {
    if (busyUserId) return;
    if (role === "admin") {
      const adminCount = users.filter((u) => u.roles.includes("admin")).length;
      if (adminCount <= 1) {
        toast({
          title: "Cannot remove last admin",
          description: "At least one active administrator is required.",
          variant: "destructive",
        });
        return;
      }
    }
    setBusyUserId(userId);
    try {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role);
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: `Role '${role}' removed` });
        await fetchUsers();
      }
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">{t.admin.usersTitle}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t.admin.usersSubtitle}</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16" role="status" aria-label="Loading users">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : fetchError ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-foreground">Unable to load users</p>
                <p className="text-sm text-muted-foreground mt-0.5">{fetchError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchUsers}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity self-start sm:self-auto"
            >
              <RefreshCw className="w-4 h-4" /> Try again
            </button>
          </div>
        ) : (
          <>
          {/* Mobile card view */}
          <div className="sm:hidden space-y-3">
            {users.map((u) => (
              <div key={u.id} className="p-4 rounded-xl border border-border bg-card space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full gradient-blue flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-foreground text-xs font-semibold">
                        {(u.display_name || "U")[0].toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{u.display_name || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground truncate">{u.user_id.slice(0, 8)}…</p>
                    </div>
                  </div>
                  <Badge variant={u.is_blocked ? "destructive" : "outline"}>
                    {u.is_blocked ? "Blocked" : "Active"}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1">
                  {u.roles.map((r) => (
                    <Badge key={r} variant={r === "admin" ? "default" : "secondary"} className="text-xs">
                      {r}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <button
                    type="button"
                    disabled={busyUserId === u.user_id}
                    onClick={() => toggleBlock(u)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 disabled:opacity-50"
                  >
                    {u.is_blocked ? <Shield className="w-3.5 h-3.5 text-emerald-600" /> : <ShieldOff className="w-3.5 h-3.5 text-destructive" />}
                    {u.is_blocked ? "Unblock" : "Block"}
                  </button>
                  <div className="flex flex-wrap gap-1">
                    {(["user", "premium_buyer", "admin"] as AppRole[]).map((role) => {
                      const hasRole = u.roles.includes(role);
                      return (
                        <button
                          type="button"
                          key={role}
                          disabled={busyUserId === u.user_id}
                          onClick={() => hasRole ? removeRole(u.user_id, role) : assignRole(u.user_id, role)}
                          className={`px-2 py-1 rounded text-xs capitalize transition-colors disabled:opacity-50 ${hasRole ? "bg-primary/10 text-primary font-medium" : "bg-secondary text-foreground"}`}
                        >
                          {hasRole ? `✓ ${role}` : role}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden sm:block overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-3 font-medium text-muted-foreground">User</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Roles</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Joined</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full gradient-blue flex items-center justify-center flex-shrink-0">
                          <span className="text-primary-foreground text-xs font-semibold">
                            {(u.display_name || "U")[0].toUpperCase()}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">{u.display_name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground truncate">{u.user_id.slice(0, 8)}…</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map((r) => (
                          <Badge key={r} variant={r === "admin" ? "default" : "secondary"} className="text-xs">
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant={u.is_blocked ? "destructive" : "outline"}>
                        {u.is_blocked ? "Blocked" : "Active"}
                      </Badge>
                    </td>
                    <td className="p-3 text-muted-foreground hidden md:table-cell">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          disabled={busyUserId === u.user_id}
                          onClick={() => toggleBlock(u)}
                          className="p-1.5 rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
                          title={u.is_blocked ? "Unblock" : "Block"}
                          aria-label={`${u.is_blocked ? "Unblock" : "Block"} ${u.display_name || "user"}`}
                        >
                          {u.is_blocked ? (
                            <Shield className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <ShieldOff className="w-4 h-4 text-destructive" />
                          )}
                        </button>
                        <div className="relative group">
                          <button
                            type="button"
                            disabled={busyUserId === u.user_id}
                            className="p-1.5 rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
                            title="Manage roles"
                            aria-label={`Manage roles for ${u.display_name || "user"}`}
                          >
                            <UserCog className="w-4 h-4 text-muted-foreground" />
                          </button>
                          <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-lg p-2 hidden group-hover:block group-focus-within:block z-20 min-w-[120px]">
                            {(["user", "premium_buyer", "admin"] as AppRole[]).map((role) => {
                              const hasRole = u.roles.includes(role);
                              return (
                                <button
                                  type="button"
                                  key={role}
                                  disabled={busyUserId === u.user_id}
                                  onClick={() => hasRole ? removeRole(u.user_id, role) : assignRole(u.user_id, role)}
                                  className={`w-full text-left px-3 py-1.5 rounded text-xs capitalize transition-colors disabled:opacity-50 ${hasRole ? "bg-primary/10 text-primary font-medium" : "hover:bg-secondary text-foreground"
                                    }`}
                                >
                                  {hasRole ? `✓ ${role}` : role}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminUsers;
