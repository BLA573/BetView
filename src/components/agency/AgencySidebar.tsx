import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Building2,
  MessageSquare,
  ScanLine,
  CreditCard,
  UserCircle,
  Star,
  CalendarCheck,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Dashboard",        url: "/agency",              icon: LayoutDashboard },
  { title: "My Listings",      url: "/agency/listings",     icon: Building2 },
  { title: "My Leads",         url: "/agency/leads",        icon: MessageSquare },
  { title: "Visit Requests",   url: "/agency/visits",       icon: CalendarCheck },
  { title: "Request Scan",     url: "/agency/scan-request", icon: ScanLine },
  { title: "Featured Listings",url: "/agency/featured",     icon: Star },
  { title: "My Plan",          url: "/agency/plan",         icon: CreditCard },
  { title: "Agency Profile",   url: "/agency/profile",      icon: UserCircle },
];

const AgencySidebar = () => {
  const { state } = useSidebar();
  const { agencyId } = useAuth();
  const { t } = useLanguage();
  const collapsed = state === "collapsed";
  const [agencyName, setAgencyName] = useState<string | null>(null);

  const localizedNavItems = [
    { ...navItems[0], title: t.agency.nav.dashboard },
    { ...navItems[1], title: t.agency.nav.listings },
    { ...navItems[2], title: t.agency.nav.leads },
    { ...navItems[3], title: t.agency.nav.visits },
    { ...navItems[4], title: t.agency.nav.scanRequest },
    { ...navItems[5], title: t.agency.nav.featured },
    { ...navItems[6], title: t.agency.nav.plan },
    { ...navItems[7], title: t.agency.nav.profile },
  ];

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

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <img
            src="/betview_logo_primary.png"
            alt="BetView Logo"
            className="h-8 w-auto object-contain flex-shrink-0"
          />
          {!collapsed && (
            <span
              className="font-display font-semibold text-lg text-sidebar-foreground tracking-tight truncate max-w-[140px]"
              title={agencyName || t.agency.portalBrand}
            >
              {agencyName || t.agency.portalBrand}
            </span>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider">
            {t.agency.dashboardGroup}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {localizedNavItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/agency"}
                      className="hover:bg-sidebar-accent/50"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default AgencySidebar;
