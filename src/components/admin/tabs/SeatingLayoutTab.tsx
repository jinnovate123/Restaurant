"use client";

import React from "react";
import { Lock, Unlock, Users, Clock, Calendar } from "lucide-react";
import { useAdmin } from "../AdminContext";

export default function SeatingLayoutTab() {
  const {
    tables,
    blockedTables,
    reservations,
    selectedDate,
    setSelectedDate,
    selectedTimeSlot,
    setSelectedTimeSlot,
    showGuide,
    setShowGuide,
    timeSlots,
    formatTimeSlotLabel,
    isTableOccupiedAtSlot,
    handleTableBlockClick,
  } = useAdmin();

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
            📖 Manager Guide: Live Table Layout & Hourly Calendar Grid
          </h4>
          <p className="mb-2">
            This screen provides a real-time visualization of your tables and their hourly occupancy:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-brand-dark/90">
            <li>
              <strong>Interactive Table Map:</strong> Click any table inside the floor map to block or unblock it. Blocked tables (in dark slate) cannot be reserved by online customers.
            </li>
            <li>
              <strong>Grid Matrix Calendar:</strong> Shows the hourly status of all tables side-by-side. Use horizontal scrolling to view the full day's slots. Hover over cells to see exactly who is booked.
            </li>
            <li>
              <strong>Color and Symbol Indicators:</strong> <span className="font-bold text-emerald-800">✓ Green</span> means available,{" "}
              <span className="font-bold text-amber-800">⏳ Amber</span> is pending confirmation, <span className="font-bold text-rose-800">📅 Red</span> is confirmed reserved,{" "}
              <span className="font-bold text-blue-800">👤 Blue</span> is checked in (arrived), and <span className="font-bold text-gray-800">🔒 Gray</span> is blocked.
            </li>
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Interactive Floor Plan Map */}
        <div className="lg:col-span-7 bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 shadow-sm">
          <div className="border-b border-brand-gold/20 pb-3 mb-6">
            <h3 className="font-serif text-lg font-bold text-brand-dark">Visual Restaurant Seating Layout</h3>
            <p className="text-xs text-brand-text/80 font-semibold uppercase">
              Selected slot: {new Date(selectedDate).toLocaleDateString("en-US", { day: "numeric", month: "short" })} at{" "}
              {formatTimeSlotLabel(selectedTimeSlot)}
            </p>
          </div>

          <div className="relative border border-brand-gold/25 rounded-2xl p-6 bg-white flex items-center justify-center min-h-[360px]">
            <div className="absolute top-3 left-4 text-xs text-brand-dark/75 font-bold uppercase tracking-wider">
              🍽️ Dining Room Entrance (Reception)
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 w-full max-w-lg">
              {tables.map((t) => {
                const isBlocked = blockedTables.some((b) => b.date === selectedDate && b.tableId === t.id);
                const activeRes = isTableOccupiedAtSlot(t.id, selectedTimeSlot, reservations);

                let status: "Available" | "Pending" | "Reserved" | "Occupied" | "Blocked" = "Available";
                let details = "Table empty";

                if (isBlocked) {
                  status = "Blocked";
                  details = "Blocked";
                } else if (activeRes) {
                  if (activeRes.status === "CheckedIn") status = "Occupied";
                  else if (activeRes.status === "Pending") status = "Pending";
                  else status = "Reserved";
                  details = `${activeRes.name} (${activeRes.guests}P)`;
                }

                const colorMap = {
                  Available: "bg-emerald-500 border-emerald-600 hover:bg-emerald-600 text-white",
                  Pending: "bg-amber-500 border-amber-600 hover:bg-amber-600 text-white",
                  Reserved: "bg-rose-500 border-rose-600 hover:bg-rose-600 text-white",
                  Occupied: "bg-blue-600 border-blue-700 hover:bg-blue-700 text-white",
                  Blocked: "bg-gray-700 border-gray-800 hover:bg-gray-800 text-white",
                };

                let StatusIcon = Unlock;
                if (status === "Blocked") StatusIcon = Lock;
                else if (status === "Occupied") StatusIcon = Users;
                else if (status === "Pending") StatusIcon = Clock;
                else if (status === "Reserved") StatusIcon = Calendar;

                return (
                  <div
                    key={t.id}
                    onClick={() => handleTableBlockClick(t.id)}
                    className={`aspect-square flex flex-col items-center justify-center rounded-3xl border-2 shadow-md cursor-pointer transition-all duration-300 transform hover:scale-105 ${colorMap[status]}`}
                    title={`${t.name}: ${
                      status === "Available"
                        ? "Free"
                        : status === "Blocked"
                        ? "Blocked for VIP/Cleaning"
                        : `${status} booking: ${details}`
                    } (${t.seats} seats)`}
                  >
                    <StatusIcon className="w-4 h-4 mb-1.5 opacity-65" />
                    <strong className="text-sm font-serif">{t.name}</strong>
                    <span className="text-xs font-bold uppercase opacity-95">{t.seats} Seats</span>

                    <div className="mt-2 text-xs px-2 py-0.5 rounded bg-black/15 text-center truncate max-w-[90%] font-bold uppercase">
                      {status === "Available" ? "FREE" : details}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Table Map Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-brand-dark/85 uppercase tracking-wide mt-6 bg-white/40 p-3 rounded-xl border border-brand-gold/15">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-emerald-500 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                ✓
              </span>{" "}
              Available
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-amber-500 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                ⏳
              </span>{" "}
              Pending
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-rose-500 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                📅
              </span>{" "}
              Reserved
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                👤
              </span>{" "}
              Occupied
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-gray-700 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                🔒
              </span>{" "}
              Blocked
            </div>
          </div>
        </div>

        {/* Grid Matrix Table Selector */}
        <div className="lg:col-span-5 bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-gold/20 pb-3 mb-4 flex items-center gap-2">
              Grid Calendar Matrix
            </h3>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <div>
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Grid Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-brand-gold/15 rounded-xl text-xs font-bold text-brand-dark focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Time Slot</label>
                <select
                  value={selectedTimeSlot}
                  onChange={(e) => setSelectedTimeSlot(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-brand-gold/15 rounded-xl text-xs font-bold text-brand-dark focus:outline-none"
                >
                  {timeSlots.map((s) => (
                    <option key={s} value={s}>
                      {formatTimeSlotLabel(s)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto -mx-6 px-6 scrollbar-thin">
              <table className="w-full text-xs border-collapse font-semibold min-w-[900px]">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-xs font-bold text-brand-dark/75 uppercase">Tables</th>
                    {timeSlots.map((s) => (
                      <th key={s} className="p-2 text-center text-xs font-bold text-brand-dark/75 uppercase">
                        {formatTimeSlotLabel(s).split(" ")[0]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tables.map((t) => (
                    <tr key={t.id} className="border-t border-brand-gold/15">
                      <td className="p-2 font-bold text-brand-dark text-left">
                        {t.name} <span className="text-xs text-brand-dark/70 font-normal">({t.seats}S)</span>
                      </td>
                      {timeSlots.map((s) => {
                        const activeRes = isTableOccupiedAtSlot(t.id, s, reservations);
                        const isBlocked = blockedTables.some((b) => b.date === selectedDate && b.tableId === t.id);

                        let cellColor = "bg-emerald-500";
                        let labelSym = "✓";
                        let statusLabel = "Available";

                        if (isBlocked) {
                          cellColor = "bg-gray-700";
                          labelSym = "🔒";
                          statusLabel = "Blocked (VIP / Cleaning)";
                        } else if (activeRes) {
                          if (activeRes.status === "CheckedIn") {
                            cellColor = "bg-blue-600";
                            labelSym = "👤";
                            statusLabel = `Occupied (Checked In: ${activeRes.name}, ${activeRes.guests} guests)`;
                          } else if (activeRes.status === "Pending") {
                            cellColor = "bg-amber-500";
                            labelSym = "⏳";
                            statusLabel = `Pending Approval (${activeRes.name}, ${activeRes.guests} guests)`;
                          } else {
                            cellColor = "bg-rose-500";
                            labelSym = "📅";
                            statusLabel = `Reserved (${activeRes.name}, ${activeRes.guests} guests)`;
                          }
                        }

                        return (
                          <td key={s} className="p-1" title={`${t.name} at ${formatTimeSlotLabel(s)}: ${statusLabel}`}>
                            <div
                              className={`h-8 w-full rounded-lg ${cellColor} flex items-center justify-center text-white text-xs font-bold shadow-sm cursor-help hover:brightness-110 transition-all`}
                            >
                              {labelSym}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="text-xs text-brand-dark/75 font-semibold bg-white/40 p-3.5 rounded-xl border border-brand-gold/15 mt-4">
            💡 Table Map Instructions:
            <br />- Click any table inside the floor map to quickly block or unblock it for VIP reservations / cleaning
            buffers on the selected date.
          </div>
        </div>
      </div>
    </div>
  );
}
