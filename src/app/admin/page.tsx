"use client";

import { useAdmin, AdminProvider } from "../../components/admin/AdminContext";
import AdminLogin from "../../components/admin/AdminLogin";
import AdminHeader from "../../components/admin/AdminHeader";
import AdminAnalytics from "../../components/admin/AdminAnalytics";
import AdminTabs from "../../components/admin/AdminTabs";
import AdminModals from "../../components/admin/AdminModals";
import { CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Tab components
import ReservationsTab from "../../components/admin/tabs/ReservationsTab";
import SeatingLayoutTab from "../../components/admin/tabs/SeatingLayoutTab";
import WaitlistTab from "../../components/admin/tabs/WaitlistTab";
import CustomersTab from "../../components/admin/tabs/CustomersTab";
import HolidaysTab from "../../components/admin/tabs/HolidaysTab";
import AuditLogsTab from "../../components/admin/tabs/AuditLogsTab";
import MenuManagementTab from "../../components/admin/tabs/MenuManagementTab";
import LandingPageTab from "../../components/admin/tabs/LandingPageTab";

function AdminDashboardInner() {
  const {
    isLoggedIn,
    activeTab,
    newBookingAlert,
    setNewBookingAlert,
    setSearchQuery,
    simulationStatusMsg,
    setSimulationStatusMsg,
  } = useAdmin();

  if (!isLoggedIn) {
    return <AdminLogin />;
  }

  return (
    <div className="min-h-screen bg-brand-bg p-6 md:p-10 text-brand-dark relative text-left">
      {/* Realtime Alert popup */}
      <AnimatePresence>
        {newBookingAlert && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -50, x: "-50%" }}
            className="fixed top-6 left-1/2 z-50 bg-brand-dark border border-brand-gold text-brand-bg px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-3 text-xs font-bold uppercase tracking-wide cursor-pointer hover:bg-brand-gold hover:text-brand-dark transition-colors duration-300"
            onClick={() => {
              setSearchQuery("");
              setNewBookingAlert(null);
            }}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-brand-gold animate-ping" />
            {newBookingAlert}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <AdminHeader />

      {/* Simulator Notification Banner */}
      {simulationStatusMsg && (
        <div className="mb-6 bg-indigo-500/10 border border-indigo-500/20 text-indigo-900 text-xs font-semibold py-3 px-4 rounded-xl flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-700 shrink-0" />
            {simulationStatusMsg}
          </span>
          <button
            onClick={() => setSimulationStatusMsg(null)}
            className="text-indigo-800 hover:text-indigo-950 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <AdminAnalytics />

      {/* Tabs Selector */}
      <AdminTabs />

      {/* Tab Contents */}
      <div className="space-y-8">
        {activeTab === "reservations" && <ReservationsTab />}
        {activeTab === "tables" && <SeatingLayoutTab />}
        {activeTab === "waitlist" && <WaitlistTab />}
        {activeTab === "customers" && <CustomersTab />}
        {activeTab === "holidays" && <HolidaysTab />}
        {activeTab === "logs" && <AuditLogsTab />}
        {activeTab === "menu" && <MenuManagementTab />}
        {activeTab === "cms" && <LandingPageTab />}
      </div>

      {/* Confirmation Modals */}
      <AdminModals />
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AdminProvider>
      <AdminDashboardInner />
    </AdminProvider>
  );
}
