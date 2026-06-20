import { createClient } from "@supabase/supabase-js";

// BroadcastChannel polyfill for browsers that do not support it (e.g. mobile/in-app browsers)
if (typeof window !== "undefined") {
  const globalChannels = (window as any)._globalChannels || new Map<string, Set<any>>();
  (window as any)._globalChannels = globalChannels;

  if (typeof (window as any).BroadcastChannel === "undefined") {
    (window as any).BroadcastChannel = class BroadcastChannel {
      name: string;
      onmessage: ((event: MessageEvent) => void) | null = null;
      private storageListener: (e: StorageEvent) => void;

      constructor(name: string) {
        this.name = name;
        if (!globalChannels.has(this.name)) {
          globalChannels.set(this.name, new Set());
        }
        globalChannels.get(this.name).add(this);

        this.storageListener = (e: StorageEvent) => {
          if (e.key === `bc_${this.name}` && e.newValue) {
            try {
              const data = JSON.parse(e.newValue);
              if (this.onmessage) {
                this.onmessage(new MessageEvent("message", { data }));
              }
            } catch (err) {
              // ignore
            }
          }
        };
        window.addEventListener("storage", this.storageListener);
      }

      postMessage(data: any) {
        // Broadcast cross-tab
        const key = `bc_${this.name}`;
        localStorage.setItem(key, JSON.stringify(data));
        localStorage.removeItem(key);

        // Broadcast to other instances in the same window (excluding self)
        const instances = globalChannels.get(this.name);
        if (instances) {
          instances.forEach((inst: any) => {
            if (inst !== this) {
              setTimeout(() => {
                if (inst.onmessage) {
                  inst.onmessage(new MessageEvent("message", { data }));
                }
              }, 0);
            }
          });
        }
      }

      close() {
        const instances = globalChannels.get(this.name);
        if (instances) {
          instances.delete(this);
        }
        window.removeEventListener("storage", this.storageListener);
      }
    };
  }
}

// Database Types
export interface Table {
  id: number;
  name: string;
  seats: number;
}

export type ReservationStatus = 
  | "Pending" 
  | "Confirmed" 
  | "Rejected" 
  | "ChangeRequested" 
  | "CheckedIn" 
  | "NoShow" 
  | "Cancelled";

export interface Reservation {
  id: string; // KESAR-YYYY-XXXX
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  guests: number;
  specialRequest: string;
  tableId: number | null;
  status: ReservationStatus;
  rejectionReason?: string;
  changeRequestDate?: string;
  changeRequestTime?: string;
  changeRequestTableId?: number | null;
  changeRequestNotes?: string;
  isConfirmedByCustomer?: boolean; // 2h before verification
  otpVerified: boolean;
  bufferMinutes: number; // Configurable clean buffer, default 30
  createdAt: string;
}

export interface CustomerProfile {
  phone: string;
  name: string;
  totalReservations: number;
  cancelledReservations: number;
  noShows: number;
  completedVisits: number;
  riskScore: "Low" | "Medium" | "High";
}

export interface WaitlistEntry {
  id: string;
  name: string;
  phone: string;
  email: string;
  guests: number;
  date: string;
  time: string;
  status: "Waiting" | "Promoted" | "Cancelled";
  createdAt: string;
}

export interface AuditLog {
  id: string;
  bookingId: string;
  action: string;
  actor: "Admin" | "Customer" | "System";
  notes: string;
  timestamp: string;
}

export interface Holiday {
  date: string;
  description: string;
}

export interface BlockedTable {
  id: string;
  date: string;
  tableId: number;
  reason: string;
}

export interface MenuItem {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  isVeg?: boolean;
  tag?: string;
}

export interface LandingContent {
  // Hero Section
  heroSubheadingLeft: string;
  heroSubheadingRight: string;
  heroHeadingLine1: string;
  heroHeadingLine2: string;
  heroHeadingScript: string;
  heroDescription: string;
  heroImage: string;

  // About Section
  aboutLabel: string;
  aboutHeadingLine1: string;
  aboutHeadingLine2: string;
  aboutDescription1: string;
  aboutDescription2: string;
  aboutSignature: string;
  aboutImage: string;

  // Offer Section
  offerLabel: string;
  offerHeadingLine1: string;
  offerHeadingLine2: string;
  offerDescription: string;
  offerImageMain: string;
  offerImageSecondary: string;
  offerImageTertiary: string;

  // Chef Section
  chefLabel: string;
  chefHeadingLine1: string;
  chefHeadingLine2: string;
  chefName: string;
  chefDescription: string;
  chefImage: string;
}

const DEFAULT_MENU: MenuItem[] = [
  {
    id: "1",
    title: "Kesar Paneer Tikka",
    description: "Clay-oven roasted cottage cheese cubes infused with saffron, curd, and royal spices",
    price: 450.0,
    image: "/images/paneer-tikka.jpg",
    isVeg: true,
    tag: "Signature Special",
  },
  {
    id: "2",
    title: "Royal Saffron Biryani",
    description: "Fragrant basmati rice slow-cooked (dum) with aromatic spices, fresh mint, and saffron strands",
    price: 650.0,
    image: "/images/saffron-biryani.jpg",
    isVeg: true,
    tag: "Royal Heritage",
  },
  {
    id: "3",
    title: "Dal Bukhara & Laccha Naan",
    description: "Creamy slow-cooked black lentils simmered overnight, served with layered, crispy butter naan",
    price: 480.0,
    image: "/images/dal-bukhara.png",
    isVeg: true,
    tag: "Slow-Simmered",
  },
  {
    id: "4",
    title: "Shahi Tukda Saffron",
    description: "Saffron-infused crispy bread pudding topped with rich pistachio rabri and edible gold leaf",
    price: 320.0,
    image: "/images/shahi-tukda.jpg",
    isVeg: true,
    tag: "Chef's Dessert Selection",
  },
];

const DEFAULT_LANDING_CONTENT: LandingContent = {
  heroSubheadingLeft: "Where Indian Spices",
  heroSubheadingRight: "bring good people together",
  heroHeadingLine1: "Delicious Traditions,",
  heroHeadingLine2: "Unforgettable",
  heroHeadingScript: "Taste",
  heroDescription: "From the heart of India to your plate, we serve authentic royal recipes crafted with handpicked spices and modern elegance.",
  heroImage: "/images/hero-plate.jpg",

  aboutLabel: "Our Heritage",
  aboutHeadingLine1: "A Culinary Journey",
  aboutHeadingLine2: "Through India",
  aboutDescription1: "Kesar Cafe & Bistro was born from a deep love for India's rich culinary heritage. Every dish is a tribute to centuries-old recipes, crafted with passion and a modern luxury touch.",
  aboutDescription2: "From our signature saffron-infused delicacies to our slow-cooked royal curries, we aim to cultivate a warm and inviting sanctuary where heritage flavors are celebrated.",
  aboutSignature: "Kesar Team",
  aboutImage: "/images/bistro-interior.jpg",

  offerLabel: "Special Offer",
  offerHeadingLine1: "Royal Indian Thali",
  offerHeadingLine2: "Up to 20% Off",
  offerDescription: "Indulge in our signature royal thalis featuring saffron-infused rice, traditional curries, fresh artisanal naan, and sweet kulfi.",
  offerImageMain: "/images/royal-thali.jpg",
  offerImageSecondary: "/images/masala-chai.jpg",
  offerImageTertiary: "/images/samosa.png",

  chefLabel: "Meet Our Chef",
  chefHeadingLine1: "Crafted by Passion,",
  chefHeadingLine2: "Served with Love",
  chefName: "Chef Rajeev",
  chefDescription: "With over two decades of experience in royal Avadhi and Mughlai cuisines, Chef Rajeev brings the authentic royal flavors of India to your table. Each recipe is balanced to perfection, honoring heritage cooking techniques while incorporating modern culinary art.",
  chefImage: "/images/chef-rajeev.jpg",
};

// Default Tables
const DEFAULT_TABLES: Table[] = [
  { id: 1, name: "Table 1", seats: 2 },
  { id: 2, name: "Table 2", seats: 2 },
  { id: 3, name: "Table 3", seats: 4 },
  { id: 4, name: "Table 4", seats: 4 },
  { id: 5, name: "Table 5", seats: 6 },
  { id: 6, name: "Table 6", seats: 8 },
];

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const isRealSupabase = SUPABASE_URL && SUPABASE_ANON_KEY;

// Real Supabase Client Instance (only if keys exist)
export const supabase = isRealSupabase
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Mock LocalStorage Database for Fallback Mode
class LocalDB {
  private channel: BroadcastChannel | null = null;
  private listeners: Map<string, Array<(payload: any) => void>> = new Map();

  constructor() {
    if (typeof window !== "undefined") {
      this.channel = new BroadcastChannel("kesar_db_realtime");
      this.channel.onmessage = (event) => {
        const { table, event: eventType, record } = event.data;
        const key = `${table}:${eventType}`;
        const wildcardKey = `${table}:*`;
        
        // Trigger specific listeners
        this.listeners.get(key)?.forEach(cb => cb(record));
        this.listeners.get(wildcardKey)?.forEach(cb => cb(record));
      };
      
      // Initialize Default Tables if empty
      if (!localStorage.getItem("kesar_tables")) {
        localStorage.setItem("kesar_tables", JSON.stringify(DEFAULT_TABLES));
      }

      // Clean up any duplicate records in local storage
      const rawRes = localStorage.getItem("kesar_reservations");
      if (rawRes) {
        try {
          const list: Reservation[] = JSON.parse(rawRes);
          const uniqueList: Reservation[] = [];
          const seenIds = new Set<string>();
          for (const item of list) {
            if (!seenIds.has(item.id)) {
              seenIds.add(item.id);
              uniqueList.push(item);
            }
          }
          if (uniqueList.length !== list.length) {
            localStorage.setItem("kesar_reservations", JSON.stringify(uniqueList));
          }
        } catch (e) {
          console.error("Failed to clean up duplicate reservations:", e);
        }
      }
      
      // Seed some test reservations if empty
      if (!localStorage.getItem("kesar_reservations")) {
        const initialReservations: Reservation[] = [
          {
            id: "KESAR-2026-0001",
            name: "Rahul Verma",
            phone: "9876543210",
            email: "rahul@example.com",
            date: "2026-06-25",
            time: "20:00",
            guests: 2,
            specialRequest: "Anniversary special table setup, window seat.",
            tableId: 1,
            status: "Confirmed",
            isConfirmedByCustomer: true,
            otpVerified: true,
            bufferMinutes: 30,
            createdAt: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: "KESAR-2026-0002",
            name: "Priya Patel",
            phone: "8765432109",
            email: "priya@example.com",
            date: "2026-06-25",
            time: "20:00",
            guests: 4,
            specialRequest: "Kid-friendly, extra chair.",
            tableId: 3,
            status: "Pending",
            otpVerified: true,
            bufferMinutes: 30,
            createdAt: new Date().toISOString(),
          }
        ];
        localStorage.setItem("kesar_reservations", JSON.stringify(initialReservations));
      }

      // Seed Holidays if empty
      if (!localStorage.getItem("kesar_holidays")) {
        const initialHolidays: Holiday[] = [
          { date: "2026-07-04", description: "Independence Day (Closed)" },
          { date: "2026-12-25", description: "Christmas Day (Special Event Only)" }
        ];
        localStorage.setItem("kesar_holidays", JSON.stringify(initialHolidays));
      }

      // Seed Blocked Tables if empty
      if (!localStorage.getItem("kesar_blocked_tables")) {
        const initialBlocked: BlockedTable[] = [
          { id: "B1", date: "2026-06-25", tableId: 2, reason: "Maintenance (VIP table varnish)" }
        ];
        localStorage.setItem("kesar_blocked_tables", JSON.stringify(initialBlocked));
      }

      // Seed Customer Profiles if empty
      if (!localStorage.getItem("kesar_customer_profiles")) {
        const initialCustomers: CustomerProfile[] = [
          {
            phone: "9876543210",
            name: "Rahul Verma",
            totalReservations: 5,
            cancelledReservations: 0,
            noShows: 0,
            completedVisits: 5,
            riskScore: "Low"
          },
          {
            phone: "8765432109",
            name: "Priya Patel",
            totalReservations: 2,
            cancelledReservations: 0,
            noShows: 0,
            completedVisits: 1,
            riskScore: "Low"
          },
          {
            phone: "9898989898",
            name: "Vikram Singh",
            totalReservations: 4,
            cancelledReservations: 1,
            noShows: 2,
            completedVisits: 1,
            riskScore: "High"
          },
          {
            phone: "9797979797",
            name: "Amit Shah",
            totalReservations: 3,
            cancelledReservations: 2,
            noShows: 0,
            completedVisits: 1,
            riskScore: "Medium"
          }
        ];
        localStorage.setItem("kesar_customer_profiles", JSON.stringify(initialCustomers));
      }

      // Seed Audit Logs if empty
      if (!localStorage.getItem("kesar_audit_logs")) {
        const initialLogs: AuditLog[] = [
          {
            id: "L1",
            bookingId: "KESAR-2026-0001",
            action: "Reservation Created & Auto-Allocated",
            actor: "System",
            notes: "Rahul Verma booked Table 1 for 2026-06-25 20:00",
            timestamp: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: "L2",
            bookingId: "KESAR-2026-0001",
            action: "Status Confirmed",
            actor: "Admin",
            notes: "Admin confirmed booking on Table 1",
            timestamp: new Date(Date.now() - 3000000).toISOString()
          },
          {
            id: "L3",
            bookingId: "KESAR-2026-0002",
            action: "Reservation Created & Auto-Allocated",
            actor: "System",
            notes: "Priya Patel booked Table 3 for 2026-06-25 20:00",
            timestamp: new Date().toISOString()
          }
        ];
        localStorage.setItem("kesar_audit_logs", JSON.stringify(initialLogs));
      }

      // Seed Waitlist if empty
      if (!localStorage.getItem("kesar_waitlist")) {
        const initialWaitlist: WaitlistEntry[] = [
          {
            id: "W1",
            name: "Sonal Mehta",
            phone: "9696969696",
            email: "sonal@example.com",
            guests: 2,
            date: "2026-06-25",
            time: "20:00",
            status: "Waiting",
            createdAt: new Date().toISOString()
          }
        ];
        localStorage.setItem("kesar_waitlist", JSON.stringify(initialWaitlist));
      }

      // Seed Menu Items if empty
      if (!localStorage.getItem("kesar_menu")) {
        localStorage.setItem("kesar_menu", JSON.stringify(DEFAULT_MENU));
      }

      // Seed Landing Content if empty
      if (!localStorage.getItem("kesar_landing_content")) {
        localStorage.setItem("kesar_landing_content", JSON.stringify(DEFAULT_LANDING_CONTENT));
      }
    }
  }

  // Tables CRUD
  getTables(): Table[] {
    if (typeof window === "undefined") return DEFAULT_TABLES;
    const raw = localStorage.getItem("kesar_tables");
    return raw ? JSON.parse(raw) : DEFAULT_TABLES;
  }

  // Reservations CRUD
  getReservations(): Reservation[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem("kesar_reservations");
    return raw ? JSON.parse(raw) : [];
  }

  getReservationById(id: string): Reservation | undefined {
    return this.getReservations().find(r => r.id === id);
  }

  insertReservation(res: Omit<Reservation, "id" | "createdAt">): Reservation {
    const list = this.getReservations();
    
    // Generate Booking ID: KESAR-YYYY-XXXX
    const year = new Date(res.date).getFullYear();
    let count = list.length + 1;
    let id = `KESAR-${year}-${String(count).padStart(4, "0")}`;
    
    // Enforce ID uniqueness
    while (list.some(r => r.id === id)) {
      count++;
      id = `KESAR-${year}-${String(count).padStart(4, "0")}`;
    }
    
    const newRecord: Reservation = {
      ...res,
      id,
      createdAt: new Date().toISOString(),
    };
    
    list.push(newRecord);
    localStorage.setItem("kesar_reservations", JSON.stringify(list));
    
    // Update Customer Profile
    this.upsertCustomerProfileOnBooking(res.phone, res.name, "create");
    
    // Audit Log
    this.insertAuditLog(id, "Reservation Created & Auto-Allocated", "System", `${res.name} requested table for ${res.date} at ${res.time}`);

    // Broadcast event
    this.broadcast("reservations", "INSERT", newRecord);
    return newRecord;
  }

  updateReservation(id: string, updates: Partial<Reservation>): Reservation | null {
    const list = this.getReservations();
    const index = list.findIndex(r => r.id === id);
    if (index === -1) return null;

    const oldRecord = list[index];
    const updatedRecord = { ...oldRecord, ...updates };
    list[index] = updatedRecord;
    localStorage.setItem("kesar_reservations", JSON.stringify(list));
    
    // Check if status changed to completed, no-show, or cancelled to update customer history
    if (updates.status && updates.status !== oldRecord.status) {
      this.upsertCustomerProfileOnBooking(
        updatedRecord.phone, 
        updatedRecord.name, 
        "statusChange", 
        updates.status,
        oldRecord.status
      );

      // Audit Log
      this.insertAuditLog(
        id, 
        `Status Changed to ${updates.status}`, 
        updates.status === "Cancelled" ? "Customer" : "Admin", 
        `Status updated from ${oldRecord.status} to ${updates.status}. ${updates.rejectionReason ? 'Reason: ' + updates.rejectionReason : ''}`
      );
    } else if (updates.changeRequestDate || updates.changeRequestTime) {
      // Audit Log for change requests
      this.insertAuditLog(
        id,
        "Change Requested by Admin",
        "Admin",
        `Admin suggested change: Date=${updates.changeRequestDate}, Time=${updates.changeRequestTime}, Table=${updates.changeRequestTableId}`
      );
    }

    // Broadcast event
    this.broadcast("reservations", "UPDATE", updatedRecord);
    return updatedRecord;
  }

  deleteReservation(id: string): boolean {
    const list = this.getReservations();
    const filtered = list.filter(r => r.id !== id);
    if (list.length === filtered.length) return false;

    const record = list.find(r => r.id === id);
    localStorage.setItem("kesar_reservations", JSON.stringify(filtered));

    if (record) {
      // Audit Log
      this.insertAuditLog(id, "Reservation Deleted Manually", "Admin", `Reservation for ${record.name} was deleted by admin.`);
      // Broadcast deletion (use UPDATE with status Cancelled to notify waitlist promotion or cancel status update)
      this.broadcast("reservations", "UPDATE", { ...record, status: "Cancelled", id });
    }
    return true;
  }

  // Customer Profiles
  getCustomerProfiles(): CustomerProfile[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem("kesar_customer_profiles");
    return raw ? JSON.parse(raw) : [];
  }

  upsertCustomerProfileOnBooking(
    phone: string, 
    name: string, 
    action: "create" | "statusChange", 
    newStatus?: ReservationStatus,
    oldStatus?: ReservationStatus
  ) {
    const profiles = this.getCustomerProfiles();
    let profile = profiles.find(p => p.phone === phone);
    
    if (!profile) {
      profile = {
        phone,
        name,
        totalReservations: 0,
        cancelledReservations: 0,
        noShows: 0,
        completedVisits: 0,
        riskScore: "Low"
      };
      profiles.push(profile);
    }

    if (action === "create") {
      profile.totalReservations += 1;
    } else if (action === "statusChange" && newStatus && oldStatus) {
      // Revert old status changes if necessary, but typically reservations move from Pending -> Confirmed -> CheckedIn / NoShow / Cancelled
      if (newStatus === "CheckedIn") {
        profile.completedVisits += 1;
      } else if (newStatus === "NoShow") {
        profile.noShows += 1;
      } else if (newStatus === "Cancelled") {
        profile.cancelledReservations += 1;
      }
      
      // If moving away from a penalty state (unlikely, but for robustness)
      if (oldStatus === "NoShow" && newStatus !== "NoShow") {
        profile.noShows = Math.max(0, profile.noShows - 1);
      }
      if (oldStatus === "Cancelled" && newStatus !== "Cancelled") {
        profile.cancelledReservations = Math.max(0, profile.cancelledReservations - 1);
      }
    }

    // Recalculate Risk Score
    // High Risk: 2+ No Shows, or 4+ Cancel/No-shows combined
    // Medium Risk: 1 No Show, or 2+ Cancelled
    const badEvents = profile.noShows + profile.cancelledReservations;
    if (profile.noShows >= 2 || badEvents >= 4) {
      profile.riskScore = "High";
    } else if (profile.noShows === 1 || profile.cancelledReservations >= 2) {
      profile.riskScore = "Medium";
    } else {
      profile.riskScore = "Low";
    }

    localStorage.setItem("kesar_customer_profiles", JSON.stringify(profiles));
  }

  // Audit Logs
  getAuditLogs(): AuditLog[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem("kesar_audit_logs");
    return raw ? JSON.parse(raw) : [];
  }

  insertAuditLog(bookingId: string, action: string, actor: "Admin" | "Customer" | "System", notes: string): AuditLog {
    const list = this.getAuditLogs();
    const newLog: AuditLog = {
      id: `L-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      bookingId,
      action,
      actor,
      notes,
      timestamp: new Date().toISOString()
    };
    list.push(newLog);
    localStorage.setItem("kesar_audit_logs", JSON.stringify(list));
    return newLog;
  }

  // Holidays
  getHolidays(): Holiday[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem("kesar_holidays");
    return raw ? JSON.parse(raw) : [];
  }

  insertHoliday(holiday: Holiday): Holiday {
    const list = this.getHolidays();
    // Prevent duplicate dates
    const filtered = list.filter(h => h.date !== holiday.date);
    filtered.push(holiday);
    localStorage.setItem("kesar_holidays", JSON.stringify(filtered));
    return holiday;
  }

  removeHoliday(date: string): boolean {
    const list = this.getHolidays();
    const filtered = list.filter(h => h.date !== date);
    localStorage.setItem("kesar_holidays", JSON.stringify(filtered));
    return true;
  }

  // Blocked Tables
  getBlockedTables(): BlockedTable[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem("kesar_blocked_tables");
    return raw ? JSON.parse(raw) : [];
  }

  insertBlockedTable(block: Omit<BlockedTable, "id">): BlockedTable {
    const list = this.getBlockedTables();
    const newBlock = {
      ...block,
      id: `B-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    };
    list.push(newBlock);
    localStorage.setItem("kesar_blocked_tables", JSON.stringify(list));

    // Audit log
    this.insertAuditLog(`TABLE-${block.tableId}`, "Table Blocked", "Admin", `Blocked table ${block.tableId} on ${block.date}. Reason: ${block.reason}`);
    
    return newBlock;
  }

  removeBlockedTable(date: string, tableId: number): boolean {
    const list = this.getBlockedTables();
    const index = list.findIndex(b => b.date === date && b.tableId === tableId);
    if (index === -1) return false;
    
    list.splice(index, 1);
    localStorage.setItem("kesar_blocked_tables", JSON.stringify(list));

    // Audit log
    this.insertAuditLog(`TABLE-${tableId}`, "Table Unblocked", "Admin", `Unblocked table ${tableId} on ${date}`);

    return true;
  }

  // Waitlist
  getWaitlist(): WaitlistEntry[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem("kesar_waitlist");
    return raw ? JSON.parse(raw) : [];
  }

  insertWaitlist(entry: Omit<WaitlistEntry, "id" | "status" | "createdAt">): WaitlistEntry {
    const list = this.getWaitlist();
    const newEntry: WaitlistEntry = {
      ...entry,
      id: `W-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      status: "Waiting",
      createdAt: new Date().toISOString()
    };
    list.push(newEntry);
    localStorage.setItem("kesar_waitlist", JSON.stringify(list));

    // Audit Log
    this.insertAuditLog(newEntry.id, "Joined Waitlist", "Customer", `${entry.name} joined waitlist for ${entry.date} at ${entry.time} (${entry.guests} guests)`);

    this.broadcast("waitlist", "INSERT", newEntry);
    return newEntry;
  }

  updateWaitlistStatus(id: string, status: "Waiting" | "Promoted" | "Cancelled"): WaitlistEntry | null {
    const list = this.getWaitlist();
    const index = list.findIndex(w => w.id === id);
    if (index === -1) return null;

    const oldRecord = list[index];
    const updatedRecord = { ...oldRecord, status };
    list[index] = updatedRecord;
    localStorage.setItem("kesar_waitlist", JSON.stringify(list));

    // Audit Log
    this.insertAuditLog(id, `Waitlist Status: ${status}`, "System", `Waitlist customer ${oldRecord.name} status updated to ${status}`);

    this.broadcast("waitlist", "UPDATE", updatedRecord);
    return updatedRecord;
  }

  removeWaitlist(id: string): boolean {
    const list = this.getWaitlist();
    const filtered = list.filter(w => w.id !== id);
    localStorage.setItem("kesar_waitlist", JSON.stringify(filtered));
    this.broadcast("waitlist", "UPDATE", { id });
    return true;
  }

  private broadcast(table: string, event: "INSERT" | "UPDATE", record: any) {
    if (this.channel) {
      this.channel.postMessage({ table, event, record });
    }
    // Also trigger listeners in the same window/tab
    const key = `${table}:${event}`;
    const wildcardKey = `${table}:*`;
    this.listeners.get(key)?.forEach(cb => cb(record));
    this.listeners.get(wildcardKey)?.forEach(cb => cb(record));
  }

  // Realtime subscription setup
  subscribe(table: string, event: "INSERT" | "UPDATE" | "*", callback: (record: any) => void): () => void {
    const key = `${table}:${event}`;
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    this.listeners.get(key)?.push(callback);

    // Return unsubscribe function
    return () => {
      const list = this.listeners.get(key);
      if (list) {
        const index = list.indexOf(callback);
        if (index !== -1) {
          list.splice(index, 1);
        }
      }
    };
  }

  // Menu items CRUD
  getMenuItems(): MenuItem[] {
    if (typeof window === "undefined") return DEFAULT_MENU;
    const data = localStorage.getItem("kesar_menu");
    return data ? JSON.parse(data) : DEFAULT_MENU;
  }

  insertMenuItem(item: Omit<MenuItem, "id">): MenuItem {
    const items = this.getMenuItems();
    const newItem: MenuItem = {
      ...item,
      id: `M-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    items.push(newItem);
    localStorage.setItem("kesar_menu", JSON.stringify(items));
    this.broadcast("menu", "INSERT", newItem);
    return newItem;
  }

  updateMenuItem(id: string, data: Partial<MenuItem>): MenuItem | null {
    const items = this.getMenuItems();
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    const updated = { ...items[idx], ...data };
    items[idx] = updated;
    localStorage.setItem("kesar_menu", JSON.stringify(items));
    this.broadcast("menu", "UPDATE", updated);
    return updated;
  }

  removeMenuItem(id: string): boolean {
    const items = this.getMenuItems();
    const filtered = items.filter((i) => i.id !== id);
    if (filtered.length === items.length) return false;
    localStorage.setItem("kesar_menu", JSON.stringify(filtered));
    this.broadcast("menu", "UPDATE", { id });
    return true;
  }

  // Landing content CMS
  getLandingContent(): LandingContent {
    if (typeof window === "undefined") return DEFAULT_LANDING_CONTENT;
    const data = localStorage.getItem("kesar_landing_content");
    return data ? JSON.parse(data) : DEFAULT_LANDING_CONTENT;
  }

  updateLandingContent(data: Partial<LandingContent>): LandingContent {
    const content = this.getLandingContent();
    const updated = { ...content, ...data };
    localStorage.setItem("kesar_landing_content", JSON.stringify(updated));
    this.broadcast("landing_content", "UPDATE", updated);
    return updated;
  }
}

// Instantiate LocalDB
export const localDB = new LocalDB();

// Unified API Wrapper supporting both Real Supabase and LocalDB
export const db = {
  getTables: async (): Promise<Table[]> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase.from("tables").select("*").order("id");
      if (!error && data) return data as Table[];
    }
    return localDB.getTables();
  },

  getReservations: async (): Promise<Reservation[]> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase.from("reservations").select("*").order("createdAt", { ascending: false });
      if (!error && data) return data as Reservation[];
    }
    return localDB.getReservations();
  },

  getReservation: async (id: string, phone?: string): Promise<Reservation | null> => {
    if (isRealSupabase && supabase) {
      let query = supabase.from("reservations").select("*").eq("id", id);
      if (phone) {
        query = query.eq("phone", phone);
      }
      const { data, error } = await query.maybeSingle();
      if (!error && data) return data as Reservation;
    }
    const res = localDB.getReservationById(id);
    if (!res) return null;
    if (phone && res.phone !== phone) return null;
    return res;
  },

  getReservationsByPhone: async (phone: string): Promise<Reservation[]> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from("reservations")
        .select("*")
        .eq("phone", phone)
        .order("createdAt", { ascending: false });
      if (!error && data) return data as Reservation[];
    }
    return localDB.getReservations().filter(r => r.phone === phone);
  },

  createReservation: async (res: Omit<Reservation, "id" | "createdAt">): Promise<Reservation> => {
    if (isRealSupabase && supabase) {
      // Fetch current count to generate Booking ID
      const { count } = await supabase.from("reservations").select("*", { count: "exact", head: true });
      const year = new Date(res.date).getFullYear();
      const currentCount = (count || 0) + 1;
      const paddedCount = String(currentCount).padStart(4, "0");
      const id = `KESAR-${year}-${paddedCount}`;

      const { data, error } = await supabase
        .from("reservations")
        .insert([{ ...res, id, createdAt: new Date().toISOString() }])
        .select()
        .single();
      if (!error && data) {
        const savedRes = data as Reservation;
        await db.upsertCustomerProfileOnBooking(savedRes.phone, savedRes.name, "create");
        await db.addAuditLog(savedRes.id, "Reservation Created & Auto-Allocated", "System", `${savedRes.name} requested table for ${savedRes.date} at ${savedRes.time}`);
        return savedRes;
      }
    }
    return localDB.insertReservation(res);
  },

  updateReservationStatus: async (
    id: string,
    status: ReservationStatus,
    tableId: number | null,
    rejectionReason?: string
  ): Promise<Reservation | null> => {
    if (isRealSupabase && supabase) {
      const oldRes = await db.getReservation(id);
      const updateData: any = { status, tableId };
      if (rejectionReason) updateData.rejectionReason = rejectionReason;
      
      const { data, error } = await supabase
        .from("reservations")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();
      if (!error && data) {
        const updatedRes = data as Reservation;
        if (oldRes && updatedRes.status !== oldRes.status) {
          await db.upsertCustomerProfileOnBooking(
            updatedRes.phone,
            updatedRes.name,
            "statusChange",
            updatedRes.status,
            oldRes.status
          );
          await db.addAuditLog(
            id,
            `Status Changed to ${status}`,
            status === "Cancelled" ? "Customer" : "Admin",
            `Status updated from ${oldRes.status} to ${status}. ${rejectionReason ? 'Reason: ' + rejectionReason : ''}`
          );
        }
        return updatedRes;
      }
    }
    return localDB.updateReservation(id, { status, tableId, rejectionReason });
  },

  updateReservation: async (id: string, updates: Partial<Reservation>): Promise<Reservation | null> => {
    if (isRealSupabase && supabase) {
      const oldRes = await db.getReservation(id);
      const { data, error } = await supabase
        .from("reservations")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (!error && data) {
        const updatedRes = data as Reservation;
        if (oldRes) {
          if (updates.status && updates.status !== oldRes.status) {
            await db.upsertCustomerProfileOnBooking(
              updatedRes.phone,
              updatedRes.name,
              "statusChange",
              updates.status,
              oldRes.status
            );
            await db.addAuditLog(
              id,
              `Status Changed to ${updates.status}`,
              updates.status === "Cancelled" ? "Customer" : "Admin",
              `Status updated from ${oldRes.status} to ${updates.status}. ${updates.rejectionReason ? 'Reason: ' + updates.rejectionReason : ''}`
            );
          } else if (updates.changeRequestDate || updates.changeRequestTime) {
            await db.addAuditLog(
              id,
              "Change Requested by Admin",
              "Admin",
              `Admin suggested change: Date=${updates.changeRequestDate}, Time=${updates.changeRequestTime}, Table=${updates.changeRequestTableId}`
            );
          }
        }
        return updatedRes;
      }
    }
    return localDB.updateReservation(id, updates);
  },

  deleteReservation: async (id: string): Promise<boolean> => {
    if (isRealSupabase && supabase) {
      const oldRes = await db.getReservation(id);
      const { error } = await supabase.from("reservations").delete().eq("id", id);
      if (!error) {
        if (oldRes) {
          await db.addAuditLog(id, "Reservation Deleted Manually", "Admin", `Reservation for ${oldRes.name} was deleted by admin.`);
        }
        return true;
      }
    }
    return localDB.deleteReservation(id);
  },

  // Customer Profiles
  getCustomerProfiles: async (): Promise<CustomerProfile[]> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase.from("customer_profiles").select("*").order("name");
      if (!error && data) return data as CustomerProfile[];
    }
    return localDB.getCustomerProfiles();
  },

  getCustomerProfile: async (phone: string): Promise<CustomerProfile | null> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase.from("customer_profiles").select("*").eq("phone", phone).maybeSingle();
      if (!error && data) return data as CustomerProfile;
    }
    return localDB.getCustomerProfiles().find(c => c.phone === phone) || null;
  },

  upsertCustomerProfileOnBooking: async (
    phone: string,
    name: string,
    action: "create" | "statusChange",
    newStatus?: ReservationStatus,
    oldStatus?: ReservationStatus
  ): Promise<CustomerProfile | null> => {
    if (isRealSupabase && supabase) {
      const { data: existingProfile, error: fetchError } = await supabase
        .from("customer_profiles")
        .select("*")
        .eq("phone", phone)
        .maybeSingle();

      let profile: CustomerProfile;
      if (fetchError || !existingProfile) {
        profile = {
          phone,
          name,
          totalReservations: 0,
          cancelledReservations: 0,
          noShows: 0,
          completedVisits: 0,
          riskScore: "Low"
        };
      } else {
        profile = existingProfile as CustomerProfile;
      }

      if (action === "create") {
        profile.totalReservations += 1;
      } else if (action === "statusChange" && newStatus && oldStatus) {
        if (newStatus === "CheckedIn") {
          profile.completedVisits += 1;
        } else if (newStatus === "NoShow") {
          profile.noShows += 1;
        } else if (newStatus === "Cancelled") {
          profile.cancelledReservations += 1;
        }
        
        if (oldStatus === "NoShow" && newStatus !== "NoShow") {
          profile.noShows = Math.max(0, profile.noShows - 1);
        }
        if (oldStatus === "Cancelled" && newStatus !== "Cancelled") {
          profile.cancelledReservations = Math.max(0, profile.cancelledReservations - 1);
        }
      }

      // Recalculate Risk Score
      const badEvents = profile.noShows + profile.cancelledReservations;
      if (profile.noShows >= 2 || badEvents >= 4) {
        profile.riskScore = "High";
      } else if (profile.noShows === 1 || profile.cancelledReservations >= 2) {
        profile.riskScore = "Medium";
      } else {
        profile.riskScore = "Low";
      }

      const { data, error } = await supabase
        .from("customer_profiles")
        .upsert([profile])
        .select()
        .single();
      if (!error && data) return data as CustomerProfile;
    }
    localDB.upsertCustomerProfileOnBooking(phone, name, action, newStatus, oldStatus);
    return null;
  },

  // Audit Logs
  getAuditLogs: async (): Promise<AuditLog[]> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase.from("audit_logs").select("*").order("timestamp", { ascending: false });
      if (!error && data) return data as AuditLog[];
    }
    return localDB.getAuditLogs().sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  addAuditLog: async (bookingId: string, action: string, actor: "Admin" | "Customer" | "System", notes: string): Promise<AuditLog> => {
    const generatedId = `L-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const timestampStr = new Date().toISOString();
    
    if (isRealSupabase && supabase) {
      const newLog = {
        id: generatedId,
        bookingId,
        action,
        actor,
        notes,
        timestamp: timestampStr
      };
      const { data, error } = await supabase
        .from("audit_logs")
        .insert([newLog])
        .select()
        .single();
      if (!error && data) return data as AuditLog;
    }
    return localDB.insertAuditLog(bookingId, action, actor, notes);
  },

  // Holidays
  getHolidays: async (): Promise<Holiday[]> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase.from("holidays").select("*").order("date");
      if (!error && data) return data as Holiday[];
    }
    return localDB.getHolidays().sort((a, b) => a.date.localeCompare(b.date));
  },

  addHoliday: async (date: string, description: string): Promise<Holiday> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from("holidays")
        .insert([{ date, description }])
        .select()
        .single();
      if (!error && data) return data as Holiday;
    }
    return localDB.insertHoliday({ date, description });
  },

  deleteHoliday: async (date: string): Promise<boolean> => {
    if (isRealSupabase && supabase) {
      const { error } = await supabase.from("holidays").delete().eq("date", date);
      if (!error) return true;
    }
    return localDB.removeHoliday(date);
  },

  // Blocked Tables
  getBlockedTables: async (): Promise<BlockedTable[]> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase.from("blocked_tables").select("*");
      if (!error && data) return data as BlockedTable[];
    }
    return localDB.getBlockedTables();
  },

  blockTable: async (date: string, tableId: number, reason: string): Promise<BlockedTable> => {
    const generatedId = `B-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from("blocked_tables")
        .insert([{ id: generatedId, date, tableId, reason }])
        .select()
        .single();
      if (!error && data) {
        const newBlock = data as BlockedTable;
        await db.addAuditLog(`TABLE-${tableId}`, "Table Blocked", "Admin", `Blocked table ${tableId} on ${date}. Reason: ${reason}`);
        return newBlock;
      }
    }
    return localDB.insertBlockedTable({ date, tableId, reason });
  },

  unblockTable: async (date: string, tableId: number): Promise<boolean> => {
    if (isRealSupabase && supabase) {
      const { error } = await supabase.from("blocked_tables").delete().eq("date", date).eq("tableId", tableId);
      if (!error) {
        await db.addAuditLog(`TABLE-${tableId}`, "Table Unblocked", "Admin", `Unblocked table ${tableId} on ${date}`);
        return true;
      }
    }
    return localDB.removeBlockedTable(date, tableId);
  },

  // Waitlist
  getWaitlist: async (): Promise<WaitlistEntry[]> => {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase.from("waitlist").select("*").order("createdAt", { ascending: false });
      if (!error && data) return data as WaitlistEntry[];
    }
    return localDB.getWaitlist().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  joinWaitlist: async (entry: Omit<WaitlistEntry, "id" | "status" | "createdAt">): Promise<WaitlistEntry> => {
    const generatedId = `W-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const timestampStr = new Date().toISOString();
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from("waitlist")
        .insert([{ ...entry, id: generatedId, status: "Waiting", createdAt: timestampStr }])
        .select()
        .single();
      if (!error && data) {
        const newEntry = data as WaitlistEntry;
        await db.addAuditLog(newEntry.id, "Joined Waitlist", "Customer", `${entry.name} joined waitlist for ${entry.date} at ${entry.time} (${entry.guests} guests)`);
        return newEntry;
      }
    }
    return localDB.insertWaitlist(entry);
  },

  updateWaitlistStatus: async (id: string, status: "Waiting" | "Promoted" | "Cancelled"): Promise<WaitlistEntry | null> => {
    if (isRealSupabase && supabase) {
      const { data: oldData } = await supabase.from("waitlist").select("name").eq("id", id).maybeSingle();
      const { data, error } = await supabase
        .from("waitlist")
        .update({ status })
        .eq("id", id)
        .select()
        .single();
      if (!error && data) {
        const updatedEntry = data as WaitlistEntry;
        const name = oldData ? oldData.name : "Customer";
        await db.addAuditLog(id, `Waitlist Status: ${status}`, "System", `Waitlist customer ${name} status updated to ${status}`);
        return updatedEntry;
      }
    }
    return localDB.updateWaitlistStatus(id, status);
  },

  deleteWaitlistEntry: async (id: string): Promise<boolean> => {
    if (isRealSupabase && supabase) {
      const { error } = await supabase.from("waitlist").delete().eq("id", id);
      if (!error) return true;
    }
    return localDB.removeWaitlist(id);
  },

  // Realtime subscription binding
  subscribeToBooking: (id: string, callback: (res: Reservation) => void): (() => void) => {
    if (isRealSupabase && supabase) {
      const channel = supabase
        .channel(`booking-changes-${id}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "reservations",
            filter: `id=eq.${id}`,
          },
          (payload) => {
            callback(payload.new as Reservation);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      // LocalDB Realtime fallback
      return localDB.subscribe("reservations", "UPDATE", (record: Reservation) => {
        if (record.id === id) {
          callback(record);
        }
      });
    }
  },

  subscribeToAllBookings: (callback: (res: Reservation, eventType: "INSERT" | "UPDATE") => void): (() => void) => {
    if (isRealSupabase && supabase) {
      const channel = supabase
        .channel("admin-bookings-changes")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "reservations" },
          (payload) => {
            callback(payload.new as Reservation, payload.eventType as "INSERT" | "UPDATE");
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      const unsubInsert = localDB.subscribe("reservations", "INSERT", (record) => callback(record, "INSERT"));
      const unsubUpdate = localDB.subscribe("reservations", "UPDATE", (record) => callback(record, "UPDATE"));
      return () => {
        unsubInsert();
        unsubUpdate();
      };
    }
  },

  subscribeToWaitlist: (callback: (entry: WaitlistEntry, eventType: "INSERT" | "UPDATE") => void): (() => void) => {
    if (isRealSupabase && supabase) {
      const channel = supabase
        .channel("admin-waitlist-changes")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "waitlist" },
          (payload) => {
            callback(payload.new as WaitlistEntry, payload.eventType as "INSERT" | "UPDATE");
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      const unsubInsert = localDB.subscribe("waitlist", "INSERT", (record) => callback(record, "INSERT"));
      const unsubUpdate = localDB.subscribe("waitlist", "UPDATE", (record) => callback(record, "UPDATE"));
      return () => {
        unsubInsert();
        unsubUpdate();
      };
    }
  },

  // Menu Items CRUD
  getMenuItems: async (): Promise<MenuItem[]> => {
    return localDB.getMenuItems();
  },

  addMenuItem: async (item: Omit<MenuItem, "id">): Promise<MenuItem> => {
    return localDB.insertMenuItem(item);
  },

  updateMenuItem: async (id: string, data: Partial<MenuItem>): Promise<MenuItem | null> => {
    return localDB.updateMenuItem(id, data);
  },

  deleteMenuItem: async (id: string): Promise<boolean> => {
    return localDB.removeMenuItem(id);
  },

  // Landing Page CMS Content
  getLandingContent: async (): Promise<LandingContent> => {
    return localDB.getLandingContent();
  },

  updateLandingContent: async (data: Partial<LandingContent>): Promise<LandingContent> => {
    return localDB.updateLandingContent(data);
  }
};
