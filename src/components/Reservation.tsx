"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, Users, Leaf, CheckCircle2, User, Phone, Mail, FileText, Loader2, ShieldCheck, ArrowRight, MessageSquare, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { db, Table, Reservation as ReservationType, Holiday, BlockedTable } from "../lib/supabase";

export default function Reservation() {
  const [date, setDate] = useState("2026-06-25");
  const [time, setTime] = useState("20:00");
  const [guests, setGuests] = useState("2");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");

  const [checking, setChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [assignedTable, setAssignedTable] = useState<Table | null>(null);
  const [holidayMsg, setHolidayMsg] = useState("");
  const [suggestions, setSuggestions] = useState<Array<{ date: string; time: string; label: string }>>([]);

  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<ReservationType | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");

  // OTP Verification state
  const [otpSent, setOtpSent] = useState(false);
  const [otpSentTime, setOtpSentTime] = useState<number | null>(null);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [incomingSms, setIncomingSms] = useState<string | null>(null);

  // Spam protection state
  const [recaptchaChecked, setRecaptchaChecked] = useState(false);
  const [recaptchaLoading, setRecaptchaLoading] = useState(false);

  // Waitlist state
  const [showWaitlistForm, setShowWaitlistForm] = useState(false);
  const [waitlistSuccess, setWaitlistSuccess] = useState(false);
  const [waitlistId, setWaitlistId] = useState("");

  // Customer Profile & Risk info
  const [customerRisk, setCustomerRisk] = useState<"Low" | "Medium" | "High" | null>(null);
  const [activeBookingsCount, setActiveBookingsCount] = useState(0);

  // Helper to convert time (HH:MM) to minutes from midnight
  const timeToMinutes = (timeStr: string) => {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  // Helper to format time (HH:MM) to 12h format
  const formatTime12 = (timeStr: string) => {
    const [h, m] = timeStr.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${ampm}`;
  };

  // Check table availability on date, time, or guest count changes
  const checkAvailability = async (selDate: string, selTime: string, selGuests: number) => {
    setChecking(true);
    setHolidayMsg("");
    setFormError("");
    try {
      // 1. Check Holiday Management
      const holidays = await db.getHolidays();
      const holiday = holidays.find(h => h.date === selDate);
      if (holiday) {
        setIsAvailable(false);
        setAssignedTable(null);
        setHolidayMsg(`Kesar Bistro is closed on this date: ${holiday.description}`);
        setSuggestions([]);
        setChecking(false);
        return;
      }

      const allTables = await db.getTables();
      const allReservations = await db.getReservations();
      const blockedTables = await db.getBlockedTables();

      // 2. Identify suitable table size (Strict Smart Table Allocation mapping)
      // Guests 1-2 -> 2 seat tables (ID 1, 2)
      // Guests 3-4 -> 4 seat tables (ID 3, 4)
      // Guests 5-6 -> 6 seat table (ID 5)
      // Guests 7-8 -> 8 seat table (ID 6)
      let targetSeats = 2;
      if (selGuests > 2 && selGuests <= 4) targetSeats = 4;
      else if (selGuests > 4 && selGuests <= 6) targetSeats = 6;
      else if (selGuests > 6) targetSeats = 8;

      const candidateTables = allTables.filter(t => t.seats === targetSeats);

      // 3. Filter out tables that are blocked by Admin for maintenance/VIP events
      const activeBlockedTableIds = blockedTables
        .filter(b => b.date === selDate)
        .map(b => b.tableId);
      
      const unblockedCandidates = candidateTables.filter(t => !activeBlockedTableIds.includes(t.id));

      // 4. Overlap Check with Buffer Time System
      // Reservation locks table for 90m dining + 30m clean = 120m (2 hours)
      const selectedStart = timeToMinutes(selTime);
      const selectedEnd = selectedStart + 120;

      const availableTables = unblockedCandidates.filter(t => {
        // Find if this table has any overlapping active reservation (Pending, Confirmed, CheckedIn)
        const hasOverlap = allReservations.some(r => {
          if (r.date !== selDate || r.tableId !== t.id) return false;
          if (r.status === "Rejected" || r.status === "Cancelled" || r.status === "NoShow") return false;
          
          const resStart = timeToMinutes(r.time);
          const resEnd = resStart + 120;
          
          // Overlap formula: max(start1, start2) < min(end1, end2)
          return Math.max(selectedStart, resStart) < Math.min(selectedEnd, resEnd);
        });

        return !hasOverlap;
      });

      if (availableTables.length > 0) {
        setIsAvailable(true);
        // Automatically allocate the first available table of target size (Smart Allocation)
        setAssignedTable(availableTables[0]);
        setSuggestions([]);
      } else {
        setIsAvailable(false);
        setAssignedTable(null);
        
        // Generate alternative suggestions (Double Booking alternative suggestions)
        const alternatives: Array<{ date: string; time: string; label: string }> = [];
        
        // Try other time slots on same day (Operating hours strictly between 11:00 AM and 11:00 PM)
        const slotsToTry = [
          "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
          "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30",
          "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"
        ];
        for (const slot of slotsToTry) {
          if (slot === selTime) continue;
          
          const slotStart = timeToMinutes(slot);
          const slotEnd = slotStart + 120;

          // Check if candidate tables are available for this slot
          const slotAvailTables = unblockedCandidates.filter(t => {
            const hasOverlap = allReservations.some(r => {
              if (r.date !== selDate || r.tableId !== t.id) return false;
              if (r.status === "Rejected" || r.status === "Cancelled" || r.status === "NoShow") return false;
              
              const resStart = timeToMinutes(r.time);
              const resEnd = resStart + 120;
              return Math.max(slotStart, resStart) < Math.min(slotEnd, resEnd);
            });
            return !hasOverlap;
          });

          if (slotAvailTables.length > 0) {
            alternatives.push({
              date: selDate,
              time: slot,
              label: formatTime12(slot)
            });
          }
        }
        
        // Try tomorrow at the same time slot
        const tomDateObj = new Date(selDate);
        tomDateObj.setDate(tomDateObj.getDate() + 1);
        const tomDateStr = tomDateObj.toISOString().split("T")[0];

        // Check if tomorrow is a holiday first
        const isTomHoliday = holidays.some(h => h.date === tomDateStr);
        if (!isTomHoliday) {
          const tomBlockedIds = blockedTables.filter(b => b.date === tomDateStr).map(b => b.tableId);
          const tomCandidates = candidateTables.filter(t => !tomBlockedIds.includes(t.id));
          
          const tomAvailTables = tomCandidates.filter(t => {
            const hasOverlap = allReservations.some(r => {
              if (r.date !== tomDateStr || r.tableId !== t.id) return false;
              if (r.status === "Rejected" || r.status === "Cancelled" || r.status === "NoShow") return false;
              
              const resStart = timeToMinutes(r.time);
              const resEnd = resStart + 120;
              return Math.max(selectedStart, resStart) < Math.min(selectedEnd, resEnd);
            });
            return !hasOverlap;
          });

          if (tomAvailTables.length > 0) {
            const formattedTom = tomDateObj.toLocaleDateString("en-US", { day: "numeric", month: "short" });
            alternatives.push({
              date: tomDateStr,
              time: selTime,
              label: `${formattedTom} at ${formatTime12(selTime)}`
            });
          }
        }
        
        setSuggestions(alternatives.slice(0, 3));
      }
    } catch (e) {
      console.error("Availability check failed: ", e);
    } finally {
      setChecking(false);
    }
  };

  // Re-run availability check when parameters change
  useEffect(() => {
    if (date && time && guests) {
      checkAvailability(date, time, parseInt(guests));
    }
  }, [date, time, guests]);

  // Lookup customer details on phone number entry
  const checkCustomerHistory = async (phoneNum: string) => {
    const cleaned = phoneNum.replace(/\D/g, "");
    if (cleaned.length === 10) {
      // Risk Score check
      const profile = await db.getCustomerProfile(cleaned);
      if (profile) {
        setCustomerRisk(profile.riskScore);
      } else {
        setCustomerRisk("Low");
      }

      // Rate limit check: fetch active bookings (max 3 allowed)
      const reservations = await db.getReservationsByPhone(cleaned);
      const active = reservations.filter(r => 
        r.status === "Pending" || r.status === "Confirmed" || r.status === "ChangeRequested"
      );
      setActiveBookingsCount(active.length);
    } else {
      setCustomerRisk(null);
      setActiveBookingsCount(0);
    }
  };

  useEffect(() => {
    checkCustomerHistory(phone);
  }, [phone]);

  // Simulated OTP sender
  const handleSendOtp = () => {
    const cleanPhone = phone.trim();
    if (!phone || cleanPhone.replace(/\D/g, "").length !== 10) {
      setFormError("❌ Please enter a valid 10-digit mobile number before sending OTP.");
      return;
    }

    // Rate limit: max 20 OTP requests in 1 minute
    const now = Date.now();
    const otpTimesStr = sessionStorage.getItem("otp_limit_times");
    const otpTimes: number[] = otpTimesStr ? JSON.parse(otpTimesStr) : [];
    const recentOtps = otpTimes.filter(t => now - t < 60000);
    if (recentOtps.length >= 20) {
      setFormError("❌ Rate limit exceeded: Maximum 20 OTP requests per minute allowed.");
      return;
    }
    recentOtps.push(now);
    sessionStorage.setItem("otp_limit_times", JSON.stringify(recentOtps));

    setFormError("");
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(otp);
    setOtpSent(true);
    setOtpSentTime(now);
    setOtpError("");
    setIncomingSms(`Incoming SMS to ${phone}: Your Kesar Indian Bistro OTP verification code is: ${otp}. Do not share this code.`);
    
    // Clear the simulated SMS bubble automatically after 12 seconds
    setTimeout(() => {
      setIncomingSms(null);
    }, 12000);
  };

  // Simulated OTP verification
  const handleVerifyOtp = () => {
    if (otpSentTime && (Date.now() - otpSentTime) > 120000) {
      setOtpError("❌ OTP verification code has expired. Please send a new code.");
      return;
    }
    if (enteredOtp === generatedOtp && generatedOtp !== "") {
      setOtpVerified(true);
      setOtpError("");
      setIncomingSms(null);
    } else {
      setOtpError("❌ Invalid verification code. Please check the SMS notification at the top.");
    }
  };

  // Simulated Google reCAPTCHA
  const handleRecaptcha = () => {
    setRecaptchaLoading(true);
    setTimeout(() => {
      setRecaptchaLoading(false);
      setRecaptchaChecked(true);
    }, 1200);
  };

  const handleApplySuggestion = (s: { date: string; time: string }) => {
    setDate(s.date);
    setTime(s.time);
  };

  // Join Waitlist Submission
  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name || !phone || !email) {
      setFormError("❌ Please fill in your name, mobile, and email to join the waitlist.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      setFormError("❌ Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      const waitlistEntry = await db.joinWaitlist({
        name,
        phone: cleanPhone,
        email: email.trim(),
        guests: parseInt(guests),
        date,
        time
      });

      setWaitlistId(waitlistEntry.id);
      setWaitlistSuccess(true);
      // Trigger a BroadcastChannel refresh for waitlist so admin updates instantly
      const channel = new BroadcastChannel("kesar_db_realtime");
      channel.postMessage({ table: "waitlist", event: "INSERT", record: waitlistEntry });
    } catch (err) {
      console.error(err);
      setFormError("❌ Failed to join waitlist. Please try again.");
    }
  };

  // Main Reservation Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!isAvailable) {
      setFormError("❌ This slot is fully booked. Please choose another time or join waitlist.");
      return;
    }

    if (!otpVerified) {
      setFormError("❌ OTP verification is required to complete reservation.");
      return;
    }

    if (!recaptchaChecked) {
      setFormError("❌ Please complete the bot protection check.");
      return;
    }

    // Rate Limiting Check (Max 3 active reservations per phone number)
    if (activeBookingsCount >= 3) {
      setFormError("❌ You already have multiple active reservations. (Maximum 3 active bookings allowed)");
      return;
    }

    // 1. SECURITY & SANITIZATION CHECKS (XSS, SQL Injection, HTML Injection)
    const isSecured = (val: string) => {
      const lower = val.toLowerCase();
      return !(
        lower.includes("<script") ||
        lower.includes("javascript:") ||
        lower.includes("onerror=") ||
        lower.includes("onload=") ||
        lower.includes("<img") ||
        lower.includes("drop table") ||
        lower.includes("delete from") ||
        lower.includes("1=1") ||
        lower.includes("select ") ||
        lower.includes("union ") ||
        lower.includes("<iframe") ||
        lower.includes("--")
      );
    };

    if (!isSecured(name) || !isSecured(email) || !isSecured(specialRequest) || !isSecured(phone)) {
      setFormError("❌ Security Alert: Unsafe input characters or script patterns detected.");
      return;
    }

    // 2. NAME FIELD VALIDATION
    const nameTrimmed = name.trim();
    if (nameTrimmed.length < 2) {
      setFormError("❌ Invalid Name: Name must be at least 2 characters.");
      return;
    }
    if (!/^[a-zA-Z\s]+$/.test(nameTrimmed)) {
      setFormError("❌ Invalid Name: Name must contain only letters and spaces.");
      return;
    }

    // 3. PHONE NUMBER VALIDATION
    const cleanPhone = phone.trim();
    if (!/^\d{10}$/.test(cleanPhone)) {
      setFormError("❌ Invalid Phone: Phone number must be exactly 10 digits.");
      return;
    }
    if (/^(\d)\1{9}$/.test(cleanPhone)) {
      setFormError("❌ Invalid Phone: Fake phone number (all same digits) detected.");
      return;
    }

    // 4. EMAIL VALIDATION
    const emailTrimmed = email.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(emailTrimmed)) {
      setFormError("❌ Invalid Email: Please enter a valid email address.");
      return;
    }

    // 5. DATE VALIDATION
    const now = new Date();
    const selectedDateTime = new Date(`${date}T${time}:00`);
    if (selectedDateTime.getTime() < now.getTime()) {
      setFormError("❌ Invalid Date: Cannot book past dates or past times.");
      return;
    }

    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 90);
    const selectedDateObj = new Date(date);
    if (selectedDateObj > maxDate) {
      setFormError("❌ Invalid Date: Reservations can only be made up to 90 days in advance.");
      return;
    }

    // 6. TIME OPERATING HOURS VALIDATION
    const hour = parseInt(time.split(":")[0]);
    if (hour < 11 || hour >= 23) {
      setFormError("❌ Invalid Time: Operating hours are strictly between 11:00 AM and 11:00 PM.");
      return;
    }

    // 7. GUEST LIMIT VALIDATION
    const numGuests = parseInt(guests);
    if (isNaN(numGuests) || numGuests < 1 || numGuests > 8) {
      setFormError("❌ Invalid Guests: Guest count must be between 1 and 8.");
      return;
    }

    // 8. SPECIAL REQUEST VALIDATION
    if (specialRequest.length > 300) {
      setFormError("❌ Invalid Request: Special requests notes cannot exceed 300 characters.");
      return;
    }

    // 9. BOOKING RATE LIMIT LIMITATION (Max 10 bookings per minute per session)
    const nowTime = Date.now();
    const bookingTimesStr = sessionStorage.getItem("booking_limit_times");
    const bookingTimes: number[] = bookingTimesStr ? JSON.parse(bookingTimesStr) : [];
    const recentBookings = bookingTimes.filter(t => nowTime - t < 60000);
    if (recentBookings.length >= 10) {
      setFormError("❌ Rate Limit: You can create a maximum of 10 bookings per minute.");
      return;
    }
    recentBookings.push(nowTime);
    sessionStorage.setItem("booking_limit_times", JSON.stringify(recentBookings));

    setSubmitting(true);
    try {
      const dbPhone = cleanPhone.replace(/\D/g, "");
      
      const newBooking = await db.createReservation({
        name: nameTrimmed,
        phone: dbPhone,
        email: emailTrimmed,
        date,
        time,
        guests: numGuests,
        specialRequest,
        tableId: assignedTable ? assignedTable.id : null,
        status: "Pending",
        otpVerified: true,
        bufferMinutes: 30
      });

      setBookingResult(newBooking);
      setSubmitted(true);
    } catch (err) {
      console.error("Failed to submit reservation: ", err);
      setFormError("❌ Failed to process reservation request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative py-16 md:py-24 bg-brand-bg overflow-hidden">
      
      {/* Floating Simulated SMS OTP notification */}
      <AnimatePresence>
        {incomingSms && (
          <motion.div
            initial={{ opacity: 0, y: -80, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -80, x: "-50%" }}
            className="fixed top-8 left-1/2 z-50 bg-[#1E1E1E] text-white p-4.5 rounded-2xl shadow-2xl border border-brand-gold max-w-sm w-full flex items-start gap-3.5"
          >
            <MessageSquare className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
            <div className="text-left">
              <span className="text-[9px] text-brand-gold font-bold uppercase tracking-wider block mb-1">
                💬 Simulating SMS Alert (OTP)
              </span>
              <p className="text-xs text-gray-200 leading-normal font-medium">
                {incomingSms}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div id="reserve" className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="bg-[#F2EDE4] rounded-[32px] overflow-hidden border border-brand-gold/15 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-0 relative"
        >
          {/* Subtle Decorative Leaf */}
          <div className="absolute right-6 top-6 w-32 h-32 opacity-[0.05] text-brand-dark pointer-events-none z-0">
            <Leaf className="w-full h-full fill-current" strokeWidth={0.5} />
          </div>

          {/* Left Column: Image (5 cols) */}
          <div className="lg:col-span-5 relative min-h-[300px] lg:min-h-[500px] w-full">
            <Image
              src="/images/dining-table.png"
              alt="Royal Indian Dining Table Setup"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
            <div className="absolute inset-0 bg-brand-dark/15 pointer-events-none" />
          </div>

          {/* Right Column: Reservation Workflow Form (7 cols) */}
          <div className="lg:col-span-7 p-8 md:p-12 lg:p-14 flex flex-col justify-center text-left relative z-10">
            <AnimatePresence mode="wait">
              {!submitted && !waitlistSuccess ? (
                <motion.div
                  key="form-container"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-gold/10 pb-4">
                    <div className="space-y-1">
                      <span className="font-script text-2xl text-brand-gold italic block">
                        Secure Your Feast
                      </span>
                      <h3 className="font-serif text-3xl leading-tight font-medium text-brand-dark">
                        {showWaitlistForm ? "Join the Waitlist" : "Reserve Your Table"}
                      </h3>
                    </div>
                    <Link
                      href="/booking-status"
                      className="inline-flex items-center justify-center bg-transparent border border-brand-gold/30 hover:border-brand-gold text-brand-gold hover:text-brand-dark hover:bg-brand-gold px-4.5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 shadow-sm text-center cursor-pointer"
                    >
                      Check Status 🔍
                    </Link>
                  </div>

                  {!showWaitlistForm ? (
                    /* RESERVATION FORM */
                    <form onSubmit={handleSubmit} className="space-y-6">
                      
                      {/* Date, Time, Guests Selector */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="relative">
                          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold z-10" />
                          <input
                            type="date"
                            value={date}
                            min={new Date().toISOString().split("T")[0]}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-bold text-brand-dark focus:outline-none focus:border-brand-gold/50 cursor-pointer shadow-sm relative"
                            required
                          />
                        </div>

                        <div className="relative">
                          <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold z-10 pointer-events-none" />
                          <select
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            className="w-full pl-11 pr-8 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-bold text-brand-dark focus:outline-none focus:border-brand-gold/50 cursor-pointer shadow-sm appearance-none"
                            required
                          >
                            <option value="11:00">11:00 AM</option>
                            <option value="11:30">11:30 AM</option>
                            <option value="12:00">12:00 PM</option>
                            <option value="12:30">12:30 PM</option>
                            <option value="13:00">01:00 PM</option>
                            <option value="13:30">01:30 PM</option>
                            <option value="14:00">02:00 PM</option>
                            <option value="14:30">02:30 PM</option>
                            <option value="15:00">03:00 PM</option>
                            <option value="15:30">03:30 PM</option>
                            <option value="16:00">04:00 PM</option>
                            <option value="16:30">04:30 PM</option>
                            <option value="17:00">05:00 PM</option>
                            <option value="17:30">05:30 PM</option>
                            <option value="18:00">06:00 PM</option>
                            <option value="18:30">06:30 PM</option>
                            <option value="19:00">07:00 PM</option>
                            <option value="19:30">07:30 PM</option>
                            <option value="20:00">08:00 PM</option>
                            <option value="20:30">08:30 PM</option>
                            <option value="21:00">09:00 PM</option>
                            <option value="21:30">09:30 PM</option>
                            <option value="22:00">10:00 PM</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-brand-gold">
                            <span className="text-[8px]">▼</span>
                          </div>
                        </div>

                        <div className="relative">
                          <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold z-10" />
                          <select
                            value={guests}
                            onChange={(e) => setGuests(e.target.value)}
                            className="w-full pl-11 pr-8 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-bold text-brand-dark focus:outline-none focus:border-brand-gold/50 cursor-pointer shadow-sm appearance-none"
                          >
                            <option value="1">1 Guest</option>
                            <option value="2">2 Guests</option>
                            <option value="3">3 Guests</option>
                            <option value="4">4 Guests</option>
                            <option value="5">5 Guests</option>
                            <option value="6">6 Guests</option>
                            <option value="7">7 Guests</option>
                            <option value="8">8 Guests</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-brand-gold">
                            <span className="text-[8px]">▼</span>
                          </div>
                        </div>
                      </div>

                      {/* Holiday, Table Blocking & Availability Feedback */}
                      <div className="min-h-[44px]">
                        {checking ? (
                          <div className="flex items-center gap-2 text-xs font-medium text-brand-dark/70 bg-white/50 px-4 py-2.5 rounded-full border border-brand-gold/10 w-fit">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-gold" />
                            Checking table availability & holiday calendars...
                          </div>
                        ) : holidayMsg ? (
                          <div className="text-xs font-semibold text-red-800 bg-red-500/10 px-4 py-2.5 rounded-2xl border border-red-500/20">
                            🚨 {holidayMsg}
                          </div>
                        ) : isAvailable ? (
                          <div className="text-xs font-semibold text-emerald-800 bg-emerald-500/10 px-4 py-2.5 rounded-full border border-emerald-500/20 flex flex-wrap items-center gap-2 w-fit">
                            <span>✅ Slot Available</span>
                            <span className="text-[9px] text-emerald-700 bg-emerald-500/15 px-2 py-0.5 rounded font-bold uppercase">
                              Allocating Table {assignedTable?.id} ({assignedTable?.seats} seats)
                            </span>
                            <span className="text-[9px] text-brand-dark/50 font-normal">
                              (incl. 30 min cleaning buffer)
                            </span>
                          </div>
                        ) : (
                          <div className="w-full space-y-3">
                            <div className="text-xs font-semibold text-red-800 bg-red-500/10 px-4 py-3 rounded-2xl border border-red-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <span>❌ This slot is fully booked / blocked. (Buffer overlap or VIP block)</span>
                              <button
                                type="button"
                                onClick={() => setShowWaitlistForm(true)}
                                className="text-[9px] bg-red-800 hover:bg-red-900 text-white font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full self-start sm:self-center transition-colors cursor-pointer"
                              >
                                Join Waitlist 📋
                              </button>
                            </div>
                            
                            {suggestions.length > 0 && (
                              <div className="space-y-1.5 pl-2">
                                <span className="text-[9px] font-bold text-brand-dark/45 uppercase tracking-wider block">
                                  Alternative Available Times:
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {suggestions.map((s, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => handleApplySuggestion(s)}
                                      className="bg-white hover:bg-brand-gold hover:text-brand-dark text-brand-gold border border-brand-gold/25 hover:border-brand-gold px-3.5 py-1.5 rounded-full text-[9px] font-bold tracking-wide uppercase transition-all duration-300 cursor-pointer shadow-sm"
                                    >
                                      {s.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Contact Fields & Risk/OTP validation (Only visible when slot is available) */}
                      <AnimatePresence>
                        {isAvailable && !checking && !holidayMsg && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.4 }}
                            className="space-y-4 overflow-hidden pt-2 border-t border-brand-gold/10"
                          >
                            <span className="text-[10px] font-bold text-brand-gold uppercase tracking-widest block mb-1">
                              Contact Details
                            </span>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/60" />
                                <input
                                  type="text"
                                  placeholder="Full Name"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                                  required
                                />
                              </div>

                              <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/60" />
                                <input
                                  type="tel"
                                  placeholder="Mobile Number"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                                  required
                                />
                              </div>
                            </div>

                            {/* Risk Alert & Booking Counts */}
                            {phone && phone.length >= 10 && (
                              <div className="flex flex-col gap-2 p-3 bg-white/40 border border-brand-gold/10 rounded-2xl text-[11px] font-semibold text-left">
                                <div className="flex items-center justify-between">
                                  <span>Customer Risk Rating:</span>
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                    customerRisk === "High" 
                                      ? "bg-red-500/10 text-red-700" 
                                      : customerRisk === "Medium"
                                      ? "bg-amber-500/10 text-amber-700"
                                      : "bg-emerald-500/10 text-emerald-700"
                                  }`}>
                                    {customerRisk} Risk
                                  </span>
                                </div>

                                {customerRisk === "High" && (
                                  <span className="text-[10px] text-red-800 font-bold block">
                                    ⚠️ High cancellation/no-show rate history. Admin approval will be strictly requested.
                                  </span>
                                )}

                                <div className="flex items-center justify-between text-brand-dark/65">
                                  <span>Active Reservations:</span>
                                  <strong className="text-brand-dark">{activeBookingsCount} / 3 slots</strong>
                                </div>

                                {activeBookingsCount >= 3 && (
                                  <span className="text-[10px] text-red-800 font-bold block">
                                    ❌ "You already have multiple active reservations." Cannot book more.
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="grid grid-cols-1 gap-4">
                              <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/60" />
                                <input
                                  type="email"
                                  placeholder="Email Address"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                                  required
                                />
                              </div>

                              <div className="relative">
                                <FileText className="absolute left-4 top-4 w-4 h-4 text-brand-gold/60" />
                                <textarea
                                  placeholder="Special requests (dietary notes, anniversaries, high chairs...)"
                                  value={specialRequest}
                                  onChange={(e) => setSpecialRequest(e.target.value)}
                                  rows={2}
                                  className="w-full pl-11 pr-4 py-3 bg-white border border-brand-gold/10 rounded-2xl text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm resize-none"
                                />
                              </div>
                            </div>

                            {/* OTP Verification workflow */}
                            <div className="bg-white/80 border border-brand-gold/10 rounded-2xl p-4.5 space-y-3.5 text-left">
                              <span className="text-[9.5px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                                Phone Number Authentication
                              </span>

                              <div className="flex flex-col sm:flex-row items-center gap-3">
                                <button
                                  type="button"
                                  onClick={handleSendOtp}
                                  className="w-full sm:w-auto bg-brand-gold text-brand-dark hover:bg-brand-dark hover:text-brand-bg px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 cursor-pointer shadow-sm shrink-0"
                                >
                                  {otpSent ? "Resend OTP Code" : "Send OTP Verification"}
                                </button>
                                
                                <span className="text-[10px] text-brand-dark/45 font-medium leading-tight">
                                  We send a simulated SMS OTP to verify ownership and prevent prank bookings.
                                </span>
                              </div>

                              {otpSent && !otpVerified && (
                                <div className="space-y-2 pt-2 border-t border-brand-gold/10">
                                  <label className="text-[9px] font-bold text-brand-dark/50 uppercase block">
                                    Enter 6-Digit OTP
                                  </label>
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      maxLength={6}
                                      placeholder="••••••"
                                      value={enteredOtp}
                                      onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ""))}
                                      className="w-28 px-3.5 py-2 border border-brand-gold/20 rounded-xl text-center text-xs font-bold tracking-widest focus:outline-none focus:border-brand-gold"
                                    />
                                    <button
                                      type="button"
                                      onClick={handleVerifyOtp}
                                      className="bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 cursor-pointer"
                                    >
                                      Verify
                                    </button>
                                  </div>
                                  {otpError && (
                                    <span className="text-[10px] text-red-700 font-bold block">{otpError}</span>
                                  )}
                                </div>
                              )}

                              {otpVerified && (
                                <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                  Mobile number verified successfully!
                                </div>
                              )}
                            </div>

                            {/* Bot Protection Checkbox */}
                            <div className="flex items-center gap-3 bg-white/60 border border-brand-gold/10 p-3 rounded-2xl">
                              <button
                                type="button"
                                onClick={handleRecaptcha}
                                disabled={recaptchaChecked || recaptchaLoading}
                                className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                                  recaptchaChecked 
                                    ? "bg-emerald-500 border-emerald-600 text-white" 
                                    : "border-brand-gold/30 hover:border-brand-gold bg-white"
                                }`}
                              >
                                {recaptchaLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-gold" />}
                                {recaptchaChecked && "✓"}
                              </button>

                              <div className="flex flex-col text-left">
                                <span className="text-[10px] font-bold text-brand-dark">Bot Protection Challenge</span>
                                <span className="text-[8px] text-brand-dark/45 uppercase tracking-wider">
                                  Google reCAPTCHA Enterprise
                                </span>
                              </div>
                            </div>

                            {formError && (
                              <div className="bg-red-500/10 border border-red-500/20 text-red-800 text-xs font-semibold py-2.5 px-4 rounded-xl text-center">
                                {formError}
                              </div>
                            )}

                            {/* Book Table Button */}
                            <div className="pt-2">
                              <button
                                type="submit"
                                disabled={submitting || !otpVerified || !recaptchaChecked || activeBookingsCount >= 3}
                                className={`w-full sm:w-auto px-10 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md border ${
                                  otpVerified && recaptchaChecked && activeBookingsCount < 3
                                    ? "bg-brand-dark text-brand-bg hover:bg-brand-gold hover:text-brand-dark border-brand-dark hover:border-brand-gold cursor-pointer"
                                    : "bg-brand-dark/30 text-brand-bg/50 border-brand-dark/10 cursor-not-allowed"
                                } flex items-center justify-center gap-2`}
                              >
                                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                Complete Reservation Request
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </form>
                  ) : (
                    /* WAITLIST FORM */
                    <form onSubmit={handleJoinWaitlist} className="space-y-4">
                      <div className="bg-amber-500/5 border border-amber-500/15 p-4 rounded-2xl text-left space-y-1">
                        <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wide block">
                          Waitlist System
                        </span>
                        <p className="text-[11px] font-medium text-brand-dark/75 leading-relaxed">
                          The table at <strong className="text-brand-dark">{formatTime12(time)} on {new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "short" })}</strong> is fully booked. Join the waitlist; if a cancellation occurs, you will be automatically promoted and notified in real-time.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/60" />
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                            required
                          />
                        </div>

                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/60" />
                          <input
                            type="tel"
                            placeholder="Mobile Number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                            required
                          />
                        </div>
                      </div>

                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/60" />
                        <input
                          type="email"
                          placeholder="Email Address"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-11 pr-4 py-3.5 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                          required
                        />
                      </div>

                      {formError && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-800 text-xs font-semibold py-2.5 px-4 rounded-xl text-center">
                          {formError}
                        </div>
                      )}

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowWaitlistForm(false);
                            setFormError("");
                          }}
                          className="bg-transparent hover:bg-brand-dark/5 border border-brand-dark/15 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                        >
                          Back
                        </button>
                        
                        <button
                          type="submit"
                          className="bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-8 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md border border-brand-dark hover:border-brand-gold cursor-pointer"
                        >
                          Join Waitlist Now
                        </button>
                      </div>
                    </form>
                  )}
                </motion.div>
              ) : waitlistSuccess ? (
                /* WAITLIST SUCCESS CONTAINER */
                <motion.div
                  key="waitlist-success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 100 }}
                  className="flex flex-col items-start space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-14 h-14 text-amber-500 stroke-[1.25]" />
                    <div>
                      <span className="text-[10px] text-amber-600 font-bold uppercase tracking-widest block">
                        Waitlist Request Submitted
                      </span>
                      <h3 className="font-serif text-3xl font-medium text-brand-dark">
                        Waitlisted Successfully
                      </h3>
                    </div>
                  </div>

                  <div className="bg-white/80 border border-brand-gold/15 p-6 rounded-2xl space-y-3 w-full text-xs leading-relaxed font-semibold">
                    <p className="text-brand-dark font-bold text-sm">
                      You are now on the official waitlist for Kesar Bistro.
                    </p>
                    <p className="text-brand-text/80 font-normal">
                      We have logged your request. If any guest cancels or modifies their booking for this slot, the system will instantly promote your request and send a notification code to your phone.
                    </p>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-brand-gold/10 text-brand-text/80">
                      <div>
                        <span className="text-[9px] font-bold text-brand-dark/50 uppercase block">Waitlist ID</span>
                        <strong className="text-brand-gold text-sm font-serif">{waitlistId}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-brand-dark/50 uppercase block">Target slot</span>
                        <strong className="text-brand-dark">{formatTime12(time)} on {new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "short" })}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={() => {
                        setWaitlistSuccess(false);
                        setShowWaitlistForm(false);
                        setName("");
                        setPhone("");
                        setEmail("");
                      }}
                      className="bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-8 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md border border-brand-dark hover:border-brand-gold cursor-pointer"
                    >
                      Return to Reservation Form
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* RESERVATION SUCCESS CONTAINER */
                <motion.div
                  key="success-container"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 100 }}
                  className="flex flex-col items-start space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-14 h-14 text-brand-gold stroke-[1.25]" />
                    <div>
                      <span className="text-[10px] font-bold text-brand-gold uppercase tracking-widest block">
                        Booking Submitted
                      </span>
                      <h3 className="font-serif text-3xl font-medium text-brand-dark">
                        Request Received
                      </h3>
                    </div>
                  </div>

                  <div className="bg-white/80 backdrop-blur-sm border border-brand-gold/15 p-6 rounded-2xl space-y-4 w-full text-xs leading-relaxed font-semibold">
                    <p className="text-brand-dark font-bold text-sm">
                      Your reservation request has been submitted successfully.<br />
                      We are waiting for restaurant confirmation.
                    </p>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-brand-gold/10 text-brand-text/80">
                      <div>
                        <span className="text-[9px] font-bold text-brand-dark/50 uppercase block">Booking ID</span>
                        <strong className="text-brand-gold text-sm font-serif">{bookingResult?.id}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-brand-dark/50 uppercase block">Table Allocated</span>
                        <strong className="text-brand-dark">Table {assignedTable?.id} ({assignedTable?.seats} seats)</strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-brand-dark/50 uppercase block">Date & Time</span>
                        <strong className="text-brand-dark">
                          {new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })} at {formatTime12(time)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-brand-dark/50 uppercase block">Guests count</span>
                        <strong className="text-brand-dark">{guests} Guests</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 pt-2 w-full">
                    <Link
                      href={`/booking-status?id=${bookingResult?.id}`}
                      className="bg-brand-dark text-brand-bg text-center px-8 py-3 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-brand-gold hover:text-brand-dark transition-all duration-300 shadow-md border border-brand-dark hover:border-brand-gold cursor-pointer"
                    >
                      Track Booking Status
                    </Link>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setName("");
                        setPhone("");
                        setEmail("");
                        setSpecialRequest("");
                        setOtpSent(false);
                        setOtpVerified(false);
                        setEnteredOtp("");
                        setRecaptchaChecked(false);
                      }}
                      className="text-xs font-bold text-brand-gold hover:text-brand-dark border border-brand-gold/25 hover:border-brand-gold px-8 py-3 rounded-full tracking-wider uppercase transition-all duration-300 cursor-pointer text-center bg-transparent"
                    >
                      Book Another Table
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
