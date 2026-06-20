"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { useAdmin } from "../AdminContext";

export default function WaitlistTab() {
  const {
    waitlist,
    showGuide,
    setShowGuide,
    formatTimeSlotLabel,
    handlePromoteWaitlist,
    handleDeleteWaitlistEntry,
  } = useAdmin();

  // Local tab switcher for Waitlist
  const [activeSubTab, setActiveSubTab] = useState<"active" | "archived">("active");

  const activeWaitlist = waitlist.filter((item) => item.status === "Waiting");
  const archivedWaitlist = waitlist.filter((item) => item.status !== "Waiting");

  const displayList = activeSubTab === "active" ? activeWaitlist : archivedWaitlist;

  const handleDeleteClick = async (id: string, name: string) => {
    const confirmDelete = window.confirm(
      `🚨 DELETE WAITLIST RECORD WARNING:\n\nAre you sure you want to permanently delete waitlist record for "${name}"?\n\nThis will remove them completely from the waitlist registry.`
    );
    if (confirmDelete) {
      await handleDeleteWaitlistEntry(id);
    }
  };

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
            📖 Manager Guide: Waitlist Queue
          </h4>
          <p className="mb-2">
            This queue lists guests who requested a table when the restaurant was fully occupied:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-brand-dark/90">
            <li>
              <strong>Smart Matching:</strong> The system automatically monitors table status. If a table matching the
              guest's party size becomes free, a green <span className="font-bold text-brand-dark">Promote & Lock Table</span>{" "}
              button will appear next to their name.
            </li>
            <li>
              <strong>Promotion Action:</strong> Clicking Promote will automatically assign them the free table, confirm
              their booking, and remove them from the active queue.
            </li>
            <li>
              <strong>Archive Logging:</strong> Once promoted or cancelled, entries are moved to the <em>Archived History</em> tab to keep the active queue clean. Use the trash icon to clear old logs entirely.
            </li>
          </ul>
        </div>
      )}

      <div className="bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-gold/20 pb-4">
          <div>
            <h3 className="font-serif text-xl font-medium text-brand-dark">
              Waitlist Customer Queue
            </h3>
            <p className="text-xs text-brand-text/80 font-semibold uppercase mt-0.5">
              Promote waiting guests to reservations or clear records completely.
            </p>
          </div>

          {/* Sub-tab pills */}
          <div className="flex bg-[#EAE3D5] p-1 rounded-full border border-brand-gold/15 shadow-inner self-start sm:self-center">
            <button
              onClick={() => setActiveSubTab("active")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeSubTab === "active"
                  ? "bg-brand-dark text-brand-bg shadow-md"
                  : "text-brand-dark/80 hover:text-brand-dark"
              }`}
            >
              📋 Active Queue ({activeWaitlist.length})
            </button>
            <button
              onClick={() => setActiveSubTab("archived")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeSubTab === "archived"
                  ? "bg-brand-dark text-brand-bg shadow-md"
                  : "text-brand-dark/80 hover:text-brand-dark"
              }`}
            >
              📜 Archived History ({archivedWaitlist.length})
            </button>
          </div>
        </div>

        {/* Mobile Cards View (Hidden on larger screens) */}
        <div className="block md:hidden space-y-4">
          {displayList.length === 0 ? (
            <div className="p-8 text-center text-xs text-brand-text/50 font-bold bg-white/30 rounded-2xl border border-brand-gold/10">
              No waitlist records found in this category.
            </div>
          ) : (
            displayList.map((item) => (
              <div
                key={item.id}
                className="bg-white p-5 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-brand-gold uppercase tracking-wider block">
                      Waitlist ID: #{item.id}
                    </span>
                    <strong className="text-brand-dark font-serif text-base block mt-0.5">{item.name}</strong>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold uppercase border ${
                      item.status === "Waiting"
                        ? "bg-amber-500/10 text-amber-800 border-amber-500/15"
                        : item.status === "Promoted"
                        ? "bg-emerald-500/10 text-emerald-800 border-emerald-500/15"
                        : "bg-gray-500/10 text-gray-800 border-gray-500/15"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="space-y-2 text-xs font-semibold text-brand-dark/95 border-t border-brand-gold/10 pt-3">
                  <div className="flex justify-between">
                    <span className="text-brand-dark/70 uppercase text-[10px]">Contact Info:</span>
                    <span className="text-right">
                      ☏ {item.phone} <br />
                      <span className="text-[11px] text-brand-dark/75 font-normal">{item.email}</span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-dark/70 uppercase text-[10px]">Desired Slot:</span>
                    <span className="text-right text-brand-gold font-bold">
                      {new Date(item.date).toLocaleDateString("en-US", { day: "numeric", month: "short" })}{" "}
                      at {formatTimeSlotLabel(item.time)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-dark/70 uppercase text-[10px]">Party Size:</span>
                    <span>🧑‍🤝‍🧑 {item.guests} Guests</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-dark/70 uppercase text-[10px]">Joined Queue:</span>
                    <span className="text-brand-dark/70 font-normal">
                      {new Date(item.createdAt).toLocaleString("en-US", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 border-t border-brand-gold/10 pt-3">
                  {item.status === "Waiting" && (
                    <button
                      onClick={() => handlePromoteWaitlist(item)}
                      className="bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border border-brand-dark hover:border-brand-gold flex-grow text-center"
                    >
                      Promote & Lock Table
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteClick(item.id, item.name)}
                    className="bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 p-2.5 rounded-full border border-red-500/15 cursor-pointer transition-colors"
                    title="Delete Waitlist Entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (Hidden on mobile) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse font-semibold">
            <thead>
              <tr className="text-xs font-bold text-brand-dark/75 uppercase border-b border-brand-gold/15">
                <th className="p-3">Waitlist ID</th>
                <th className="p-3">Customer Profile</th>
                <th className="p-3">Desired Slot</th>
                <th className="p-3 text-center">Guests</th>
                <th className="p-3">Joined Date</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-brand-text/50 font-bold bg-white/30 rounded-2xl border border-brand-gold/10">
                    No waitlist records found in this category.
                  </td>
                </tr>
              ) : (
                displayList.map((item) => (
                  <tr key={item.id} className="border-t border-brand-gold/15 hover:bg-white/30 transition-colors">
                    <td className="p-3">
                      <strong className="text-brand-gold font-serif text-xs">{item.id}</strong>
                    </td>
                    <td className="p-3 space-y-0.5 text-left">
                      <div className="text-brand-dark font-bold">{item.name}</div>
                      <div className="text-brand-dark/80 text-xs">
                        ☏ {item.phone} &nbsp;•&nbsp; ✉ {item.email}
                      </div>
                    </td>
                    <td className="p-3 text-xs text-left">
                      <div>
                        {new Date(item.date).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                      </div>
                      <div className="text-brand-gold text-xs">{formatTimeSlotLabel(item.time)}</div>
                    </td>
                    <td className="p-3 text-center font-bold text-brand-dark">{item.guests}</td>
                    <td className="p-3 text-brand-dark/70 text-xs text-left">
                      {new Date(item.createdAt).toLocaleString("en-US", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="p-3 text-left">
                      <span
                        className={`px-2.5 py-1 rounded text-xs font-bold uppercase border ${
                          item.status === "Waiting"
                            ? "bg-amber-500/10 text-amber-800 border-amber-500/15"
                            : item.status === "Promoted"
                            ? "bg-emerald-500/10 text-emerald-800 border-emerald-500/15"
                            : "bg-gray-500/10 text-gray-800 border-gray-500/15"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.status === "Waiting" && (
                          <button
                            onClick={() => handlePromoteWaitlist(item)}
                            className="bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border border-brand-dark hover:border-brand-gold"
                          >
                            Promote & Lock Table
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteClick(item.id, item.name)}
                          className="bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 p-2 rounded-full border border-red-500/15 cursor-pointer transition-colors"
                          title="Delete Waitlist Entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
