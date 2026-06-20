"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdmin } from "./AdminContext";

export default function AdminModals() {
  const {
    rejectingId,
    setRejectingId,
    rejectReason,
    setRejectReason,
    handleConfirmReject,

    changeRequestId,
    setChangeRequestId,
    suggestedDate,
    setSuggestedDate,
    suggestedTime,
    setSuggestedTime,
    suggestedNotes,
    setSuggestedNotes,
    handleConfirmChangeRequest,
    timeSlots,
    formatTimeSlotLabel,

    blockingTableId,
    setBlockingTableId,
    blockReason,
    setBlockReason,
    handleConfirmBlockTable,
    selectedDate,

    deletingId,
    setDeletingId,
    handleConfirmDelete,
  } = useAdmin();

  return (
    <>
      {/* Reject Reason Modal Dialog */}
      <AnimatePresence>
        {rejectingId && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-6 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#F2EDE4] border border-brand-gold/25 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-4"
            >
              <h3 className="font-serif text-lg font-bold text-brand-dark">
                Reject Reservation #{rejectingId}
              </h3>
              <p className="text-sm text-brand-text font-medium">
                Please specify the reason why you are rejecting this reservation. This will be shown to the customer instantly.
              </p>

              <div>
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Rejection Reason</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-white border border-brand-gold/15 rounded-2xl text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm resize-none"
                  required
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => {
                    setRejectingId(null);
                    setRejectReason("");
                  }}
                  className="bg-transparent hover:bg-brand-dark/5 border border-brand-dark/15 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmReject}
                  className="bg-red-700 hover:bg-red-800 text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow"
                >
                  Confirm Rejection
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Suggest Slot Changes Modal Dialog (Admin Request Changes) */}
      <AnimatePresence>
        {changeRequestId && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-6 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#F2EDE4] border border-brand-gold/25 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-4"
            >
              <h3 className="font-serif text-lg font-bold text-brand-dark">
                Suggest Booking Reschedule
              </h3>
              <p className="text-sm text-brand-text font-medium leading-relaxed">
                Suggest an alternative Date or Time slot to the customer. They can accept or decline this reschedule proposal in their status check page.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Suggested Date</label>
                  <input
                    type="date"
                    value={suggestedDate}
                    onChange={(e) => setSuggestedDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-brand-gold/15 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Suggested Time</label>
                  <select
                    value={suggestedTime}
                    onChange={(e) => setSuggestedTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-brand-gold/15 rounded-xl text-xs font-bold text-brand-dark focus:outline-none"
                  >
                    {timeSlots.map(s => (
                      <option key={s} value={s}>{formatTimeSlotLabel(s)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Reason Notes</label>
                <textarea
                  value={suggestedNotes}
                  onChange={(e) => setSuggestedNotes(e.target.value)}
                  rows={2.5}
                  className="w-full px-4 py-3 bg-white border border-brand-gold/15 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm resize-none"
                  required
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setChangeRequestId(null)}
                  className="bg-transparent hover:bg-brand-dark/5 border border-brand-dark/15 px-4.5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmChangeRequest}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow"
                >
                  Send Proposal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Block Table Modal Dialog */}
      <AnimatePresence>
        {blockingTableId && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-6 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#F2EDE4] border border-brand-gold/25 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-4"
            >
              <h3 className="font-serif text-lg font-bold text-brand-dark">
                Block Table {blockingTableId}
              </h3>
              <p className="text-xs text-brand-text font-medium leading-relaxed">
                Confirm blocking Table {blockingTableId} for date: <strong className="text-brand-dark">{selectedDate}</strong>.
              </p>

              <div>
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Block Reason</label>
                <input
                  type="text"
                  placeholder="E.g. Table Varnish / Maintenance / VIP Booking"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-brand-gold/15 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                  required
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setBlockingTableId(null)}
                  className="bg-transparent hover:bg-brand-dark/5 border border-brand-dark/15 px-4.5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmBlockTable}
                  className="bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer shadow"
                >
                  Confirm Table Block
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal Dialog */}
      <AnimatePresence>
        {deletingId && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-6 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#F2EDE4] border border-brand-gold/25 rounded-3xl p-6 md:p-8 max-w-sm w-full shadow-2xl space-y-4"
            >
              <h3 className="font-serif text-lg font-bold text-brand-dark">
                Delete Reservation Record?
              </h3>
              <p className="text-sm text-brand-text/90 font-medium leading-relaxed">
                🚨 WARNING: Deleting this booking (#{deletingId}) is permanent and cannot be undone. This deletes the record entirely from logs.
              </p>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setDeletingId(null)}
                  className="bg-transparent hover:bg-brand-dark/5 border border-brand-dark/15 px-4.5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="bg-red-700 hover:bg-red-800 text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow"
                >
                  Permanently Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
