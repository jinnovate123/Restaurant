"use client";

import React from "react";
import { FileSpreadsheet, Map, Users, ShieldAlert as RiskIcon, CalendarDays, History, Utensils, Globe } from "lucide-react";
import { useAdmin } from "./AdminContext";

export default function AdminTabs() {
  const { activeTab, setActiveTab } = useAdmin();

  const tabs = [
    { id: "reservations", label: "Reservations Log", icon: FileSpreadsheet },
    { id: "tables", label: "Interactive Layout Map", icon: Map },
    { id: "waitlist", label: "Waitlist Queue", icon: Users },
    { id: "customers", label: "Customer Risk Profiles", icon: RiskIcon },
    { id: "holidays", label: "Closed Holidays / Blocks", icon: CalendarDays },
    { id: "logs", label: "Audit System Trails", icon: History },
    { id: "menu", label: "Menu Items Edit", icon: Utensils },
    { id: "cms", label: "Website Content CMS", icon: Globe },
  ];

  return (
    <div className="flex flex-nowrap md:flex-wrap gap-2 mb-8 border-b border-brand-gold/10 pb-4 overflow-x-auto scrollbar-none -mx-6 px-6 md:-mx-0 md:px-0">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-5.5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer shrink-0 ${
              activeTab === tab.id
                ? "bg-brand-dark text-brand-bg shadow"
                : "bg-[#F2EDE4] text-brand-dark/70 hover:bg-brand-gold/10"
            }`}
          >
            <Icon className="w-4 h-4" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
