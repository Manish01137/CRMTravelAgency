import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { onLinktreeDomain, LINKTREE_DOMAIN } from '@/lib/linktreeDomain';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AppShell } from '@/components/layout/AppShell';
import { FullPageLoader } from '@/components/ui/spinner';
import { ApiError } from '@/lib/api';
import { LandingPage } from '@/pages/LandingPage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { TermsOfServicePage } from '@/pages/TermsOfServicePage';
import { DataDeletionPage } from '@/pages/DataDeletionPage';
import { OwnerApp } from '@/pages/owner/OwnerApp';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { AcceptInvitePage } from '@/pages/AcceptInvitePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LeadsPage } from '@/pages/LeadsPage';
import { BookingsPage } from '@/pages/BookingsPage';
import { BookingDetailPage } from '@/pages/BookingDetailPage';
import { ItinerariesPage } from '@/pages/ItinerariesPage';
import { ItineraryComposerPage } from '@/pages/ItineraryComposerPage';
import { ItineraryPrintPage } from '@/pages/ItineraryPrintPage';
import { PackagesPage } from '@/pages/PackagesPage';
import { PackageBuilderPage } from '@/pages/PackageBuilderPage';
import { PackageBrochurePage } from '@/pages/PackageBrochurePage';
import { PublicPackagePage } from '@/pages/PublicPackagePage';
import { TasksPage } from '@/pages/TasksPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { InvoicesPage } from '@/pages/InvoicesPage';
import { InvoiceViewPage } from '@/pages/InvoiceViewPage';
import { BillsPage } from '@/pages/BillsPage';
import { HotelsPage } from '@/pages/HotelsPage';
import { EventsPage } from '@/pages/EventsPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { SightseeingPage } from '@/pages/SightseeingPage';
import { HostPageAdminPage } from '@/pages/HostPageAdminPage';
import { HostSiteAdminPage } from '@/pages/HostSiteAdminPage';
import { HostPage } from '@/pages/HostPage';
import { SitePage } from '@/pages/SitePage';
import { LinktreePage } from '@/pages/LinktreePage';
import { LinktreeSettingsPage } from '@/pages/LinktreeSettingsPage';
import { LinktreeCategoriesPage } from '@/pages/LinktreeCategoriesPage';
import { UsersPage } from '@/pages/UsersPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { OrgSettingsPage } from '@/pages/OrgSettingsPage';
import { InvoiceSettingsPage } from '@/pages/InvoiceSettingsPage';
import { ChannelsSettingsPage } from '@/pages/ChannelsSettingsPage';
import { InstagramCallbackPage } from '@/pages/InstagramCallbackPage';
import { InboxPage } from '@/pages/InboxPage';
import { CommunicationsPage } from '@/pages/CommunicationsPage';
import { CallLogPage } from '@/pages/CallLogPage';
import { InstagramCommentsPage } from '@/pages/InstagramCommentsPage';
import { BotFlowsPage } from '@/pages/BotFlowsPage';
import { BotFlowBuilderPage } from '@/pages/BotFlowBuilderPage';
import { AiAgentSettingsPage } from '@/pages/AiAgentSettingsPage';
import { AutomationSettingsPage } from '@/pages/AutomationSettingsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        // Don't retry auth/permission/validation errors.
        if (error instanceof ApiError && error.status < 500) return false;
        return failureCount < 2;
      },
    },
  },
});

/** Requires a session; otherwise redirects to /login. Wraps everything in the shell. */
function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

/** Requires a session but renders WITHOUT the app shell (print views). */
function ProtectedBareRoute() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/** Admin-only sub-tree. */
function AdminRoute() {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

/** Redirects already-authenticated users away from login/signup. */
function PublicOnlyRoute() {
  const { status } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public marketing landing — visible to everyone. */}
      <Route path="/" element={<LandingPage />} />

      {/* Legal — required for Meta App Review (WhatsApp/Instagram permissions). */}
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsOfServicePage />} />
      <Route path="/data-deletion" element={<DataDeletionPage />} />

      {/* Super Admin panel — platform owner only. Self-contained: its own auth
          context, its own routes, no dependency on the tenant AuthProvider above. */}
      <Route path="/owner/*" element={<OwnerApp />} />

      {/* Public LinkTree — the agency's travel package hub. */}
      <Route path="/a/:slug" element={<HostPage />} />
      <Route path="/link/:slug" element={<HostPage />} />

      {/* Public Host Page mini-website (company site). */}
      <Route path="/site/:slug" element={<SitePage />} />

      {/* Public LinkTree module — per-org travel package showcase. */}
      <Route path="/linktree/:slug" element={<LinktreePage />} />

      {/* Public shareable package pages — anyone with the link can view.
          /p/:id      = customer-facing web page (day-wise plan + Book on WhatsApp)
          /p/:id/pdf  = printable brochure (Download PDF) */}
      <Route path="/p/:id" element={<PublicPackagePage />} />
      <Route path="/p/:id/pdf" element={<PackageBrochurePage />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route path="/accept-invite" element={<AcceptInvitePage />} />

      {/* Print-friendly views: authenticated but outside the app shell */}
      <Route element={<ProtectedBareRoute />}>
        <Route path="/invoices/:id" element={<InvoiceViewPage />} />
        <Route path="/packages/:id/brochure" element={<PackageBrochurePage />} />
        <Route path="/bookings/:id/itinerary/print" element={<ItineraryPrintPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/leads" element={<LeadsPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/bookings/:id" element={<BookingDetailPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/itineraries" element={<ItinerariesPage />} />
        <Route path="/bookings/:id/itinerary" element={<ItineraryComposerPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/packages/new" element={<PackageBuilderPage />} />
        <Route path="/packages/:id/edit" element={<PackageBuilderPage />} />
        <Route path="/hotels" element={<HotelsPage />} />
        <Route path="/sightseeing" element={<SightseeingPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/inbox" element={<InboxPage />} />
        <Route path="/communications" element={<CommunicationsPage />} />
        <Route path="/call-log" element={<CallLogPage />} />
        <Route path="/instagram-auto-dm" element={<InstagramCommentsPage />} />
        <Route path="/invoices" element={<InvoicesPage />} />
        <Route path="/bills" element={<BillsPage />} />
        <Route path="/settings/profile" element={<ProfilePage />} />
        <Route element={<AdminRoute />}>
          <Route path="/host-page" element={<HostPageAdminPage />} />
          <Route path="/linktree" element={<LinktreeSettingsPage />} />
          <Route path="/linktree/categories" element={<LinktreeCategoriesPage />} />
          <Route path="/website" element={<HostSiteAdminPage />} />
          <Route path="/team" element={<UsersPage />} />
          <Route path="/settings/organization" element={<OrgSettingsPage />} />
          <Route path="/settings/invoice" element={<InvoiceSettingsPage />} />
          <Route path="/settings/channels" element={<ChannelsSettingsPage />} />
          <Route path="/settings/channels/instagram/callback" element={<InstagramCallbackPage />} />
          <Route path="/bot-flows" element={<BotFlowsPage />} />
          <Route path="/bot-flows/:id" element={<BotFlowBuilderPage />} />
          <Route path="/settings/ai-agent" element={<AiAgentSettingsPage />} />
          <Route path="/settings/automation" element={<AutomationSettingsPage />} />
        </Route>
      </Route>

      {/* Root-level agency slug (domain.com/dodtravels) → Host Page mini-website.
          Registered last among patterns so every app route above wins; only
          unmatched single-segment paths resolve as a Host Page slug. LinkTree has
          its own /linktree/:slug route and is unaffected. */}
      <Route path="/:slug" element={<SitePage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

/**
 * Opened on the shared LinkTree domain: only public pages, no login / CRM.
 *   /<agency-slug>  → that agency's LinkTree
 *   /p/:id, /p/:id/pdf, /site/:slug → the trip pages / brochures it links to
 * The bare domain (and anything unknown) goes to joinetra.com.
 */
function GoToMainSite() {
  useEffect(() => window.location.replace('https://joinetra.com'), []);
  return null;
}

function LinktreeDomainRoutes() {
  return (
    <Routes>
      <Route path="/p/:id" element={<PublicPackagePage />} />
      <Route path="/p/:id/pdf" element={<PackageBrochurePage />} />
      <Route path="/site/:slug" element={<SitePage />} />
      <Route path="/linktree/:slug" element={<LinktreePage />} />
      <Route path="/:slug" element={<LinktreePage />} />
      <Route path="*" element={<GoToMainSite />} />
    </Routes>
  );
}

// One address per link: www.<domain>/x → <domain>/x.
if (onLinktreeDomain() && window.location.hostname.startsWith('www.')) {
  window.location.replace(`https://${LINKTREE_DOMAIN}${window.location.pathname}${window.location.search}`);
}
const linktreeHost = onLinktreeDomain();

export default function App() {
  if (linktreeHost) {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <LinktreeDomainRoutes />
          <Toaster richColors position="top-right" closeButton />
        </BrowserRouter>
      </QueryClientProvider>
    );
  }
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster richColors position="top-right" closeButton />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
