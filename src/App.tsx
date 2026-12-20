import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import AdminRouteGuard from "@/components/auth/AdminRouteGuard";
import AgencyRouteGuard from "@/components/auth/AgencyRouteGuard";
import AuthRequiredGuard from "@/components/auth/AuthRequiredGuard";
import { Analytics } from "@vercel/analytics/react"

const Index = lazy(() => import("./pages/Index"));
const Browse = lazy(() => import("./pages/Browse"));
const Auth = lazy(() => import("./pages/Auth"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Profile = lazy(() => import("./pages/Profile"));
const Premium = lazy(() => import("./pages/Premium"));
const SavedProperties = lazy(() => import("./pages/SavedProperties"));
const PropertyAlerts = lazy(() => import("./pages/PropertyAlerts"));
const PropertyDetail = lazy(() => import("./pages/property/PropertyDetail"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));

const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));
const AdminListings = lazy(() => import("./pages/admin/AdminListings"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminInquiriesPage = lazy(() => import("./pages/admin/AdminInquiriesPage"));
const AdminPremium = lazy(() => import("./pages/admin/AdminPremium"));
const AdminPlanRequests = lazy(() => import("./pages/admin/AdminPlanRequests"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));
const AdminActivityLogs = lazy(() => import("./pages/admin/AdminActivityLogs"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminAgencies = lazy(() => import("./pages/admin/AdminAgencies"));
const AdminFeatured = lazy(() => import("./pages/admin/AdminFeatured"));
const AdminScanRequests = lazy(() => import("./pages/admin/AdminScanRequests"));

const AgencyOverview = lazy(() => import("./pages/agency/AgencyOverview"));
const AgencyListings = lazy(() => import("./pages/agency/AgencyListings"));
const AgencyLeads = lazy(() => import("./pages/agency/AgencyLeads"));
const AgencyScanRequest = lazy(() => import("./pages/agency/AgencyScanRequest"));
const AgencyPlan = lazy(() => import("./pages/agency/AgencyPlan"));
const AgencyProfile = lazy(() => import("./pages/agency/AgencyProfile"));
const AgencyFeatured = lazy(() => import("./pages/agency/AgencyFeatured"));
const AgencyVisits = lazy(() => import("./pages/agency/AgencyVisits"));

const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

const ScrollToHash = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const scrollIfReady = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return true;
      }
      return false;
    };

    if (scrollIfReady()) return;
    const timer = window.setTimeout(scrollIfReady, 250);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <Analytics />
    <ThemeProvider>
      <LanguageProvider>
        <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToHash />
          <AuthProvider>
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-background">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                </div>
              }
            >
              <Routes>
                {/* Public */}
                <Route path="/" element={<Index />} />
                <Route path="/browse" element={<Browse />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/property/:id" element={<PropertyDetail />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />

                {/* Auth Required */}
                <Route element={<AuthRequiredGuard />}>
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/premium" element={<Premium />} />
                  <Route path="/saved" element={<SavedProperties />} />
                  <Route path="/alerts" element={<PropertyAlerts />} />
                </Route>

                {/* Agency Routes */}
                <Route element={<AgencyRouteGuard />}>
                  <Route path="/agency" element={<AgencyOverview />} />
                  <Route path="/agency/listings" element={<AgencyListings />} />
                  <Route path="/agency/leads" element={<AgencyLeads />} />
                  <Route path="/agency/visits" element={<AgencyVisits />} />
                  <Route path="/agency/scan-request" element={<AgencyScanRequest />} />
                  <Route path="/agency/plan" element={<AgencyPlan />} />
                  <Route path="/agency/profile" element={<AgencyProfile />} />
                  <Route path="/agency/featured" element={<AgencyFeatured />} />
                </Route>

                {/* Admin Routes */}
                <Route element={<AdminRouteGuard />}>
                  <Route path="/admin" element={<AdminOverview />} />
                  <Route path="/admin/listings" element={<AdminListings />} />
                  <Route path="/admin/users" element={<AdminUsers />} />
                  <Route path="/admin/agencies" element={<AdminAgencies />} />
                  <Route path="/admin/premium" element={<AdminPremium />} />
                  <Route path="/admin/plan-requests" element={<AdminPlanRequests />} />
                  <Route path="/admin/featured" element={<AdminFeatured />} />
                  <Route path="/admin/scan-requests" element={<AdminScanRequests />} />
                  <Route path="/admin/inquiries" element={<AdminInquiriesPage />} />
                  <Route path="/admin/reports" element={<AdminReports />} />
                  <Route path="/admin/activity" element={<AdminActivityLogs />} />
                  <Route path="/admin/settings" element={<AdminSettings />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
