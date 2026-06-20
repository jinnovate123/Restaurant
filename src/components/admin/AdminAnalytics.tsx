"use client";

import React from "react";
import { Clock, CheckCircle2, Users, ShieldAlert, Calendar, TrendingUp } from "lucide-react";
import { useAdmin } from "./AdminContext";

export default function AdminAnalytics() {
  const { reservations, holidays } = useAdmin();

  // Calculations
  const pendingRequests = reservations.filter(r => r.status === "Pending");
  const confirmedReservations = reservations.filter(r => r.status === "Confirmed");
  const checkins = reservations.filter(r => r.status === "CheckedIn");
  const noshows = reservations.filter(r => r.status === "NoShow");
  const totalCount = reservations.length;

  const estimatedRevenue = (confirmedReservations.length + checkins.length) * 500; // avg guest spend
  const noShowRate = totalCount > 0 ? Math.round((noshows.length / totalCount) * 100) : 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
      <div className="bg-[#F2EDE4] p-4.5 rounded-2xl border border-brand-gold/20 shadow-sm flex flex-col justify-between">
        <Clock className="w-5 h-5 text-amber-600 mb-2" />
        <div>
          <span className="text-xs font-bold text-brand-dark/80 uppercase tracking-wider block">Pending Actions</span>
          <strong className="text-2xl font-serif text-brand-dark">{pendingRequests.length}</strong>
        </div>
      </div>

      <div className="bg-[#F2EDE4] p-4.5 rounded-2xl border border-brand-gold/20 shadow-sm flex flex-col justify-between">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 mb-2" />
        <div>
          <span className="text-xs font-bold text-brand-dark/80 uppercase tracking-wider block">Confirmed Locks</span>
          <strong className="text-2xl font-serif text-brand-dark">{confirmedReservations.length}</strong>
        </div>
      </div>

      <div className="bg-[#F2EDE4] p-4.5 rounded-2xl border border-brand-gold/20 shadow-sm flex flex-col justify-between">
        <Users className="w-5 h-5 text-blue-600 mb-2" />
        <div>
          <span className="text-xs font-bold text-brand-dark/80 uppercase tracking-wider block">Arrived Guests</span>
          <strong className="text-2xl font-serif text-brand-dark">{checkins.length}</strong>
        </div>
      </div>

      <div className="bg-[#F2EDE4] p-4.5 rounded-2xl border border-brand-gold/20 shadow-sm flex flex-col justify-between">
        <ShieldAlert className="w-5 h-5 text-red-600 mb-2" />
        <div>
          <span className="text-xs font-bold text-brand-dark/80 uppercase tracking-wider block">No Shows Rate</span>
          <strong className="text-2xl font-serif text-brand-dark">{noShowRate}%</strong>
        </div>
      </div>

      <div className="bg-[#F2EDE4] p-4.5 rounded-2xl border border-brand-gold/20 shadow-sm flex flex-col justify-between">
        <Calendar className="w-5 h-5 text-brand-gold mb-2" />
        <div>
          <span className="text-xs font-bold text-brand-dark/80 uppercase tracking-wider block">Holidays Defined</span>
          <strong className="text-2xl font-serif text-brand-dark">{holidays.length}</strong>
        </div>
      </div>

      <div className="bg-[#F2EDE4] p-4.5 rounded-2xl border border-brand-gold/20 shadow-sm flex flex-col justify-between">
        <TrendingUp className="w-5 h-5 text-emerald-700 mb-2" />
        <div>
          <span className="text-xs font-bold text-brand-dark/80 uppercase tracking-wider block">Est. Revenue</span>
          <strong className="text-2xl font-serif text-brand-dark">₹{estimatedRevenue}</strong>
        </div>
      </div>
    </div>
  );
}
