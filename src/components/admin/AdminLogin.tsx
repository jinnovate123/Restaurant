"use client";

import React from "react";
import { motion } from "framer-motion";
import { useAdmin } from "./AdminContext";

export default function AdminLogin() {
  const {
    username,
    setUsername,
    password,
    setPassword,
    loginError,
    handleLogin
  } = useAdmin();

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center py-12 px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-8 shadow-2xl space-y-6 text-center"
      >
        <div className="space-y-1">
          <span className="font-script text-2xl text-brand-gold italic block">Admin Portal</span>
          <h2 className="font-serif text-3xl font-medium text-brand-dark">Kesar Indian Bistro</h2>
          <p className="text-xs text-brand-text/75 font-bold uppercase tracking-widest">Enterprise Command Center</p>
        </div>

        {loginError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-800 text-xs font-semibold py-3 px-4 rounded-xl">
            {loginError}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-left">
          <div>
            <label className="text-xs font-bold text-brand-dark/75 uppercase tracking-widest block mb-2">Username</label>
            <input
              type="text"
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-brand-dark/75 uppercase tracking-widest block mb-2">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-brand-gold/10 rounded-full text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md border border-brand-dark hover:border-brand-gold cursor-pointer"
          >
            Log In
          </button>
        </form>

        <div className="text-xs text-brand-dark/75 font-semibold bg-white/40 p-3.5 rounded-xl border border-brand-gold/15">
          🔑 Default Login Credential:<br />
          Username: <strong className="text-brand-dark">admin</strong> &nbsp;•&nbsp; Password: <strong className="text-brand-dark">kesar2026</strong>
        </div>
      </motion.div>
    </div>
  );
}
