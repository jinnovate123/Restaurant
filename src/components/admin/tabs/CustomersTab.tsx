"use client";

import React from "react";
import { useAdmin } from "../AdminContext";

export default function CustomersTab() {
  const { customerProfiles, showGuide, setShowGuide } = useAdmin();

  return (
    <div className="space-y-6 text-left">
      {showGuide && (
        <div className="bg-brand-gold/10 border border-brand-gold/25 p-5 rounded-3xl text-xs font-semibold text-brand-dark shadow-sm relative">
          <button
            onClick={() => setShowGuide(false)}
            className="absolute top-4 right-4 text-xs text-brand-gold hover:text-brand-dark font-bold cursor-pointer transition-colors"
            title="Hide Manager Guide"
          >
            ✕ Hide Guide
          </button>
          <h4 className="font-serif text-sm font-bold text-brand-gold flex items-center gap-1.5 mb-1.5">
            📖 Manager Guide: Customer Directory & Attendance Risk Analytics
          </h4>
          <p className="mb-2">This panel helps you track guest attendance history to protect restaurant revenue:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-brand-dark/90">
            <li>
              <strong>Attendance Tracking:</strong> Displays each customer's total confirmed bookings, cancellations,
              and past "No-Shows".
            </li>
            <li>
              <strong>Risk Level Classification:</strong> Customers with high no-shows are flagged as{" "}
              <span className="text-red-800 font-bold">High Risk</span>. This alerts staff to call and double-verify their
              bookings, or require a deposit during peak holiday days.
            </li>
          </ul>
        </div>
      )}

      <div className="bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 md:p-8 shadow-sm">
        <div className="border-b border-brand-gold/20 pb-3 mb-6">
          <h3 className="font-serif text-xl font-medium text-brand-dark">Customer Directory & Risk Scores</h3>
          <p className="text-xs text-brand-text/80 font-semibold uppercase mt-1">
            Risk values are automatically recalculated on No Shows or Late Cancellations.
          </p>
        </div>

        {/* Mobile Cards View (Hidden on larger screens) */}
        <div className="block md:hidden space-y-4">
          {customerProfiles.map((cust) => (
            <div
              key={cust.phone}
              className="bg-white p-5 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <strong className="text-brand-dark font-serif text-base block">{cust.name}</strong>
                  <span className="text-xs text-brand-dark/75 block mt-0.5">☏ {cust.phone}</span>
                </div>
                <span
                  className={`px-3 py-1 rounded text-xs font-bold uppercase ${
                    cust.riskScore === "High"
                      ? "bg-red-500/10 text-red-800 border border-red-500/15"
                      : cust.riskScore === "Medium"
                      ? "bg-amber-500/10 text-amber-800 border border-amber-500/15"
                      : "bg-emerald-500/10 text-emerald-800 border border-emerald-500/15"
                  }`}
                >
                  {cust.riskScore} Risk
                </span>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs border-t border-brand-gold/10 pt-3">
                <div className="bg-brand-bg/40 p-2 rounded-xl border border-brand-gold/5">
                  <span className="text-[10px] text-brand-dark/50 uppercase block">Total Bookings</span>
                  <strong className="text-brand-dark text-sm">{cust.totalReservations}</strong>
                </div>
                <div className="bg-emerald-500/5 p-2 rounded-xl border border-emerald-500/10">
                  <span className="text-[10px] text-emerald-800/70 uppercase block">Completed</span>
                  <strong className="text-emerald-800 text-sm">{cust.completedVisits}</strong>
                </div>
                <div className="bg-amber-500/5 p-2 rounded-xl border border-amber-500/10">
                  <span className="text-[10px] text-amber-800/70 uppercase block">Cancellations</span>
                  <strong className="text-amber-800 text-sm">{cust.cancelledReservations}</strong>
                </div>
                <div className="bg-red-500/5 p-2 rounded-xl border border-red-500/10">
                  <span className="text-[10px] text-red-800/70 uppercase block">No Shows</span>
                  <strong className="text-red-800 text-sm">{cust.noShows}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View (Hidden on mobile) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse font-semibold">
            <thead>
              <tr className="text-xs font-bold text-brand-dark/75 uppercase border-b border-brand-gold/15">
                <th className="p-3">Customer Name</th>
                <th className="p-3">Mobile Contact</th>
                <th className="p-3 text-center">Total Bookings</th>
                <th className="p-3 text-center">Completed Visits</th>
                <th className="p-3 text-center">Cancellations</th>
                <th className="p-3 text-center">No Shows</th>
                <th className="p-3 text-right">Risk Score</th>
              </tr>
            </thead>
            <tbody>
              {customerProfiles.map((cust) => (
                <tr key={cust.phone} className="border-t border-brand-gold/15 hover:bg-white/30 transition-colors">
                  <td className="p-3">
                    <strong className="text-brand-dark font-serif text-sm">{cust.name}</strong>
                  </td>
                  <td className="p-3 text-brand-dark text-left">☏ {cust.phone}</td>
                  <td className="p-3 text-center font-bold text-brand-dark">{cust.totalReservations}</td>
                  <td className="p-3 text-center font-bold text-emerald-800">{cust.completedVisits}</td>
                  <td className="p-3 text-center font-bold text-amber-700">{cust.cancelledReservations}</td>
                  <td className="p-3 text-center font-bold text-red-700">{cust.noShows}</td>
                  <td className="p-3 text-right">
                    <span
                      className={`px-3 py-1 rounded text-xs font-bold uppercase ${
                        cust.riskScore === "High"
                          ? "bg-red-500/10 text-red-800 border border-red-500/15"
                          : cust.riskScore === "Medium"
                          ? "bg-amber-500/10 text-amber-800 border border-amber-500/15"
                          : "bg-emerald-500/10 text-emerald-800 border border-emerald-500/15"
                      }`}
                    >
                      {cust.riskScore} Risk
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
