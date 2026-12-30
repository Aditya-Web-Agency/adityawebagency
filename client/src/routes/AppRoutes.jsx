import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import ScrollToTop from "../components/common/ScrollToTop";
import CinematicIntro from "../components/animations/CinematicIntro";
import CinemaHud from "../components/animations/CinemaHud";

import HomePage from "../pages/HomePage";
import ServicesPage from "../pages/ServicesPage";
import WorksPage from "../pages/WorksPage";
import PricingPage from "../pages/PricingPage";
import AboutPage from "../pages/AboutPage";
import ContactPage from "../pages/ContactPage";
import { TermsPage, PrivacyPage, RefundPage } from "../pages/PoliciesPage";

import AdminLoginPage from "../pages/admin/AdminLoginPage";
import AdminLayout from "../pages/admin/AdminLayout";
import AdminOverview from "../pages/admin/AdminOverview";
import AdminClients from "../pages/admin/AdminClients";
import AdminTeam from "../pages/admin/AdminTeam";
import AdminMaintenance from "../pages/admin/AdminMaintenance";
import AdminPayments from "../pages/admin/AdminPayments";
import AdminInquiries from "../pages/admin/AdminInquiries";
import AdminProjects from "../pages/admin/AdminProjects";
import AdminPackages from "../pages/admin/AdminPackages";
import AdminContent from "../pages/admin/AdminContent";
import AdminSettings from "../pages/admin/AdminSettings";

import SalesLayout from "../pages/sales/SalesLayout";
import SalesOverview from "../pages/sales/SalesOverview";
import SalesLeads from "../pages/sales/SalesLeads";
import SalesDeals from "../pages/sales/SalesDeals";
import SalesProfile from "../pages/sales/SalesProfile";

export default function AppRoutes() {
  const location = useLocation();
  const isWorkspace =
    location.pathname.startsWith("/admin") || location.pathname.startsWith("/sales");

  return (
    <>
      <ScrollToTop />

      {!isWorkspace && (
        <>
          <CinematicIntro />
          <CinemaHud />
          <Navbar />
        </>
      )}

      <main className={isWorkspace ? "" : "min-h-screen w-full"}>
        <Routes location={location}>
          {/* Public Multi-Page Website */}
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/works" element={<WorksPage />} />
          <Route path="/portfolio" element={<Navigate to="/works" replace />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/refund" element={<RefundPage />} />

          {/* Shared Login & Developer Command Center */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/sales/login" element={<Navigate to="/admin/login" replace />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="clients" element={<AdminClients />} />
            <Route path="team" element={<AdminTeam />} />
            <Route path="maintenance" element={<AdminMaintenance />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="inquiries" element={<AdminInquiries />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="packages" element={<AdminPackages />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Dedicated Role-Based Sales Executive Portal */}
          <Route path="/sales" element={<SalesLayout />}>
            <Route index element={<SalesOverview />} />
            <Route path="leads" element={<SalesLeads />} />
            <Route path="deals" element={<SalesDeals />} />
            <Route path="profile" element={<SalesProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isWorkspace && <Footer />}
    </>
  );
}
