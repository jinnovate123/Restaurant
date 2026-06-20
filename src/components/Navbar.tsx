"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Leaf } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const navLinks = [
    { name: "Home", id: "home", href: "#" },
    { name: "Menu", id: "menu", href: "#menu" },
    { name: "About Us", id: "about", href: "#about" },
    { name: "Experience", id: "experience", href: "#experience" },
    { name: "Gallery", id: "gallery", href: "#gallery" },
    { name: "Contact", id: "contact", href: "#contact" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      // Sticky header scroll logic
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      // Scroll Spy logic to detect active section
      const sections = ["home", "menu", "about", "experience", "gallery", "contact"];
      const scrollPosition = window.scrollY + 160; // Offset for navbar and viewport top

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Trigger once on mount
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-brand-bg/95 backdrop-blur-md border-b border-brand-gold/10 py-3 shadow-md shadow-brand-dark/5"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          {/* Logo Section */}
          <Link href="#" className="flex items-center gap-2 group">
            <Leaf className="w-6 h-6 text-brand-gold fill-brand-gold/10 rotate-[-15deg] group-hover:rotate-[0deg] transition-transform duration-300" />
            <div className="flex flex-col">
              <span className="font-serif text-2xl tracking-widest leading-none font-semibold text-brand-dark uppercase">
                Kesar
              </span>
              <span className="text-[9px] tracking-[0.25em] font-sans uppercase font-bold text-brand-gold -mt-0.5">
                Indian Bistro
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setActiveSection(link.id)}
                className={`relative text-sm tracking-wide font-medium smooth-transition py-1 ${
                  activeSection === link.id
                    ? "text-brand-gold font-bold"
                    : "text-brand-dark hover:text-brand-gold"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Action Button & Hamburger */}
          <div className="flex items-center gap-4">
            <Link
              href="#reserve"
              className="hidden sm:inline-block bg-brand-dark text-brand-bg px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-gold hover:text-brand-dark shadow-sm border border-brand-dark hover:border-brand-gold transition-all duration-300 ease-in-out cursor-pointer"
            >
              Book a Table
            </Link>

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 text-brand-dark hover:text-brand-gold focus:outline-none"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="absolute right-0 top-0 bottom-0 w-4/5 max-w-sm bg-brand-bg p-8 shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-brand-gold" />
                  <div className="flex flex-col">
                    <span className="font-serif text-xl tracking-wider font-semibold text-brand-dark uppercase">
                      Kesar
                    </span>
                    <span className="text-[8px] tracking-wider uppercase font-bold text-brand-gold">
                      Indian Bistro
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 hover:text-brand-gold text-brand-dark focus:outline-none"
                  aria-label="Close menu"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex flex-col gap-6 my-auto text-lg">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setActiveSection(link.id);
                    }}
                    className={`font-serif tracking-wide border-b border-brand-dark/5 pb-2 ${
                      activeSection === link.id ? "text-brand-gold font-bold" : "text-brand-dark"
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              <div className="mt-auto pt-6 border-t border-brand-gold/10">
                <Link
                  href="#reserve"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center bg-brand-dark text-brand-bg px-6 py-3 rounded-full font-serif text-md hover:bg-brand-gold hover:text-brand-dark smooth-transition"
                >
                  Book a Table
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
