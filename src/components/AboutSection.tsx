"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Leaf } from "lucide-react";
import StorytellingModal from "./StorytellingModal";
import { db, LandingContent } from "../lib/supabase";

export default function AboutSection() {
  const [isStoryOpen, setIsStoryOpen] = useState(false);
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

  const label = content?.aboutLabel ?? "Our Heritage";
  const h1 = content?.aboutHeadingLine1 ?? "A Culinary Journey";
  const h2 = content?.aboutHeadingLine2 ?? "Through India";
  const desc1 = content?.aboutDescription1 ?? "Kesar Cafe & Bistro was born from a deep love for India's rich culinary heritage. Every dish is a tribute to centuries-old recipes, crafted with passion and a modern luxury touch.";
  const desc2 = content?.aboutDescription2 ?? "From our signature saffron-infused delicacies to our slow-cooked royal curries, we aim to cultivate a warm and inviting sanctuary where heritage flavors are celebrated.";
  const signature = content?.aboutSignature ?? "Kesar Team";
  const img = content?.aboutImage ?? "/images/bistro-interior.jpg";

  return (
    <section id="about" className="relative py-20 md:py-28 overflow-hidden bg-brand-bg">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left Column: Story & Editorial text */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex flex-col space-y-6 md:space-y-8 text-left"
        >
          {/* Label */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-[0.25em] text-brand-gold uppercase">
              {label}
            </span>
            <div className="w-8 h-[1px] bg-brand-gold/60" />
          </div>

          {/* Heading */}
          <h2 className="font-serif text-4xl md:text-5xl leading-tight text-brand-dark font-medium">
            {h1} <span className="block">{h2}</span>
          </h2>

          {/* Paragraphs */}
          <div className="space-y-4 text-brand-text/80 text-sm md:text-base leading-relaxed font-medium">
            <p>{desc1}</p>
            <p className="text-brand-text/60 text-xs md:text-sm">{desc2}</p>
          </div>

          {/* Signature */}
          <div className="pt-2">
            <span className="font-script text-brand-gold text-5xl md:text-6xl font-normal tracking-wide block">
              {signature}
            </span>
          </div>

          {/* Button */}
          <div>
            <button
              onClick={() => setIsStoryOpen(true)}
              className="inline-block bg-brand-dark text-brand-bg px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-brand-gold hover:text-brand-dark transition-all duration-300 shadow-md cursor-pointer border border-brand-dark hover:border-brand-gold"
            >
              Learn More
            </button>
          </div>
        </motion.div>

        {/* Right Column: Interior Image with Organic frame */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="relative flex justify-center items-center"
        >
          {/* Gold dot pattern background */}
          <div className="absolute right-[-10px] top-[-10px] grid grid-cols-5 gap-2 opacity-35 -z-10">
            {[...Array(25)].map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-gold" />
            ))}
          </div>

          {/* Masked Interior Image */}
          <div className="relative w-full max-w-[450px] aspect-[4/3] md:aspect-square overflow-hidden shadow-2xl border-[6px] border-white organic-mask-about">
            <Image
              src={img}
              alt="Aurora Elegant Restaurant Interior"
              fill
              unoptimized={img.startsWith("data:")}
              className="object-cover hover:scale-105 transition-transform duration-700 ease-out"
              sizes="(max-width: 768px) 100vw, 450px"
            />
          </div>

          {/* Decorative Branch/Leaf sticking out from bottom right */}
          <div className="absolute bottom-[-20px] right-[-20px] md:bottom-[-30px] md:right-[-30px] w-24 h-24 md:w-32 md:h-32 text-brand-dark/30 hover:text-brand-gold/60 transition-colors duration-300 -z-10 rotate-[45deg]">
            <Leaf className="w-full h-full fill-current" strokeWidth={0.5} />
          </div>
        </motion.div>
      </div>

      <StorytellingModal isOpen={isStoryOpen} onClose={() => setIsStoryOpen(false)} />
    </section>
  );
}
