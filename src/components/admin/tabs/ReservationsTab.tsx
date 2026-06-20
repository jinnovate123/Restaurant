"use client";

import React from "react";
import { Search, Check, X, Trash2 } from "lucide-react";
import { useAdmin } from "../AdminContext";
import { Reservation } from "../../../lib/supabase";

export default function ReservationsTab() {
  const {
    reservations,
    searchQuery,
    setSearchQuery,
    includePastBookings,
    setIncludePastBookings,
    isPastBooking,
    viewMode,
    setViewMode,
    showGuide,
    setShowGuide,
    formatTimeSlotLabel,
    getStatusColorClass,
    handleAccept,
    handleCheckIn,
    setRejectingId,
    setRejectReason,
    setChangeRequestId,
    setSuggestedDate,
    setSuggestedTime,
    setSuggestedNotes,
    setDeletingId,
  } = useAdmin();

  // Helper click handlers
  const handleRejectClick = (id: string) => {
    setRejectingId(id);
    setRejectReason("Table not available at selected time.");
  };

  const handleChangeRequestClick = (res: Reservation) => {
    setChangeRequestId(res.id);
    setSuggestedDate(res.date);
    setSuggestedTime(res.time);
    setSuggestedNotes("Suggesting a minor date/time adjustment due to grid overlaps.");
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
  };

  // Filtered reservations list for search
  const filteredReservations = reservations.filter((r) => {
    const matchesSearch =
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.phone.includes(searchQuery) ||
      r.status.toLowerCase().includes(searchQuery.toLowerCase());

    if (!includePastBookings) {
      return matchesSearch && !isPastBooking(r.date, r.time);
    }

    return matchesSearch;
  });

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
            📖 Manager Guide: Reservations Log
          </h4>
          <p className="mb-2">
            This dashboard displays all current table bookings. Use the tools below to review, verify, and update reservation records:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-brand-dark/90">
            <li>
              <strong>Pending Requests:</strong> Bookings waiting for confirmation. Review details, then click{" "}
              <span className="text-emerald-800 font-bold">Approve</span> to confirm or{" "}
              <span className="text-red-800 font-bold">Reject</span> to deny (customer is automatically notified).
            </li>
            <li>
              <strong>Check-In Action:</strong> When guests arrive at the restaurant, click{" "}
              <span className="text-blue-800 font-bold">Check-In</span>. This sets their status to "Checked In" and updates the table map immediately.
            </li>
            <li>
              <strong>Change Request Suggestions:</strong> If a requested date/time is unavailable, click{" "}
              <span className="text-indigo-800 font-bold">Suggest Slot</span> to offer them a different slot (customer receives a link to approve or reject the change).
            </li>
            <li>
              <strong>Strict Security:</strong> Any manual action (cancellations, approvals, rejections) is tracked and logged in the <em>Audit System Trails</em> for auditing.
            </li>
          </ul>
        </div>
      )}

      <div className="bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-brand-gold/20 pb-4">
          <div>
            <h3 className="font-serif text-xl font-medium text-brand-dark flex items-center gap-2">
              Live Reservations Database
            </h3>
            <p className="text-xs text-brand-text/80 font-semibold uppercase tracking-wider mt-1">
              Click Check-In when guests arrive. Clean buffers are auto-calculated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* View Mode Toggle */}
            <div className="flex bg-[#EAE3D5] p-1 rounded-full border border-brand-gold/15 shadow-inner">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-brand-dark text-brand-bg shadow-md"
                    : "text-brand-dark/80 hover:text-brand-dark"
                }`}
              >
                🪪 Card View (Simple)
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  viewMode === "table"
                    ? "bg-brand-dark text-brand-bg shadow-md"
                    : "text-brand-dark/80 hover:text-brand-dark"
                }`}
              >
                📊 Table View (Full List)
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/60" />
              <input
                type="text"
                placeholder="Search name, phone, status..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
              />
            </div>

            {/* Include Past Bookings Toggle */}
            <label className="flex items-center gap-2 text-xs font-bold text-brand-dark cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includePastBookings}
                onChange={(e) => setIncludePastBookings(e.target.checked)}
                className="w-4 h-4 rounded border-brand-gold/30 accent-brand-gold"
              />
              Include Past Bookings
            </label>
          </div>
        </div>

        {viewMode === "cards" ? (
          /* CARD VIEW (SIMPLE & VISUAL FOR NON-TECH USERS) */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReservations.length === 0 ? (
              <div className="col-span-full py-12 text-center text-xs text-brand-text/50 font-bold bg-white/30 rounded-3xl border border-brand-gold/10">
                No reservations found matching the filters.
              </div>
            ) : (
              filteredReservations.map((res) => {
                const past = isPastBooking(res.date, res.time);
                return (
                  <div
                    key={res.id}
                    className={`bg-white p-5 rounded-3xl border border-brand-gold/15 shadow-sm hover:shadow-md transition-all relative flex flex-col justify-between ${
                      past ? "opacity-65 bg-gray-100/20" : ""
                    }`}
                  >
                    {/* Card Top */}
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
                            Booking ID: #{res.id}
                          </span>
                          <h4 className="font-serif text-base font-bold text-brand-dark mt-0.5">{res.name}</h4>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${getStatusColorClass(
                            res.status
                          )}`}
                        >
                          {res.status}
                        </span>
                      </div>

                      {/* Details List */}
                      <div className="space-y-2.5 text-xs font-semibold text-brand-dark/95 border-t border-brand-gold/15 pt-3 mb-4 text-left">
                        <div className="flex justify-between">
                          <span className="text-brand-dark/70 uppercase text-xs">Phone / Email:</span>
                          <span className="text-right">
                            ☏ {res.phone} <br />{" "}
                            <span className="text-xs text-brand-dark/75 font-normal">{res.email}</span>
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-brand-dark/70 uppercase text-xs">Date & Time:</span>
                          <span className="text-brand-gold font-bold text-right">
                            {new Date(res.date).toLocaleDateString("en-US", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}{" "}
                            <br /> {formatTimeSlotLabel(res.time)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-brand-dark/70 uppercase text-xs">Guests:</span>
                          <span className="text-brand-dark font-bold">🧑‍🤝‍🧑 {res.guests} Guests</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-brand-dark/70 uppercase text-xs">Assigned Table:</span>
                          <span className="font-serif text-brand-gold">
                            {res.tableId ? `Table ${res.tableId}` : "Unallocated"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-brand-dark/70 uppercase text-xs">Attendance:</span>
                          {res.isConfirmedByCustomer ? (
                            <span className="text-xs font-bold text-emerald-800 bg-emerald-500/10 border border-emerald-500/15 px-1.5 py-0.5 rounded uppercase">
                              Confirmed Attending
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-brand-dark/75 bg-black/5 border border-black/10 px-1.5 py-0.5 rounded uppercase">
                              Unconfirmed
                            </span>
                          )}
                        </div>
                        {res.specialRequest && (
                          <div className="bg-brand-gold/5 p-2.5 rounded-2xl border border-brand-gold/10 mt-2 text-xs text-brand-dark/95 italic text-left">
                            💬 Request: "{res.specialRequest}"
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-brand-gold/15 mt-auto">
                      {/* Main Operations */}
                      <div className="flex gap-1.5 flex-wrap">
                        {res.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleAccept(res.id, res.tableId)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase px-3 py-2 rounded-full cursor-pointer flex items-center gap-1 shadow-sm transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectClick(res.id)}
                              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase px-3 py-2 rounded-full cursor-pointer flex items-center gap-1 shadow-sm transition-colors"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        )}

                        {res.status === "Confirmed" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCheckIn(res.id)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase px-4 py-2 rounded-full cursor-pointer shadow-sm transition-colors"
                            >
                              ✓ Check-In
                            </button>
                            <button
                              type="button"
                              onClick={() => handleChangeRequestClick(res)}
                              className="bg-transparent hover:bg-brand-dark/10 text-brand-dark border border-brand-dark/25 text-xs font-bold uppercase px-3 py-2 rounded-full cursor-pointer transition-colors"
                            >
                              Suggest Slot
                            </button>
                          </>
                        )}
                      </div>

                      {/* Delete Action */}
                      <button
                        type="button"
                        onClick={() => handleDeleteClick(res.id)}
                        title="Delete Booking Record"
                        className="bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 p-2.5 rounded-full cursor-pointer transition-colors border border-red-500/15"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          /* DENSE TABLE VIEW (FULL DETAILED LOGS) */
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-semibold">
              <thead>
                <tr className="text-xs font-bold text-brand-dark/85 uppercase border-b border-brand-gold/20">
                  <th className="p-3">ID</th>
                  <th className="p-3">Customer Details</th>
                  <th className="p-3">Requested Slot</th>
                  <th className="p-3 text-center">Guests</th>
                  <th className="p-3">Table Alloc.</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReservations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-xs text-brand-text/50 font-bold">
                      No reservations found matching the filters.
                    </td>
                  </tr>
                ) : (
                  filteredReservations.map((res) => {
                    const past = isPastBooking(res.date, res.time);
                    return (
                      <tr
                        key={res.id}
                        className={`border-t border-brand-gold/15 hover:bg-white/30 transition-colors ${
                          past ? "opacity-60 bg-gray-100/10" : ""
                        }`}
                      >
                        <td className="p-3">
                          <span className="font-bold text-brand-gold font-serif block">{res.id}</span>
                          {res.isConfirmedByCustomer ? (
                            <span className="text-xs font-bold text-emerald-800 bg-emerald-500/10 border border-emerald-500/15 px-1.5 py-0.5 rounded uppercase mt-1 inline-block">
                              Attending
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-brand-dark/75 bg-black/5 border border-black/10 px-1.5 py-0.5 rounded uppercase mt-1 inline-block">
                              Unconfirmed
                            </span>
                          )}
                        </td>
                        <td className="p-3 space-y-0.5">
                          <div className="text-brand-dark font-bold">{res.name}</div>
                          <div className="text-brand-dark/85 text-xs">
                            ☏ {res.phone} &nbsp;•&nbsp; ✉ {res.email}
                          </div>
                          {res.specialRequest && (
                            <div className="text-brand-gold text-xs italic max-w-[280px] truncate" title={res.specialRequest}>
                              "{res.specialRequest}"
                            </div>
                          )}
                        </td>
                        <td className="p-3 text-xs">
                          <div>
                            {new Date(res.date).toLocaleDateString("en-US", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </div>
                          <div className="text-brand-gold text-xs">{formatTimeSlotLabel(res.time)}</div>
                        </td>
                        <td className="p-3 text-center font-bold text-brand-dark">{res.guests}</td>
                        <td className="p-3 font-serif text-xs">
                          {res.tableId ? `Table ${res.tableId}` : "Unallocated"}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-1 rounded text-xs font-bold uppercase border ${getStatusColorClass(
                              res.status
                            )}`}
                          >
                            {res.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Pending Accept/Reject actions */}
                            {res.status === "Pending" && (
                              <>
                                <button
                                  onClick={() => handleAccept(res.id, res.tableId)}
                                  title="Accept and lock table"
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-full cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleRejectClick(res.id)}
                                  title="Reject request"
                                  className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}

                            {/* Confirmed Check-In and Reschedule actions */}
                            {res.status === "Confirmed" && (
                              <>
                                <button
                                  onClick={() => handleCheckIn(res.id)}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase px-3 py-1.5 rounded-full cursor-pointer"
                                >
                                  Check In
                                </button>
                                <button
                                  onClick={() => handleChangeRequestClick(res)}
                                  className="bg-transparent hover:bg-brand-dark/10 text-brand-dark border border-brand-dark/20 text-xs font-bold uppercase px-3 py-1.5 rounded-full cursor-pointer"
                                >
                                  Suggest Slot
                                </button>
                              </>
                            )}

                            {/* Delete button (with confirmation modal trigger) */}
                            <button
                              onClick={() => handleDeleteClick(res.id)}
                              title="Delete Reservation Record"
                              className="bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 p-2 rounded-full cursor-pointer transition-colors border border-red-500/20"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
