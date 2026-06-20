"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Leaf,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  const socialLinks = [
    {
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
        </svg>
      ),
      href: "#",
    },
    {
      icon: (
        <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
        </svg>
      ),
      href: "#",
    },
    {
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      ),
      href: "#",
    },
    {
      icon: (
        <svg
          className="w-4 h-4 fill-current"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.396-5.918 1.396-5.918s-.356-.715-.356-1.777c0-1.664.962-2.907 2.159-2.907 1.018 0 1.509.765 1.509 1.68 0 1.025-.651 2.557-.988 3.978-.282 1.189.593 2.16 1.761 2.16 2.115 0 3.742-2.23 3.742-5.449 0-2.85-2.046-4.839-4.97-4.839-3.385 0-5.372 2.54-5.372 5.163 0 1.024.394 2.122.886 2.718.098.118.112.222.083.34-.09.378-.293 1.199-.333 1.36-.053.211-.174.255-.4.15-1.492-.697-2.427-2.887-2.427-4.646 0-3.784 2.748-7.259 7.925-7.259 4.161 0 7.394 2.966 7.394 6.929 0 4.135-2.607 7.462-6.225 7.462-1.215 0-2.358-.631-2.75-1.378l-.75 2.85c-.272 1.037-1.012 2.336-1.509 3.148 1.139.351 2.348.541 3.606.541 6.621 0 11.988-5.366 11.988-11.985C24.004 5.367 18.638 0 12.017 0z" />
        </svg>
      ),
      href: "#",
    },
  ];

  return (
    <footer className="relative bg-[#EAE4D8] text-brand-dark pt-16 pb-8 border-t border-brand-gold/15 overflow-hidden">
      {/* Decorative leaf drawings in the bottom right */}
      <div className="absolute right-[-20px] bottom-[-20px] w-48 h-48 opacity-[0.08] text-brand-dark pointer-events-none z-0 rotate-[15deg]">
        <Leaf className="w-full h-full fill-current" strokeWidth={0.5} />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-brand-dark/10">
        {/* Column 1: Logo & description (span 4 cols) */}
        <div className="lg:col-span-4 flex flex-col space-y-5 text-left">
          <Link href="#" className="flex items-center gap-2 group self-start">
            <Leaf className="w-5 h-5 text-brand-gold rotate-[-15deg] group-hover:rotate-[0deg] transition-transform duration-300" />
            <div className="flex flex-col">
              <span className="font-serif text-xl tracking-widest leading-none font-semibold text-brand-dark uppercase">
                Kesar
              </span>
              <span className="text-[8px] tracking-[0.25em] font-sans uppercase font-bold text-brand-gold -mt-0.5">
                Indian Bistro
              </span>
            </div>
          </Link>
          <p className="text-brand-text/75 text-sm leading-relaxed max-w-xs font-medium">
            Authentic spices, royal hospitality, and unforgettable experiences. Savor the
            art of luxury Indian dining with us.
          </p>
          {/* Socials */}
          <div className="flex items-center gap-3">
            {socialLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.href}
                className="w-8 h-8 rounded-full border border-brand-dark/20 text-brand-dark hover:text-brand-gold hover:border-brand-gold flex items-center justify-center smooth-transition hover:scale-105"
              >
                {link.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Column 2: Explore links (span 2 cols) */}
        <div className="lg:col-span-2 flex flex-col space-y-4 text-left">
          <h4 className="text-[11px] font-extrabold tracking-[0.2em] text-brand-gold uppercase">
            Explore
          </h4>
          <ul className="space-y-2.5 text-sm font-medium text-brand-text/80">
            {["Home", "About Us", "Menu", "Gallery", "Contact"].map((link) => (
              <li key={link}>
                <Link href="#" className="hover:text-brand-gold smooth-transition">
                  {link}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Information (span 2 cols) */}
        <div className="lg:col-span-2 flex flex-col space-y-4 text-left">
          <h4 className="text-[11px] font-extrabold tracking-[0.2em] text-brand-gold uppercase">
            Information
          </h4>
          <ul className="space-y-2.5 text-sm font-medium text-brand-text/80">
            {[
              "Reservation",
              "Private Dining",
              "Events & Catering",
              "Blog",
              "Careers",
            ].map((link) => (
              <li key={link}>
                <Link href="#" className="hover:text-brand-gold smooth-transition">
                  {link}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Opening Hours (span 2 cols) */}
        <div className="lg:col-span-2 flex flex-col space-y-4 text-left">
          <h4 className="text-[11px] font-extrabold tracking-[0.2em] text-brand-gold uppercase">
            Opening Hours
          </h4>
          <div className="space-y-3 text-xs md:text-sm font-semibold text-brand-text/80">
            <div>
              <span className="block text-brand-dark font-extrabold">Mon - Fri</span>
              <span className="text-brand-text/65 font-medium">10:00 AM - 11:00 PM</span>
            </div>
            <div>
              <span className="block text-brand-dark font-extrabold">Sat - Sun</span>
              <span className="text-brand-text/65 font-medium">9:00 AM - 12:00 AM</span>
            </div>
          </div>
        </div>

        {/* Column 5: Newsletter (span 2 cols) */}
        <div className="lg:col-span-2 flex flex-col space-y-4 text-left">
          <h4 className="text-[11px] font-extrabold tracking-[0.2em] text-brand-gold uppercase">
            Newsletter
          </h4>
          <p className="text-brand-text/75 text-xs md:text-sm font-medium leading-relaxed">
            Subscribe to get special offers and updates.
          </p>

          <AnimatePresence mode="wait">
            {!subscribed ? (
              <motion.form
                key="newsletter-form"
                onSubmit={handleSubscribe}
                className="relative mt-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white pl-4 pr-10 py-2.5 rounded-full border border-brand-gold/10 text-xs font-semibold focus:outline-none focus:border-brand-gold/40 shadow-sm"
                  required
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-full bg-brand-dark text-brand-bg hover:bg-brand-gold hover:text-brand-dark smooth-transition cursor-pointer"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="w-3 h-3" />
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="newsletter-success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1.5 text-xs text-brand-dark font-semibold mt-2 py-2"
              >
                <CheckCircle2 className="w-4 h-4 text-brand-gold" />
                <span>Subscribed!</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Bottom Row */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold tracking-wider text-brand-text/60">
        <span>&copy; 2026 Kesar Indian Bistro. All rights reserved.</span>
        <div className="flex items-center gap-6">
          <Link href="#" className="hover:text-brand-dark smooth-transition">
            Privacy Policy
          </Link>
          <Link href="#" className="hover:text-brand-dark smooth-transition">
            Terms & Conditions
          </Link>
        </div>
      </div>
    </footer>
  );
}
