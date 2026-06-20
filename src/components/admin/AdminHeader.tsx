"use client";

import React from "react";
import { ShieldAlert, Play, XCircle, HelpCircle, LogOut } from "lucide-react";
import { useAdmin } from "./AdminContext";

export default function AdminHeader() {
  const {
    showGuide,
    setShowGuide,
    setIsLoggedIn,
    runSimulateAtRisk,
    runSimulateAutoCancel,
    runSimulateNoShowRelease
  } = useAdmin();

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 pb-6 border-b border-brand-dark/10">
      <div>
        <span className="font-script text-2xl text-brand-gold italic block">Admin Dashboard</span>
        <h1 className="font-serif text-3xl md:text-4xl text-brand-dark font-medium leading-none">
          Enterprise Reservation System
        </h1>
      </div>

      {/* Simulator controls and actions grouped beautifully */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
        {/* Simulator Panel */}
        <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2 bg-[#FAF7F2]/80 border border-brand-gold/15 p-2 rounded-xl flex-grow lg:flex-grow-0">
          <div className="flex items-center justify-center gap-1.5 px-2 py-1 xs:py-0 text-brand-dark/60 text-[10px] uppercase font-bold tracking-wider shrink-0 select-none">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Simulator
          </div>
          <div className="flex flex-wrap gap-1.5 w-full xs:w-auto">
            <button
              onClick={runSimulateAtRisk}
              title="Scan bookings within 2h that are unconfirmed and flag them"
              className="inline-flex items-center justify-center gap-1 bg-amber-500/10 hover:bg-amber-500 border border-amber-500/20 hover:border-amber-500 text-amber-800 hover:text-white text-[10px] sm:text-xs font-semibold uppercase px-2.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer flex-1 xs:flex-initial"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              At Risk
            </button>
            <button
              onClick={runSimulateAutoCancel}
              title="Auto-cancel unconfirmed bookings 2h before, promote waitlist"
              className="inline-flex items-center justify-center gap-1 bg-red-600/10 hover:bg-red-600 border border-red-600/20 hover:border-red-600 text-red-800 hover:text-white text-[10px] sm:text-xs font-semibold uppercase px-2.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer flex-1 xs:flex-initial"
            >
              <Play className="w-3.5 h-3.5" />
              Auto-Release
            </button>
            <button
              onClick={runSimulateNoShowRelease}
              title="Release tables 15 minutes after slot time if not checked in"
              className="inline-flex items-center justify-center gap-1 bg-slate-600/10 hover:bg-slate-600 border border-slate-600/20 hover:border-slate-600 text-slate-800 hover:text-white text-[10px] sm:text-xs font-semibold uppercase px-2.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer flex-1 xs:flex-initial"
            >
              <XCircle className="w-3.5 h-3.5" />
              15m No-Show
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setShowGuide(!showGuide)}
            className={`inline-flex items-center justify-center gap-1.5 text-xs font-bold border px-4 py-2 rounded-full uppercase tracking-wider transition-all duration-300 cursor-pointer flex-1 sm:flex-initial ${
              showGuide 
                ? "bg-brand-gold text-brand-dark border-brand-gold shadow-sm" 
                : "bg-[#F2EDE4] text-brand-dark hover:bg-brand-gold/10 border-brand-gold/30"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{showGuide ? "Hide Guide" : "Show Guide"}</span>
          </button>

          <button
            onClick={() => setIsLoggedIn(false)}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-red-700 hover:text-brand-dark border border-red-700/20 hover:border-brand-dark/30 px-4 py-2 rounded-full uppercase tracking-wider transition-all duration-300 cursor-pointer bg-[#F2EDE4] flex-1 sm:flex-initial"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
