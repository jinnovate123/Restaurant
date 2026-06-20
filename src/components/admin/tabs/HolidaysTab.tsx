"use client";

import React from "react";
import { useAdmin } from "../AdminContext";

export default function HolidaysTab() {
  const {
    holidays,
    blockedTables,
    showGuide,
    setShowGuide,
    newHolidayDate,
    setNewHolidayDate,
    newHolidayDesc,
    setNewHolidayDesc,
    handleAddHoliday,
    handleDeleteHoliday,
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
            📖 Manager Guide: Holiday Closures & Restrictions
          </h4>
          <p className="mb-2">
            Use this tab to set full-day restaurant closures or restrict reservations on specific dates:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-brand-dark/90">
            <li>
              <strong>Define Closures:</strong> Enter a date and event name (e.g. "Annual Staff Party" or "Diwali
              Holiday"). Customers visiting the frontend site will not be allowed to select this date.
            </li>
            <li>
              <strong>Strict Deletion Validation:</strong> Deleting a holiday requires confirming a strict warning
              prompt to ensure dates are not accidentally opened.
            </li>
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Holiday list & add form */}
        <div className="lg:col-span-7 bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 shadow-sm space-y-6">
          <div>
            <h3 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-gold/20 pb-3 mb-4">
              Holiday / Closed Dates Management
            </h3>

            <form onSubmit={handleAddHoliday} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-left">
              <div className="col-span-1">
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Closed Date</label>
                <input
                  type="date"
                  value={newHolidayDate}
                  onChange={(e) => setNewHolidayDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-brand-gold/15 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  required
                />
              </div>

              <div className="col-span-1">
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Description / Event</label>
                <input
                  type="text"
                  placeholder="E.g. Diwali Closed"
                  value={newHolidayDesc}
                  onChange={(e) => setNewHolidayDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-brand-gold/15 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border border-brand-dark hover:border-brand-gold"
              >
                Add Holiday
              </button>
            </form>
          </div>

          <div className="overflow-y-auto max-h-[220px]">
            {/* Mobile View (Cards) */}
            <div className="block sm:hidden space-y-3">
              {holidays.length === 0 ? (
                <div className="p-4 text-center text-brand-text/50 font-bold">
                  No holidays defined.
                </div>
              ) : (
                holidays.map((h) => (
                  <div key={h.date} className="bg-white p-4 rounded-xl border border-brand-gold/15 shadow-sm flex items-center justify-between text-xs font-semibold">
                    <div>
                      <strong className="text-brand-dark block">
                        {new Date(h.date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                      </strong>
                      <span className="text-brand-text/80 font-normal mt-0.5 block">{h.description}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteHoliday(h.date)}
                      className="text-red-700 hover:text-red-900 font-bold uppercase text-xs cursor-pointer bg-red-50 px-3 py-1.5 rounded-full border border-red-100"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Desktop View (Table) */}
            <table className="hidden sm:table w-full text-xs text-left border-collapse font-semibold">
              <thead>
                <tr className="text-xs font-bold text-brand-dark/75 uppercase border-b border-brand-gold/15">
                  <th className="p-2.5">Date</th>
                  <th className="p-2.5">Holiday Detail</th>
                  <th className="p-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {holidays.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-4 text-center text-brand-text/50">
                      No holidays defined.
                    </td>
                  </tr>
                ) : (
                  holidays.map((h) => (
                    <tr key={h.date} className="border-t border-brand-gold/15">
                      <td className="p-2.5 font-bold text-brand-dark text-left">
                        {new Date(h.date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="p-2.5 text-brand-dark text-left">{h.description}</td>
                      <td className="p-2.5 text-right">
                        <button
                          onClick={() => handleDeleteHoliday(h.date)}
                          className="text-red-700 hover:text-red-900 font-bold uppercase text-xs cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Blocked tables history */}
        <div className="lg:col-span-5 bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 shadow-sm">
          <h3 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-gold/20 pb-3 mb-4">
            Blocked Tables Registry
          </h3>

          <div className="overflow-y-auto max-h-[300px]">
            {/* Mobile View (Cards) */}
            <div className="block sm:hidden space-y-3">
              {blockedTables.length === 0 ? (
                <div className="p-4 text-center text-brand-text/50 font-bold">
                  No tables are currently blocked.
                </div>
              ) : (
                blockedTables.map((b) => (
                  <div key={b.id} className="bg-white p-4 rounded-xl border border-brand-gold/15 shadow-sm text-xs font-semibold space-y-1">
                    <div className="flex justify-between items-center">
                      <strong className="font-serif text-brand-dark">Table {b.tableId}</strong>
                      <span className="text-brand-gold text-[11px]">
                        {new Date(b.date).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                      </span>
                    </div>
                    <p className="text-brand-dark/85 font-normal italic">"{b.reason}"</p>
                  </div>
                ))
              )}
            </div>

            {/* Desktop View (Table) */}
            <table className="hidden sm:table w-full text-xs text-left border-collapse font-semibold">
              <thead>
                <tr className="text-xs font-bold text-brand-dark/75 uppercase border-b border-brand-gold/15">
                  <th className="p-2.5">Table</th>
                  <th className="p-2.5">Blocked Date</th>
                  <th className="p-2.5">Reason</th>
                </tr>
              </thead>
              <tbody>
                {blockedTables.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-4 text-center text-brand-text/50">
                      No tables are currently blocked.
                    </td>
                  </tr>
                ) : (
                  blockedTables.map((b) => (
                    <tr key={b.id} className="border-t border-brand-gold/15">
                      <td className="p-2.5 font-serif text-brand-dark text-left">Table {b.tableId}</td>
                      <td className="p-2.5 text-brand-dark text-left">
                        {new Date(b.date).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                      </td>
                      <td className="p-2.5 text-brand-dark/85 italic text-left">"{b.reason}"</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
