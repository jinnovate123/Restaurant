"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Utensils, Leaf } from "lucide-react";
import { motion } from "framer-motion";
import { db, LandingContent } from "../lib/supabase";

export default function Hero() {
  const [content, setContent] = useState<LandingContent | null>(null);

  const loadContent = async () => {
    const data = await db.getLandingContent();
    setContent(data);
  };

  useEffect(() => {
    loadContent();

    // Listen to real-time update broadcasts
    const channel = new BroadcastChannel("kesar_db_realtime");
    channel.onmessage = (event) => {
      if (event.data?.table === "landing_content") {
        loadContent();
      }
    };

    return () => {
      channel.close();
    };
  }, []);

  // Default Fallbacks
  const subLeft = content?.heroSubheadingLeft ?? "Where Indian Spices";
  const subRight = content?.heroSubheadingRight ?? "bring good people together";
  const h1 = content?.heroHeadingLine1 ?? "Delicious Traditions,";
  const h2 = content?.heroHeadingLine2 ?? "Unforgettable";
  const hScript = content?.heroHeadingScript ?? "Taste";
  const desc = content?.heroDescription ?? "From the heart of India to your plate, we serve authentic royal recipes crafted with handpicked spices and modern elegance.";
  const img = content?.heroImage ?? "/images/hero-plate.jpg";

  return (
    <section id="home" className="relative min-h-screen lg:h-screen lg:min-h-[600px] lg:max-h-[850px] pt-20 pb-12 lg:py-0 flex items-center justify-center overflow-hidden bg-brand-bg">
      {/* Decorative Background Blob */}
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[80%] rounded-full bg-brand-gold/5 blur-3xl -z-10" />
      <div className="absolute bottom-[-10%] left-[-15%] w-[45%] h-[60%] rounded-full bg-brand-dark/5 blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        {/* Left Editorial Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col text-left space-y-3.5 lg:space-y-5"
        >
          {/* Subheading */}
          <div className="flex items-center gap-1.5 md:gap-2">
            <span className="text-[10px] md:text-xs font-bold tracking-[0.25em] text-brand-gold uppercase">
              {subLeft}
            </span>
            <Leaf className="w-3 h-3 md:w-3.5 md:h-3.5 text-brand-gold shrink-0" />
            <span className="text-[10px] md:text-xs font-bold tracking-[0.25em] text-brand-gold uppercase">
              {subRight}
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[48px] xl:text-[68px] leading-[1.15] text-brand-dark font-medium">
            {h1}
            <span className="block mt-1 md:mt-2">
              {h2}{" "}
              <span className="font-script text-brand-gold text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-normal lowercase tracking-normal pl-2 inline-block transform rotate-[-3deg]">
                {hScript}
              </span>
            </span>
          </h1>

          {/* Description */}
          <p className="text-brand-text/80 text-sm sm:text-base lg:text-base xl:text-lg leading-relaxed max-w-lg font-medium">
            {desc}
          </p>

          {/* Call to Actions */}
          <div className="flex flex-wrap gap-4 items-center mt-2 lg:mt-4">
            <Link
              href="#menu"
              className="bg-brand-dark text-brand-bg px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-brand-gold hover:text-brand-dark border border-brand-dark hover:border-brand-gold shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
            >
              Explore Menu
            </Link>
            <Link
              href="#reserve"
              className="bg-transparent text-brand-dark px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-brand-dark hover:text-white border border-brand-dark/30 hover:border-brand-dark transition-all duration-300 cursor-pointer"
            >
              Book a Table
            </Link>
          </div>
        </motion.div>

        {/* Right Plate Layout with Badge & Leaves */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative flex justify-center items-center"
        >
          {/* Main Blob Background */}
          <div className="absolute w-[80%] h-[80%] rounded-full bg-brand-gold/10 -z-10 rotate-12 organic-mask-hero scale-105" />

          {/* Primary Food Image in Responsive Circle */}
          <div className="relative w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] md:w-[380px] md:h-[380px] lg:w-[380px] lg:h-[380px] xl:w-[460px] xl:h-[460px] rounded-full overflow-hidden shadow-2xl border-[8px] md:border-[10px] border-brand-bg/50">
            <Image
              src={img}
              alt="Royal Indian Curry and Saffron Plate"
              fill
              className="object-cover hover:scale-105 transition-transform duration-700 ease-out"
              priority
              unoptimized={img.startsWith("data:")}
              sizes="(max-width: 640px) 280px, (max-width: 768px) 320px, (max-width: 1024px) 380px, 460px"
            />
          </div>

          {/* Floating Premium Quality Badge */}
          <motion.div
            initial={{ rotate: -15 }}
            animate={{ rotate: 15 }}
            transition={{
              repeat: Infinity,
              repeatType: "reverse",
              duration: 4,
              ease: "easeInOut",
            }}
            className="absolute bottom-4 left-0 md:bottom-8 md:left-4 lg:bottom-10 lg:left-6 w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full bg-brand-dark border-2 border-dashed border-brand-gold/60 flex flex-col items-center justify-center shadow-xl z-20 cursor-pointer hover:border-brand-gold hover:scale-105 smooth-transition"
          >
            <div className="text-[7px] md:text-[8px] tracking-[0.25em] font-bold text-brand-gold uppercase mb-0.5 md:mb-1">
              Premium
            </div>
            <div className="w-6 h-6 md:w-8 md:h-8 rounded-full border border-brand-gold/30 flex items-center justify-center my-0.5">
              <Utensils className="w-3.5 h-3.5 md:w-4 md:h-4 text-brand-gold" />
            </div>
            <div className="text-[7px] md:text-[8px] tracking-[0.25em] font-bold text-brand-gold uppercase mt-0.5 md:mt-1">
              Quality
            </div>
          </motion.div>

          {/* Floating Leaves Decorations */}
          <div className="absolute top-10 right-4 md:right-8 opacity-80 rotate-45 transform scale-x-[-1] animate-bounce duration-[6s] -z-10">
            <Leaf className="w-6 h-6 md:w-8 md:h-8 text-brand-dark/30 fill-brand-dark/5" />
          </div>
          <div className="absolute bottom-12 right-2 md:right-10 opacity-70 rotate-[-30deg] animate-pulse duration-[5s]">
            <Leaf className="w-8 h-8 md:w-10 md:h-10 text-brand-gold/40 fill-brand-gold/5" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
