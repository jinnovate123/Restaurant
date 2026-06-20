"use client";

import React from "react";
import { useAdmin } from "../AdminContext";

export default function AuditLogsTab() {
  const { auditLogs, showGuide, setShowGuide } = useAdmin();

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
            📖 Manager Guide: Security Audit Trail Logs
          </h4>
          <p className="mb-2">A strict, read-only log documenting all critical administrative actions:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-brand-dark/90">
            <li>
              Records the date, time, action category, actor (Admin/Customer/System), and specific description for every
              action.
            </li>
            <li>
              Ensures absolute transparency and accountability, making it easy to see who modified any reservation.
            </li>
          </ul>
        </div>
      )}

      <div className="bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 md:p-8 shadow-sm">
        <h3 className="font-serif text-xl font-medium text-brand-dark mb-4 border-b border-brand-gold/20 pb-3">
          Operations Audit Trail System
        </h3>

        <div className="overflow-y-auto max-h-[460px] scrollbar-none pr-1">
          <div className="space-y-3">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="bg-white p-4 rounded-xl border border-brand-gold/15 shadow-sm text-xs font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                        log.actor === "Admin"
                          ? "bg-indigo-500/10 text-indigo-800 border border-indigo-500/15"
                          : log.actor === "Customer"
                          ? "bg-amber-500/10 text-amber-800 border border-amber-500/15"
                          : "bg-gray-500/10 text-gray-800 border-gray-500/15"
                      }`}
                    >
                      {log.actor} Action
                    </span>
                    <strong className="text-brand-dark">{log.action}</strong>
                    {log.bookingId && <span className="text-xs text-brand-gold">({log.bookingId})</span>}
                  </div>
                  <p className="text-brand-text font-normal">{log.notes}</p>
                </div>

                <span className="text-xs text-brand-dark/75 shrink-0 self-end sm:self-center">
                  {new Date(log.timestamp).toLocaleString("en-US", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
