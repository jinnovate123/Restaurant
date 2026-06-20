"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, Loader2, Calendar, Clock, Users, ShieldAlert, CheckCircle2, XCircle, ArrowLeft, Leaf, ChevronRight, AlertTriangle, ShieldCheck, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { db, Table, Reservation } from "../../lib/supabase";

function BookingStatusContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [bookingId, setBookingId] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [booking, setBooking] = useState<Reservation | null>(null);
  const [phoneSearchList, setPhoneSearchList] = useState<Reservation[]>([]);
  const [assignedTable, setAssignedTable] = useState<Table | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isRealtimeActive, setIsRealtimeActive] = useState(false);

  // Cancellation and Attendance states
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [cancelPolicyMsg, setCancelPolicyMsg] = useState("");

  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Populate Booking ID if present in query string
  useEffect(() => {
    const urlId = searchParams.get("id");
    if (urlId) {
      setBookingId(urlId);
      // Automatically trigger search if ID is in URL
      const timer = setTimeout(() => {
        handleSearchDirectly(urlId);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  // Clean up subscription on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  const handleSearchDirectly = async (idToSearch: string) => {
    setLoading(true);
    setErrorMsg("");
    setSearched(true);
    setBooking(null);
    setAssignedTable(null);
    setPhoneSearchList([]);

    try {
      const res = await db.getReservation(idToSearch.toUpperCase().trim());
      if (res) {
        loadBookingDetails(res);
      } else {
        setErrorMsg("Booking not found. Please double-check your Booking ID.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("An error occurred while fetching booking status.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!bookingId && !phone) {
      setErrorMsg("Please enter a Booking ID or Mobile Number to search.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSearched(true);
    setBooking(null);
    setAssignedTable(null);
    setPhoneSearchList([]);

    // Unsubscribe from any previous realtime channels
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
      setIsRealtimeActive(false);
    }

    try {
      if (bookingId) {
        // Query by Booking ID
        const res = await db.getReservation(bookingId.toUpperCase().trim(), phone ? phone.trim() : undefined);
        if (res) {
          loadBookingDetails(res);
        } else {
          setErrorMsg("Booking not found. Please double-check your Booking ID.");
        }
      } else if (phone) {
        // Query by phone only
        const list = await db.getReservationsByPhone(phone.trim());
        if (list.length === 1) {
          loadBookingDetails(list[0]);
        } else if (list.length > 1) {
          setPhoneSearchList(list);
        } else {
          setErrorMsg("No bookings found associated with this Mobile Number.");
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("An error occurred while fetching booking status. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadBookingDetails = async (res: Reservation) => {
    setBooking(res);
    setBookingId(res.id); // Populate input box with search result ID
    setPhoneSearchList([]); // Clear search list
    
    // If there's an assigned table, fetch its details
    if (res.tableId) {
      const tables = await db.getTables();
      const t = tables.find(item => item.id === res.tableId);
      if (t) setAssignedTable(t);
    }

    // Unsubscribe from any previous realtime channels
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    // Subscribe to real-time changes for this specific reservation!
    setIsRealtimeActive(true);
    unsubscribeRef.current = db.subscribeToBooking(res.id, async (updatedRecord) => {
      setBooking(updatedRecord);
      if (updatedRecord.tableId) {
        const tables = await db.getTables();
        const t = tables.find(item => item.id === updatedRecord.tableId);
        if (t) setAssignedTable(t);
      } else {
        setAssignedTable(null);
      }
    });
  };

  // Customer confirms attendance (verification before booking)
  const handleConfirmAttendance = async () => {
    if (!booking) return;
    setActionLoading(true);
    try {
      const updated = await db.updateReservation(booking.id, {
        isConfirmedByCustomer: true
      });
      if (updated) {
        setBooking(updated);
        db.addAuditLog(booking.id, "Attendance Confirmed", "Customer", `${booking.name} confirmed their attendance via status portal`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Customer accepts suggestion changes proposed by admin
  const handleAcceptSuggestion = async () => {
    if (!booking || !booking.changeRequestDate || !booking.changeRequestTime) return;
    setActionLoading(true);
    try {
      const updated = await db.updateReservation(booking.id, {
        date: booking.changeRequestDate,
        time: booking.changeRequestTime,
        tableId: booking.changeRequestTableId || booking.tableId,
        status: "Confirmed",
        changeRequestDate: undefined,
        changeRequestTime: undefined,
        changeRequestTableId: undefined,
        changeRequestNotes: undefined
      });
      if (updated) {
        setBooking(updated);
        db.addAuditLog(booking.id, "Suggestion Accepted", "Customer", `Customer accepted change request. Booking rescheduled to ${updated.date} at ${updated.time}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Customer rejects suggestion changes proposed by admin
  const handleRejectSuggestion = async () => {
    if (!booking) return;
    setActionLoading(true);
    try {
      const updated = await db.updateReservation(booking.id, {
        status: "Cancelled",
        changeRequestDate: undefined,
        changeRequestTime: undefined,
        changeRequestTableId: undefined,
        changeRequestNotes: undefined
      });
      if (updated) {
        setBooking(updated);
        db.addAuditLog(booking.id, "Suggestion Rejected", "Customer", `Customer rejected changes, reservation cancelled.`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Open cancellation confirm popup
  const handleCancelClick = () => {
    if (!booking) return;
    const now = new Date();
    const bookingDate = new Date(`${booking.date}T${booking.time}:00`);
    const diffHours = (bookingDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours > 24) {
      setCancelPolicyMsg("Your reservation is more than 24 hours away. Free cancellation applies and your customer risk rating will remain unaffected.");
    } else {
      setCancelPolicyMsg("⚠️ WARNING: This reservation is less than 24 hours away. Cancelling now will record a cancellation penalty against your phone number, which increases your Customer Risk Score. Repeated late cancellations require manual admin checks for future bookings.");
    }
    setConfirmCancelOpen(true);
  };

  // Perform cancellation
  const handleConfirmCancel = async () => {
    if (!booking) return;
    setActionLoading(true);
    setConfirmCancelOpen(false);
    try {
      const updated = await db.updateReservation(booking.id, {
        status: "Cancelled"
      });
      if (updated) {
        setBooking(updated);
        
        // Waitlist Promotion trigger!
        // When a booking is cancelled, check if there are waitlisted customers for this slot and notify
        const waitlist = await db.getWaitlist();
        const pendingForSlot = waitlist.filter(w => w.date === booking.date && w.time === booking.time && w.status === "Waiting");
        
        if (pendingForSlot.length > 0) {
          // Auto promote first waitlist customer to "Promoted" status
          const target = pendingForSlot[0];
          await db.updateWaitlistStatus(target.id, "Promoted");
          
          // Add system audit log
          await db.addAuditLog(
            target.id, 
            "Waitlist Promotion triggered", 
            "System", 
            `Auto-promoted ${target.name} from waitlist following cancellation of ${booking.id}`
          );
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Helper to format 24h to 12h format
  const formatTime = (time24: string) => {
    const [h, m] = time24.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${ampm}`;
  };

  return (
    <div className="min-h-screen bg-brand-bg relative overflow-hidden flex flex-col justify-between py-12 px-6">
      {/* Decorative leaf background */}
      <div className="absolute left-[-5%] top-1/4 w-[15vw] h-[15vw] opacity-[0.03] text-brand-dark pointer-events-none rotate-[-45deg]">
        <Leaf className="w-full h-full fill-current" strokeWidth={0.5} />
      </div>
      <div className="absolute right-[-5%] bottom-1/4 w-[15vw] h-[15vw] opacity-[0.03] text-brand-dark pointer-events-none rotate-[45deg]">
        <Leaf className="w-full h-full fill-current" strokeWidth={0.5} />
      </div>

      <div className="max-w-2xl mx-auto w-full relative z-10 flex-grow flex flex-col justify-center">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-brand-gold hover:text-brand-dark uppercase tracking-wider smooth-transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Bistro Home
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-8 space-y-2">
          <span className="font-script text-2xl md:text-3xl text-brand-gold italic block">
            Realtime Tracking
          </span>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl text-brand-dark font-medium leading-none">
            Reservation Status
          </h1>
          <p className="text-xs text-brand-text/60 font-semibold uppercase tracking-wider">
            Kesar Indian Bistro Approval System
          </p>
        </div>

        {/* Search Card */}
        <div className="bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-6 md:p-8 shadow-xl space-y-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block mb-2">
                  Booking ID
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-brand-gold">
                    #
                  </span>
                  <input
                    type="text"
                    placeholder="E.g. KESAR-2026-0001"
                    value={bookingId}
                    onChange={(e) => setBookingId(e.target.value)}
                    className="w-full pl-8 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-bold text-brand-dark placeholder-brand-dark/30 focus:outline-none focus:border-brand-gold/40 shadow-sm uppercase"
                    required={!phone}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block mb-2">
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-brand-gold">
                    ☏
                  </span>
                  <input
                    type="tel"
                    placeholder="E.g. 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-8 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark placeholder-brand-dark/30 focus:outline-none focus:border-brand-gold/40 shadow-sm"
                    required={!bookingId}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md border border-brand-dark hover:border-brand-gold cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Searching database...
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  Check Status
                </>
              )}
            </button>
          </form>

          {/* Results Area */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-500/10 border border-red-500/20 text-red-800 text-xs font-semibold p-4 rounded-xl text-center"
              >
                {errorMsg}
              </motion.div>
            )}

            {/* List of bookings found by phone */}
            {phoneSearchList.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-2xl border border-brand-gold/10 p-6 space-y-4 shadow-sm"
              >
                <div className="border-b border-brand-gold/10 pb-3 text-left">
                  <h4 className="font-serif text-sm font-bold text-brand-dark">
                    Select a reservation to view status:
                  </h4>
                  <p className="text-[10px] text-brand-text/50 font-semibold uppercase">
                    We found {phoneSearchList.length} bookings for phone {phone}
                  </p>
                </div>
                <div className="space-y-2">
                  {phoneSearchList.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => loadBookingDetails(res)}
                      className="w-full text-left bg-brand-bg/40 hover:bg-brand-gold/10 border border-brand-gold/5 hover:border-brand-gold/30 p-3.5 rounded-xl flex items-center justify-between transition-all duration-300 cursor-pointer text-xs"
                    >
                      <div>
                        <strong className="text-brand-gold font-serif block text-sm">{res.id}</strong>
                        <span className="text-brand-text/75 text-[11px] font-semibold">
                          {new Date(res.date).toLocaleDateString("en-US", { day: "numeric", month: "short" })} at {formatTime(res.time)} • {res.guests} Guests
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider ${
                          res.status === "Pending" ? "bg-amber-500/10 text-amber-800" :
                          res.status === "Confirmed" ? "bg-emerald-500/10 text-emerald-800" :
                          res.status === "ChangeRequested" ? "bg-indigo-500/10 text-indigo-800" :
                          res.status === "CheckedIn" ? "bg-blue-500/10 text-blue-800" :
                          res.status === "Cancelled" ? "bg-gray-500/10 text-gray-800" :
                          "bg-red-500/10 text-red-800"
                        }`}>
                          {res.status}
                        </span>
                        <ChevronRight className="w-4 h-4 text-brand-gold" />
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {booking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white rounded-2xl border border-brand-gold/10 p-6 space-y-6 shadow-sm text-left"
              >
                {/* Status Header */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-brand-gold/10">
                  <div className="text-left w-full sm:w-auto">
                    <span className="text-[9px] font-bold text-brand-dark/50 uppercase block">Tracking Booking</span>
                    <strong className="text-brand-dark font-serif text-lg">{booking.id}</strong>
                  </div>

                  <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-3">
                    {/* Real-time Indicator Dot */}
                    {isRealtimeActive && (
                      <span className="flex items-center gap-1.5 text-[9px] text-emerald-600 font-bold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
                        Live Status
                      </span>
                    )}

                    <span className={`px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider ${
                      booking.status === "Pending" ? "bg-amber-500/10 text-amber-800 border-amber-500/20" :
                      booking.status === "Confirmed" ? "bg-emerald-500/10 text-emerald-800 border-emerald-500/20" :
                      booking.status === "ChangeRequested" ? "bg-indigo-500/10 text-indigo-800 border-indigo-500/20" :
                      booking.status === "CheckedIn" ? "bg-blue-500/10 text-blue-800 border-blue-500/20" :
                      booking.status === "Cancelled" ? "bg-gray-500/10 text-gray-800 border-gray-500/20" :
                      "bg-red-500/10 text-red-800 border-red-500/20"
                    }`}>
                      {booking.status === "ChangeRequested" ? "⏳ Suggestion Suggested" : booking.status}
                    </span>
                  </div>
                </div>

                {/* Change Suggestion Block (Admin Requested Changes) */}
                {booking.status === "ChangeRequested" && (
                  <div className="bg-indigo-500/5 border border-indigo-500/15 p-5 rounded-2xl space-y-4">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-indigo-800 font-bold text-xs">
                          Restaurant Suggested Rescheduling
                        </h4>
                        <p className="text-brand-text/80 text-[11px] font-medium leading-relaxed mt-1">
                          Our management team noticed slot conflicts. We have suggested the following alternative configuration:
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-white/60 p-4 rounded-xl border border-indigo-500/10 text-xs font-semibold">
                      <div>
                        <span className="text-[9px] text-brand-dark/45 uppercase block">Suggested Date</span>
                        <strong className="text-brand-dark">
                          {booking.changeRequestDate && new Date(booking.changeRequestDate).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-brand-dark/45 uppercase block">Suggested Time</span>
                        <strong className="text-brand-dark">
                          {booking.changeRequestTime && formatTime(booking.changeRequestTime)}
                        </strong>
                      </div>
                      <div className="col-span-2 pt-2 border-t border-brand-gold/10">
                        <span className="text-[9px] text-brand-dark/45 uppercase block">Admin Reason / Notes</span>
                        <p className="text-brand-dark font-medium italic mt-0.5">
                          "{booking.changeRequestNotes || "No notes added"}"
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleRejectSuggestion}
                        disabled={actionLoading}
                        className="bg-transparent hover:bg-red-50 text-red-700 border border-red-700/20 px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Decline Suggestions
                      </button>

                      <button
                        type="button"
                        onClick={handleAcceptSuggestion}
                        disabled={actionLoading}
                        className="bg-brand-dark text-brand-bg hover:bg-brand-gold hover:text-brand-dark px-6 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-1.5 shadow"
                      >
                        {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        Accept Suggestions
                      </button>
                    </div>
                  </div>
                )}

                {/* Status Message Block */}
                <div>
                  {booking.status === "Pending" && (
                    <div className="bg-amber-500/5 border border-amber-500/10 p-4 rounded-xl space-y-2 text-left">
                      <h4 className="text-amber-800 font-bold text-xs flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                        Awaiting Restaurant Review
                      </h4>
                      <p className="text-brand-text/75 text-[11px] font-medium leading-relaxed">
                        We have received your reservation request. Our management team is checking staffing and table logs. We will confirm your request shortly. You don't need to refresh this page.
                      </p>
                    </div>
                  )}

                  {booking.status === "Confirmed" && (
                    <div className="space-y-4">
                      <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-xl space-y-2 text-left">
                        <h4 className="text-emerald-800 font-bold text-xs flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Reservation Confirmed!
                        </h4>
                        <p className="text-brand-text/75 text-[11px] font-medium leading-relaxed">
                          Your table is locked and reserved! We look forward to welcoming you for an exquisite dining experience.
                        </p>
                      </div>

                      {/* Attendance Confirmation Section (No Show Protection) */}
                      {!booking.isConfirmedByCustomer ? (
                        <div className="bg-amber-500/5 border border-amber-500/15 p-4 rounded-2xl space-y-3">
                          <span className="text-[10px] text-amber-800 font-bold uppercase block">
                            ⚠️ ACTION REQUIRED: Confirm Attendance
                          </span>
                          <p className="text-[11px] font-medium text-brand-dark/75 leading-relaxed">
                            Please confirm you are still attending. If attendance is not verified 2 hours before the booking time, the system may automatically release your table to waitlisted customers.
                          </p>

                          <button
                            type="button"
                            onClick={handleConfirmAttendance}
                            disabled={actionLoading}
                            className="bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-5 py-2 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1"
                          >
                            {actionLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                            Confirm I Am Coming
                          </button>
                        </div>
                      ) : (
                        <div className="bg-emerald-500/5 border border-emerald-500/15 p-3 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          Attendance Confirmed. See you soon!
                        </div>
                      )}
                    </div>
                  )}

                  {booking.status === "CheckedIn" && (
                    <div className="bg-blue-500/5 border border-blue-500/10 p-4 rounded-xl space-y-1">
                      <h4 className="text-blue-800 font-bold text-xs">Checked In</h4>
                      <p className="text-brand-text/75 text-[11px] font-medium leading-relaxed">
                        Welcome to Kesar Indian Bistro! You are checked in at your table. Enjoy your feast.
                      </p>
                    </div>
                  )}

                  {booking.status === "NoShow" && (
                    <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-xl space-y-1">
                      <h4 className="text-red-800 font-bold text-xs">No Show</h4>
                      <p className="text-brand-text/75 text-[11px] font-medium leading-relaxed">
                        You did not check in within 15 minutes of your booking. The table was released and a no-show was logged against this phone number.
                      </p>
                    </div>
                  )}

                  {booking.status === "Cancelled" && (
                    <div className="bg-gray-500/5 border border-gray-500/10 p-4 rounded-xl space-y-1">
                      <h4 className="text-gray-800 font-bold text-xs">Reservation Cancelled</h4>
                      <p className="text-brand-text/75 text-[11px] font-medium leading-relaxed">
                        This reservation has been cancelled. If this was an accident, please submit a new reservation request.
                      </p>
                    </div>
                  )}

                  {booking.status === "Rejected" && (
                    <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-xl space-y-3 text-left">
                      <h4 className="text-red-800 font-bold text-xs flex items-center gap-2">
                        <XCircle className="w-3.5 h-3.5 text-red-600" />
                        Reservation Rejected
                      </h4>
                      <p className="text-brand-text/75 text-[11px] font-medium leading-relaxed font-serif">
                        Reason: <strong className="text-brand-dark">"{booking.rejectionReason || "Table not available at selected time."}"</strong>
                      </p>
                    </div>
                  )}
                </div>

                {/* Details Section */}
                <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                  <div className="flex items-center gap-3 bg-brand-bg/40 p-3.5 rounded-xl border border-brand-gold/5">
                    <Calendar className="w-4 h-4 text-brand-gold" />
                    <div>
                      <span className="text-[9px] font-bold text-brand-dark/45 uppercase block">Date</span>
                      <span className="text-brand-dark">
                        {new Date(booking.date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-brand-bg/40 p-3.5 rounded-xl border border-brand-gold/5">
                    <Clock className="w-4 h-4 text-brand-gold" />
                    <div>
                      <span className="text-[9px] font-bold text-brand-dark/45 uppercase block">Time Slot</span>
                      <span className="text-brand-dark">{formatTime(booking.time)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-brand-bg/40 p-3.5 rounded-xl border border-brand-gold/5">
                    <Users className="w-4 h-4 text-brand-gold" />
                    <div>
                      <span className="text-[9px] font-bold text-brand-dark/45 uppercase block">Guests</span>
                      <span className="text-brand-dark">{booking.guests} Guests</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-brand-bg/40 p-3.5 rounded-xl border border-brand-gold/5">
                    <ShieldAlert className="w-4 h-4 text-brand-gold" />
                    <div>
                      <span className="text-[9px] font-bold text-brand-dark/45 uppercase block">Assigned Table</span>
                      <span className="text-brand-dark">
                        {booking.status === "Confirmed" || booking.status === "CheckedIn"
                          ? (assignedTable ? `${assignedTable.name} (LOCKED)` : "None")
                          : booking.status === "Rejected" || booking.status === "Cancelled" || booking.status === "NoShow"
                          ? "None"
                          : assignedTable 
                          ? `${assignedTable.name} (Awaiting confirmation)`
                          : "Auto assigning..."}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Customer Details & Cancellation Policy */}
                <div className="bg-brand-bg/25 border border-brand-gold/5 p-4 rounded-xl space-y-2 text-xs font-semibold">
                  <span className="text-[9px] font-bold text-brand-gold uppercase tracking-wider block mb-1">Customer Details</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-brand-text/80">
                    <div>Name: <span className="text-brand-dark">{booking.name}</span></div>
                    <div>Phone: <span className="text-brand-dark">{booking.phone}</span></div>
                    <div className="sm:col-span-2">Email: <span className="text-brand-dark">{booking.email}</span></div>
                    {booking.specialRequest && (
                      <div className="sm:col-span-2 pt-1.5 border-t border-brand-gold/5 mt-1.5">
                        Notes: <span className="text-brand-dark font-normal italic">"{booking.specialRequest}"</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cancellation trigger */}
                {booking.status !== "Cancelled" && booking.status !== "Rejected" && booking.status !== "NoShow" && (
                  <div className="pt-2 border-t border-brand-gold/10 flex justify-end">
                    <button
                      type="button"
                      onClick={handleCancelClick}
                      className="inline-flex items-center gap-1.5 text-xs text-red-700 hover:text-red-800 font-bold uppercase tracking-wider cursor-pointer bg-red-50 hover:bg-red-100/70 border border-red-200 px-4.5 py-2.5 rounded-full transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Cancel Reservation
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Confirmation Dialog for Cancellation */}
      <AnimatePresence>
        {confirmCancelOpen && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-6 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#F2EDE4] border border-brand-gold/20 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-4"
            >
              <h3 className="font-serif text-lg font-bold text-brand-dark">
                Cancel Reservation?
              </h3>
              <p className="text-xs text-brand-text/80 font-medium leading-relaxed">
                {cancelPolicyMsg}
              </p>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setConfirmCancelOpen(false)}
                  className="bg-transparent hover:bg-brand-dark/5 border border-brand-dark/15 px-4.5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Keep Reservation
                </button>
                <button
                  onClick={handleConfirmCancel}
                  className="bg-red-700 hover:bg-red-800 text-white px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer shadow"
                >
                  Confirm Cancellation
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="text-center pt-8 border-t border-brand-dark/5 text-[10px] font-bold text-brand-text/50 uppercase tracking-widest w-full max-w-2xl mx-auto">
        Kesar Indian Bistro • Saffron fine dining experience
      </div>
    </div>
  );
}

export default function BookingStatusPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-brand-bg flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-gold" />
      </div>
    }>
      <BookingStatusContent />
    </Suspense>
  );
}
