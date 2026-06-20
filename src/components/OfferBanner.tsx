"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Leaf } from "lucide-react";
import { db, LandingContent } from "../lib/supabase";

export default function OfferBanner() {
  const [content, setContent] = useState<LandingContent | null>(null);

  const loadContent = async () => {
    const data = await db.getLandingContent();
    setContent(data);
  };

  useEffect(() => {
    loadContent();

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

  const label = content?.offerLabel ?? "Special Offer";
  const h1 = content?.offerHeadingLine1 ?? "Royal Indian Thali";
  const h2 = content?.offerHeadingLine2 ?? "Up to 20% Off";
  const desc = content?.offerDescription ?? "Indulge in our signature royal thalis featuring saffron-infused rice, traditional curries, fresh artisanal naan, and sweet kulfi.";
  
  const img1 = content?.offerImageMain ?? "/images/royal-thali.jpg";
  const img2 = content?.offerImageSecondary ?? "/images/masala-chai.jpg";
  const img3 = content?.offerImageTertiary ?? "/images/samosa.png";

  return (
    <section id="gallery" className="relative py-16 md:py-20 bg-brand-bg overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="relative bg-[#F2EDE4] rounded-[32px] md:rounded-[48px] shadow-xl border border-brand-gold/15 p-8 md:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center overflow-hidden"
        >
          {/* Subtle Decorative Leaf Drawing (Left side background) */}
          <div className="absolute left-4 bottom-4 w-28 h-28 opacity-10 text-brand-dark pointer-events-none -z-10 rotate-[-45deg]">
            <Leaf className="w-full h-full fill-current" strokeWidth={0.5} />
          </div>

          {/* Left Column: Offer details (span 5 columns on desktop) */}
          <div className="lg:col-span-5 flex flex-col space-y-6 text-left items-start z-10">
            {/* Label */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold tracking-[0.25em] text-brand-gold uppercase">
                {label}
              </span>
              <div className="w-8 h-[1px] bg-brand-gold/60" />
            </div>

            {/* Heading */}
            <div className="space-y-1">
              <h3 className="font-serif text-4xl md:text-5xl leading-tight font-medium text-brand-dark">
                {h1}
              </h3>
              <h4 className="font-serif text-3xl md:text-4xl text-brand-gold italic">
                {h2}
              </h4>
            </div>

            <p className="text-brand-text/70 text-sm md:text-base leading-relaxed font-medium max-w-sm text-left">
              {desc}
            </p>

            {/* Button */}
            <Link
              href="#menu"
              className="bg-brand-dark text-brand-bg px-8 py-3 rounded-full text-sm font-semibold hover:bg-brand-gold hover:text-brand-dark transition-all duration-300 shadow-md border border-brand-dark hover:border-brand-gold cursor-pointer"
            >
              View Offers
            </Link>
          </div>

          {/* Right Column: Collage (span 7 columns on desktop) */}
          <div className="lg:col-span-7 relative flex justify-center items-center h-[280px] md:h-[350px] w-full">
            {/* Main Rounded Image (Plate of food) */}
            <motion.div
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative w-44 h-44 md:w-60 md:h-60 rounded-full overflow-hidden shadow-2xl border-4 border-white z-10"
            >
              <Image
                src={img1}
                alt="Royal Indian Thali Feast"
                fill
                unoptimized={img1.startsWith("data:")}
                className="object-cover"
                sizes="(max-width: 768px) 176px, 240px"
              />
            </motion.div>

            {/* Top-Right Secondary Image (Chai cup) */}
            <motion.div
              initial={{ x: 20, y: -20, opacity: 0 }}
              whileInView={{ x: 0, y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="absolute top-4 right-6 md:right-16 w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden shadow-xl border-4 border-white z-20"
            >
              <Image
                src={img2}
                alt="Traditional Masala Chai"
                fill
                unoptimized={img2.startsWith("data:")}
                className="object-cover"
                sizes="(max-width: 768px) 112px, 144px"
              />
            </motion.div>

            {/* Bottom-Left Tertiary Image (Samosa/Starter) */}
            <motion.div
              initial={{ x: -20, y: 20, opacity: 0 }}
              whileInView={{ x: 0, y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="absolute bottom-4 left-6 md:left-16 w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden shadow-xl border-4 border-white z-20"
            >
              <Image
                src={img3}
                alt="Crispy Samosa Starter"
                fill
                unoptimized={img3.startsWith("data:")}
                className="object-cover"
                sizes="(max-width: 768px) 112px, 144px"
              />
            </motion.div>

            {/* Decorative Gold Rings */}
            <div className="absolute w-52 h-52 border border-brand-gold/20 rounded-full -z-10 animate-pulse duration-[8s]" />
            <div className="absolute w-72 h-72 border border-dashed border-brand-gold/10 rounded-full -z-10 animate-spin duration-[40s]" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
