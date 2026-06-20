"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { menuItems as fallbackMenu } from "../data/menu";
import { db, MenuItem } from "../lib/supabase";

export default function MenuCarousel() {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [cardWidth, setCardWidth] = useState(330);
  const containerRef = useRef<HTMLDivElement>(null);
  const inactivityTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Dynamic menu items from database
  const [items, setItems] = useState<MenuItem[]>(fallbackMenu);

  const loadMenu = async () => {
    const data = await db.getMenuItems();
    if (data && data.length > 0) {
      setItems(data);
    }
  };

  useEffect(() => {
    loadMenu();

    const channel = new BroadcastChannel("kesar_db_realtime");
    channel.onmessage = (event) => {
      if (event.data?.table === "menu") {
        loadMenu();
      }
    };

    return () => {
      channel.close();
    };
  }, []);

  const N = items.length;
  // Duplicate menu items to allow seamless forward infinite looping
  const infiniteItems = [...items, ...items];

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Measure card width dynamically for responsive translations
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const card = containerRef.current.querySelector(".card-item");
        if (card) {
          const width = card.getBoundingClientRect().width;
          if (width > 0) {
            setCardWidth(width);
          }
        }
      }
    };

    handleResize();
    const timer = setTimeout(handleResize, 150);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer);
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
    };
  }, [items]); // Re-run measurement if items list updates

  // Auto-scroll loop (runs continuously when not paused by interaction)
  useEffect(() => {
    if (isPaused || N === 0) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => prev + 1);
    }, 4000); // Transition every 4 seconds

    return () => clearInterval(interval);
  }, [isPaused, N]);

  const handleAnimationComplete = () => {
    // When we animate to the first duplicated item (index N),
    // we instantly jump back to index 0.
    if (activeIndex >= N) {
      setIsResetting(true);
      setActiveIndex(0);
    }
  };

  useEffect(() => {
    if (isResetting) {
      const timer = setTimeout(() => {
        setIsResetting(false);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isResetting]);

  const handleIndicatorClick = (idx: number) => {
    setIsResetting(false);
    setActiveIndex(idx);
    setIsPaused(true);

    // Clear any existing inactivity timeout
    if (inactivityTimeoutRef.current) {
      clearTimeout(inactivityTimeoutRef.current);
    }

    // Resume auto-scroll after a period of user inactivity (5 seconds)
    inactivityTimeoutRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 5000);
  };

  // 24 is gap-6 (1.5rem = 24px)
  const xTranslation = -activeIndex * (cardWidth + 24);

  const transitionConfig = isResetting
    ? { type: "tween" as const, duration: 0 }
    : { type: "spring" as const, stiffness: 85, damping: 18, mass: 0.9 };

  return (
    <section id="menu" className="relative py-24 md:py-32 bg-brand-bg overflow-hidden">
      {/* Decorative background text */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-[12vw] text-brand-dark/[0.02] tracking-[0.1em] pointer-events-none select-none font-bold uppercase z-0">
        Signature
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col items-center justify-center text-center mb-16 md:mb-20 space-y-3">
          <span className="font-script text-3xl md:text-4xl text-brand-gold italic block animate-pulse duration-[4s]">
            Taste of Royalty
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-[0.25em] text-brand-gold uppercase">
              Chef's Specialities
            </span>
            <div className="w-8 h-[1px] bg-brand-gold/60" />
            <span className="text-[11px] font-bold tracking-[0.25em] text-brand-gold uppercase">
              Chef's Recommendations
            </span>
          </div>
        </div>

        {/* Carousel Tracks */}
        {N > 0 && (
          <div className="relative overflow-visible -mx-6 px-6">
            <motion.div
              ref={containerRef}
              animate={{ x: xTranslation }}
              transition={transitionConfig}
              onAnimationComplete={handleAnimationComplete}
              className="flex gap-6 cursor-grab active:cursor-grabbing w-max pr-[50vw]"
            >
              {infiniteItems.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="card-item w-[280px] sm:w-[320px] md:w-[330px] bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 overflow-hidden shadow-lg group hover:border-brand-gold/30 hover:shadow-xl transition-all duration-500 flex flex-col justify-between shrink-0 select-none text-left"
                >
                  <div>
                    {/* Dish Photo */}
                    <div className="relative w-full aspect-[4/3] overflow-hidden bg-brand-dark/10">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      {item.tag && (
                        <span className="absolute top-4 left-4 bg-brand-dark border border-brand-gold text-brand-bg text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full z-10">
                          {item.tag}
                        </span>
                      )}
                      <span className="absolute top-4 right-4 bg-white/10 backdrop-blur-md border border-white/20 text-brand-dark text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded z-10 flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? "bg-emerald-500" : "bg-red-500"}`} />
                        {item.isVeg ? "Veg" : "Non-Veg"}
                      </span>
                    </div>

                    {/* Content Details */}
                    <div className="p-6 md:p-7 space-y-3">
                      <div className="flex justify-between items-start gap-4">
                        <h4 className="font-serif text-lg md:text-xl font-bold text-brand-dark leading-tight group-hover:text-brand-gold transition-colors">
                          {item.title}
                        </h4>
                        <strong className="text-base md:text-lg text-brand-gold font-bold shrink-0">
                          ₹{item.price}
                        </strong>
                      </div>
                      <p className="text-xs md:text-sm text-brand-text/85 leading-relaxed font-semibold">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-6 pb-6 pt-0 flex justify-between items-center mt-auto">
                    <button
                      onClick={() => toggleFavorite(item.id)}
                      className="text-brand-dark/40 hover:text-red-600 transition-colors p-1.5 bg-white/40 hover:bg-white rounded-full border border-brand-gold/10 cursor-pointer shadow-sm"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          favorites[item.id] ? "fill-red-600 text-red-600 animate-pulse" : "fill-none"
                        }`}
                      />
                    </button>
                    <Link
                      href="#reserve"
                      className="bg-brand-dark text-brand-bg hover:bg-brand-gold hover:text-brand-dark text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full border border-brand-dark hover:border-brand-gold shadow transition-all duration-300 cursor-pointer"
                    >
                      Book Table
                    </Link>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        )}

        {/* Custom Slide Indicators (Gold lines) */}
        {N > 0 && (
          <div className="flex justify-center items-center gap-2.5 mt-10 md:mt-14">
            {items.map((_, idx) => (
              <button
                key={idx}
                onClick={() => handleIndicatorClick(idx)}
                className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                  activeIndex % N === idx ? "w-10 bg-brand-gold" : "w-3 bg-brand-gold/20 hover:bg-brand-gold/45"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
