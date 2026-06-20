"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { db, Table, Reservation, Holiday, BlockedTable, CustomerProfile, AuditLog, WaitlistEntry, ReservationStatus, MenuItem, LandingContent } from "../../lib/supabase";

export const compressAndResizeImage = (file: File, maxWidth = 800, maxHeight = 800, quality = 0.7): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL("image/jpeg", quality);
          resolve(compressedBase64);
        } else {
          resolve(event.target?.result as string); // fallback
        }
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

interface AdminContextType {
  // Auth State
  isLoggedIn: boolean;
  setIsLoggedIn: (val: boolean) => void;
  username: string;
  setUsername: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  loginError: string;
  setLoginError: (val: string) => void;
  handleLogin: (e: React.FormEvent) => void;

  // Data State
  tables: Table[];
  reservations: Reservation[];
  holidays: Holiday[];
  blockedTables: BlockedTable[];
  waitlist: WaitlistEntry[];
  customerProfiles: CustomerProfile[];
  auditLogs: AuditLog[];
  fetchData: () => Promise<void>;

  // Selection & Tab State
  activeTab: "reservations" | "tables" | "waitlist" | "customers" | "holidays" | "logs" | "analytics" | "menu" | "cms";
  setActiveTab: (tab: any) => void;

  // CMS States & Actions
  menuItems: MenuItem[];
  landingContent: LandingContent | null;
  handleCreateMenuItem: (item: Omit<MenuItem, "id">) => Promise<void>;
  handleUpdateMenuItem: (id: string, data: Partial<MenuItem>) => Promise<void>;
  handleDeleteMenuItem: (id: string) => Promise<void>;
  handleUpdateLandingContent: (data: Partial<LandingContent>) => Promise<void>;
  compressAndResizeImage: (file: File, maxWidth?: number, maxHeight?: number, quality?: number) => Promise<string>;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedTimeSlot: string;
  setSelectedTimeSlot: (slot: string) => void;
  showGuide: boolean;
  setShowGuide: (show: boolean) => void;
  viewMode: "table" | "cards";
  setViewMode: (mode: "table" | "cards") => void;

  // Interaction State
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  includePastBookings: boolean;
  setIncludePastBookings: (inc: boolean) => void;

  // Action / Modal States & Triggers
  rejectingId: string | null;
  setRejectingId: (id: string | null) => void;
  rejectReason: string;
  setRejectReason: (reason: string) => void;
  newBookingAlert: string | null;
  setNewBookingAlert: (msg: string | null) => void;

  changeRequestId: string | null;
  setChangeRequestId: (id: string | null) => void;
  suggestedDate: string;
  setSuggestedDate: (date: string) => void;
  suggestedTime: string;
  setSuggestedTime: (time: string) => void;
  suggestedNotes: string;
  setSuggestedNotes: (notes: string) => void;

  deletingId: string | null;
  setDeletingId: (id: string | null) => void;

  blockingTableId: number | null;
  setBlockingTableId: (id: number | null) => void;
  blockReason: string;
  setBlockReason: (reason: string) => void;

  newHolidayDate: string;
  setNewHolidayDate: (date: string) => void;
  newHolidayDesc: string;
  setNewHolidayDesc: (desc: string) => void;

  simulationStatusMsg: string | null;
  setSimulationStatusMsg: (msg: string | null) => void;

  // Actions
  handleAccept: (id: string, tableId: number | null) => Promise<void>;
  handleCheckIn: (id: string) => Promise<void>;
  handleConfirmReject: () => Promise<void>;
  handleConfirmChangeRequest: () => Promise<void>;
  handleConfirmDelete: () => Promise<void>;
  handlePromoteWaitlist: (wEntry: WaitlistEntry) => Promise<void>;
  handleTableBlockClick: (tableId: number) => void;
  handleConfirmBlockTable: () => Promise<void>;
  handleAddHoliday: (e: React.FormEvent) => Promise<void>;
  handleDeleteHoliday: (dateStr: string) => Promise<void>;
  handleDeleteWaitlistEntry: (id: string) => Promise<void>;

  // Simulators
  runSimulateAtRisk: () => void;
  runSimulateAutoCancel: () => Promise<void>;
  runSimulateNoShowRelease: () => Promise<void>;

  // Helpers
  isPastBooking: (resDate: string, resTime: string) => boolean;
  timeToMinutes: (timeStr: string) => number;
  isTableOccupiedAtSlot: (tableId: number, slotTime: string, resList: Reservation[]) => Reservation | undefined;
  formatTimeSlotLabel: (slot: string) => string;
  getStatusColorClass: (status: ReservationStatus) => string;
  timeSlots: string[];
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Data State
  const [tables, setTables] = useState<Table[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [blockedTables, setBlockedTables] = useState<BlockedTable[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [customerProfiles, setCustomerProfiles] = useState<CustomerProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [landingContent, setLandingContent] = useState<LandingContent | null>(null);

  // Selection & Tab State
  const [activeTab, setActiveTab] = useState<"reservations" | "tables" | "waitlist" | "customers" | "holidays" | "logs" | "analytics" | "menu" | "cms">("reservations");
  const [selectedDate, setSelectedDate] = useState("2026-06-25");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("20:00");
  const [showGuide, setShowGuide] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "cards">("cards");

  // Interaction State
  const [searchQuery, setSearchQuery] = useState("");
  const [includePastBookings, setIncludePastBookings] = useState(false);

  // Modals / Actions State
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [newBookingAlert, setNewBookingAlert] = useState<string | null>(null);

  // Change Request Modal State
  const [changeRequestId, setChangeRequestId] = useState<string | null>(null);
  const [suggestedDate, setSuggestedDate] = useState("2026-06-25");
  const [suggestedTime, setSuggestedTime] = useState("20:00");
  const [suggestedNotes, setSuggestedNotes] = useState("");

  // Delete Confirmation State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Block Table Modal State
  const [blockingTableId, setBlockingTableId] = useState<number | null>(null);
  const [blockReason, setBlockReason] = useState("");

  // Add Holiday Form State
  const [newHolidayDate, setNewHolidayDate] = useState("");
  const [newHolidayDesc, setNewHolidayDesc] = useState("");

  // Simulated Time Controls State
  const [simulationStatusMsg, setSimulationStatusMsg] = useState<string | null>(null);

  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Time Slots for calendar
  const timeSlots = [
    "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
    "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30",
    "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"
  ];

  // Helper to format slot time
  const formatTimeSlotLabel = (slot: string) => {
    const [hourStr, minStr] = slot.split(":");
    const hour = parseInt(hourStr);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minStr} ${ampm}`;
  };

  // Helper to check if a booking date & time has passed
  const isPastBooking = (resDate: string, resTime: string) => {
    const bookingDateTime = new Date(`${resDate}T${resTime}:00`).getTime();
    const currentDateTime = new Date("2026-06-25T21:00:00").getTime(); // Mock current time for testing flow
    return bookingDateTime < currentDateTime;
  };

  const timeToMinutes = (timeStr: string) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  const isTableOccupiedAtSlot = (tableId: number, slotTime: string, resList: Reservation[]) => {
    const slotStart = timeToMinutes(slotTime);

    return resList.find(r => {
      if (r.date !== selectedDate || r.tableId !== tableId) return false;
      if (r.status === "Rejected" || r.status === "Cancelled" || r.status === "NoShow") return false;

      const resStart = timeToMinutes(r.time);
      const resEnd = resStart + 120; // 90m dining + 30m buffer

      return slotStart >= resStart && slotStart < resEnd;
    });
  };

  // Color mapping based on status
  const getStatusColorClass = (status: ReservationStatus) => {
    switch (status) {
      case "Pending": return "bg-amber-500/10 text-amber-800 border-amber-500/15";
      case "Confirmed": return "bg-rose-500/10 text-rose-800 border-rose-500/15";
      case "ChangeRequested": return "bg-indigo-500/10 text-indigo-800 border-indigo-500/15";
      case "CheckedIn": return "bg-blue-500/10 text-blue-800 border-blue-500/15";
      case "NoShow": return "bg-red-500/10 text-red-800 border-red-500/15";
      case "Cancelled": return "bg-gray-500/10 text-gray-800 border-gray-500/15";
      case "Rejected": return "bg-red-500/10 text-red-800 border-red-500/15";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Authenticate Admin
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === "admin" && password === "kesar2026") {
      setIsLoggedIn(true);
      setLoginError("");
    } else {
      setLoginError("Invalid username or password. (Hint: admin / kesar2026)");
    }
  };

  // Fetch initial data
  const fetchData = async () => {
    try {
      const allTables = await db.getTables();
      const allReservations = await db.getReservations();
      const allHolidays = await db.getHolidays();
      const allBlocked = await db.getBlockedTables();
      const allWaitlist = await db.getWaitlist();
      const allCustomers = await db.getCustomerProfiles();
      const allLogs = await db.getAuditLogs();
      const allMenu = await db.getMenuItems();
      const content = await db.getLandingContent();

      setTables(allTables);
      setReservations(allReservations);
      setHolidays(allHolidays);
      setBlockedTables(allBlocked);
      setWaitlist(allWaitlist);
      setCustomerProfiles(allCustomers);
      setAuditLogs(allLogs);
      setMenuItems(allMenu);
      setLandingContent(content);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchData();

      // Subscribe to all changes in real-time!
      const unsubBookings = db.subscribeToAllBookings((record, eventType) => {
        setReservations((prev) => {
          const index = prev.findIndex(r => r.id === record.id);
          if (index !== -1) {
            const updated = [...prev];
            updated[index] = record;
            return updated;
          } else {
            if (eventType === "INSERT") {
              setNewBookingAlert(`New Booking Request: ${record.id} by ${record.name}`);
              setTimeout(() => setNewBookingAlert(null), 6000);
            }
            if (prev.some(r => r.id === record.id)) {
              return prev;
            }
            return [record, ...prev];
          }
        });
        fetchData();
      });

      const unsubWaitlist = db.subscribeToWaitlist((record, eventType) => {
        fetchData();
      });

      unsubscribeRef.current = () => {
        unsubBookings();
        unsubWaitlist();
      };

      const waitlistBC = new BroadcastChannel("kesar_db_realtime");
      waitlistBC.onmessage = (event) => {
        if (
          event.data?.table === "waitlist" ||
          event.data?.table === "reservations" ||
          event.data?.table === "menu" ||
          event.data?.table === "landing_content"
        ) {
          fetchData();
        }
      };

      return () => {
        waitlistBC.close();
        if (unsubscribeRef.current) {
          unsubscribeRef.current();
          unsubscribeRef.current = null;
        }
      };
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [isLoggedIn]);

  // Actions
  const handleAccept = async (id: string, tableId: number | null) => {
    try {
      await db.updateReservationStatus(id, "Confirmed", tableId);
      db.addAuditLog(id, "Reservation Confirmed", "Admin", `Table ${tableId} locked for reservation.`);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCheckIn = async (id: string) => {
    try {
      await db.updateReservation(id, { status: "CheckedIn" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingId) return;
    try {
      await db.updateReservationStatus(rejectingId, "Rejected", null, rejectReason);
      setRejectingId(null);
      setRejectReason("");
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmChangeRequest = async () => {
    if (!changeRequestId) return;
    try {
      await db.updateReservation(changeRequestId, {
        status: "ChangeRequested",
        changeRequestDate: suggestedDate,
        changeRequestTime: suggestedTime,
        changeRequestNotes: suggestedNotes
      });
      setChangeRequestId(null);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    try {
      await db.deleteReservation(deletingId);
      setDeletingId(null);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handlePromoteWaitlist = async (wEntry: WaitlistEntry) => {
    try {
      const allTables = await db.getTables();
      const allRes = await db.getReservations();

      const targetSeats = wEntry.guests <= 2 ? 2 : wEntry.guests <= 4 ? 4 : wEntry.guests <= 6 ? 6 : 8;
      const candidateTables = allTables.filter(t => t.seats === targetSeats);

      const occupiedTableIds = allRes
        .filter(r => r.date === wEntry.date && r.time === wEntry.time && (r.status === "Confirmed" || r.status === "Pending" || r.status === "CheckedIn"))
        .map(r => r.tableId);

      const availTables = candidateTables.filter(t => !occupiedTableIds.includes(t.id));

      if (availTables.length === 0) {
        alert("Cannot promote. No available tables of this size are left in this slot.");
        return;
      }

      const allocatedTable = availTables[0];

      const confirmPromote = window.confirm(
        `🏆 CONFIRM WAITLIST PROMOTION:\n\n` +
        `Customer: ${wEntry.name}\n` +
        `Guests: ${wEntry.guests} People\n` +
        `Date/Time: ${wEntry.date} at ${formatTimeSlotLabel(wEntry.time)}\n` +
        `Assigned: Table ${allocatedTable.name} (${allocatedTable.seats} Seats)\n\n` +
        `Do you want to confirm this promotion and notify the guest?`
      );
      if (!confirmPromote) return;

      const newBooking = await db.createReservation({
        name: wEntry.name,
        phone: wEntry.phone,
        email: wEntry.email,
        date: wEntry.date,
        time: wEntry.time,
        guests: wEntry.guests,
        specialRequest: "Promoted from waitlist",
        tableId: allocatedTable.id,
        status: "Confirmed",
        otpVerified: true,
        bufferMinutes: 30
      });

      await db.updateWaitlistStatus(wEntry.id, "Promoted");
      await db.addAuditLog(newBooking.id, "Waitlist Promotion Approved", "Admin", `${wEntry.name} promoted and confirmed on Table ${allocatedTable.id}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTableBlockClick = (tableId: number) => {
    const isBlocked = blockedTables.some(b => b.date === selectedDate && b.tableId === tableId);
    if (isBlocked) {
      const confirmUnblock = window.confirm(`🔓 UNBLOCK TABLE WARNING:\n\nAre you sure you want to UNBLOCK Table ${tableId} on ${selectedDate}?\n\nThis makes the table immediately available for customer reservations.`);
      if (confirmUnblock) {
        db.unblockTable(selectedDate, tableId);
        fetchData();
      }
    } else {
      const confirmBlock = window.confirm(`🔒 BLOCK TABLE WARNING:\n\nDo you want to block Table ${tableId} for the selected date (${selectedDate})?\n\nThis prevents customers from booking this table during this date.`);
      if (confirmBlock) {
        setBlockingTableId(tableId);
        setBlockReason("VIP Private Event Reservation");
      }
    }
  };

  const handleConfirmBlockTable = async () => {
    if (!blockingTableId) return;
    try {
      await db.blockTable(selectedDate, blockingTableId, blockReason);
      setBlockingTableId(null);
      setBlockReason("");
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolidayDate || !newHolidayDesc) return;
    try {
      await db.addHoliday(newHolidayDate, newHolidayDesc);
      setNewHolidayDate("");
      setNewHolidayDesc("");
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteHoliday = async (dateStr: string) => {
    const confirmDelete = window.confirm(
      `🚨 STRICT HOLIDAY DELETION WARNING:\n\n` +
      `Are you sure you want to DELETE the closed holiday for ${dateStr}?\n\n` +
      `Once deleted, this date will be reopened. Customers will be able to book tables on this day again.`
    );
    if (!confirmDelete) return;
    try {
      await db.deleteHoliday(dateStr);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Simulators
  const runSimulateAtRisk = () => {
    const upcoming = reservations.filter(r =>
      r.status === "Confirmed" &&
      !r.isConfirmedByCustomer &&
      r.date === selectedDate
    );

    if (upcoming.length === 0) {
      setSimulationStatusMsg("No unconfirmed bookings found for selected date to flag.");
      return;
    }

    upcoming.forEach(async (r) => {
      await db.addAuditLog(r.id, "No-Show Warning: At Risk", "System", `Reservation is within 2 hours but customer hasn't confirmed attendance.`);
    });

    setSimulationStatusMsg(`Simulated check complete. Flagged ${upcoming.length} booking(s) without customer attendance confirmation as "At Risk" and alerted admin.`);
    fetchData();
  };

  const runSimulateAutoCancel = async () => {
    const unconfirmed = reservations.filter(r =>
      (r.status === "Confirmed" || r.status === "Pending") &&
      !r.isConfirmedByCustomer &&
      r.date === selectedDate
    );

    if (unconfirmed.length === 0) {
      setSimulationStatusMsg("No unconfirmed active bookings found on this date to auto-cancel.");
      return;
    }

    let releaseCount = 0;
    for (const r of unconfirmed) {
      await db.updateReservation(r.id, { status: "Cancelled" });
      releaseCount++;

      const wlist = await db.getWaitlist();
      const waiting = wlist.filter(w => w.date === r.date && w.time === r.time && w.status === "Waiting");
      if (waiting.length > 0) {
        const nextInLine = waiting[0];
        await db.updateWaitlistStatus(nextInLine.id, "Promoted");

        await db.createReservation({
          name: nextInLine.name,
          phone: nextInLine.phone,
          email: nextInLine.email,
          date: nextInLine.date,
          time: nextInLine.time,
          guests: nextInLine.guests,
          specialRequest: "Auto Promoted following unconfirmed release",
          tableId: r.tableId,
          status: "Confirmed",
          otpVerified: true,
          bufferMinutes: 30
        });
      }
    }

    setSimulationStatusMsg(`Success: Auto-cancelled ${releaseCount} unconfirmed booking(s). Released their tables and auto-promoted waitlisted customer queue.`);
    fetchData();
  };

  const runSimulateNoShowRelease = async () => {
    const confirmedNoShow = reservations.filter(r =>
      r.status === "Confirmed" &&
      r.date === selectedDate &&
      r.time === selectedTimeSlot
    );

    if (confirmedNoShow.length === 0) {
      setSimulationStatusMsg(`No confirmed bookings found for slot ${selectedTimeSlot} to release.`);
      return;
    }

    let noShowCount = 0;
    for (const r of confirmedNoShow) {
      await db.updateReservation(r.id, { status: "NoShow" });
      noShowCount++;
    }

    setSimulationStatusMsg(`15 Min grace period expired: Marked ${noShowCount} reservation(s) as "No Show". Released tables and logged customer penalties.`);
    fetchData();
  };

  const handleCreateMenuItem = async (item: Omit<MenuItem, "id">) => {
    try {
      await db.addMenuItem(item);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateMenuItem = async (id: string, data: Partial<MenuItem>) => {
    try {
      await db.updateMenuItem(id, data);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    try {
      await db.deleteMenuItem(id);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateLandingContent = async (data: Partial<LandingContent>) => {
    try {
      await db.updateLandingContent(data);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteWaitlistEntry = async (id: string) => {
    try {
      await db.deleteWaitlistEntry(id);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AdminContext.Provider
      value={{
        isLoggedIn,
        setIsLoggedIn,
        username,
        setUsername,
        password,
        setPassword,
        loginError,
        setLoginError,
        handleLogin,

        tables,
        reservations,
        holidays,
        blockedTables,
        waitlist,
        customerProfiles,
        auditLogs,
        menuItems,
        landingContent,
        fetchData,

        activeTab,
        setActiveTab,
        selectedDate,
        setSelectedDate,
        selectedTimeSlot,
        setSelectedTimeSlot,
        showGuide,
        setShowGuide,
        viewMode,
        setViewMode,

        searchQuery,
        setSearchQuery,
        includePastBookings,
        setIncludePastBookings,

        rejectingId,
        setRejectingId,
        rejectReason,
        setRejectReason,
        newBookingAlert,
        setNewBookingAlert,

        changeRequestId,
        setChangeRequestId,
        suggestedDate,
        setSuggestedDate,
        suggestedTime,
        setSuggestedTime,
        suggestedNotes,
        setSuggestedNotes,

        deletingId,
        setDeletingId,

        blockingTableId,
        setBlockingTableId,
        blockReason,
        setBlockReason,

        newHolidayDate,
        setNewHolidayDate,
        newHolidayDesc,
        setNewHolidayDesc,

        simulationStatusMsg,
        setSimulationStatusMsg,

        handleAccept,
        handleCheckIn,
        handleConfirmReject,
        handleConfirmChangeRequest,
        handleConfirmDelete,
        handlePromoteWaitlist,
        handleTableBlockClick,
        handleConfirmBlockTable,
        handleAddHoliday,
        handleDeleteHoliday,
        handleDeleteWaitlistEntry,

        handleCreateMenuItem,
        handleUpdateMenuItem,
        handleDeleteMenuItem,
        handleUpdateLandingContent,
        compressAndResizeImage,

        runSimulateAtRisk,
        runSimulateAutoCancel,
        runSimulateNoShowRelease,

        isPastBooking,
        timeToMinutes,
        isTableOccupiedAtSlot,
        formatTimeSlotLabel,
        getStatusColorClass,
        timeSlots,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
