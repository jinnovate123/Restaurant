"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Leaf } from "lucide-react";
import ChefsModal from "./ChefsModal";
import { db, LandingContent } from "../lib/supabase";

export default function ChefSection() {
  const [isChefsOpen, setIsChefsOpen] = useState(false);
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

  const awards = [
    { title: "Best Chef", sub: "2022" },
    { title: "Culinary", sub: "Excellence" },
    { title: "Premium", sub: "Quality" },
  ];

  const label = content?.chefLabel ?? "Meet Our Chef";
  const h1 = content?.chefHeadingLine1 ?? "Crafted by Passion,";
  const h2 = content?.chefHeadingLine2 ?? "Served with Love";
  const name = content?.chefName ?? "Chef Rajeev";
  const desc = content?.chefDescription ?? "With over two decades of experience in royal Avadhi and Mughlai cuisines, Chef Rajeev brings the authentic royal flavors of India to your table. Each recipe is balanced to perfection, honoring heritage cooking techniques while incorporating modern culinary art.";
  const img = content?.chefImage ?? "/images/chef-rajeev.jpg";

  return (
    <section className="relative py-20 md:py-28 overflow-hidden bg-brand-bg">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left Column: Chef Cooking in Custom frame */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="relative flex justify-center items-center order-2 lg:order-1"
        >
          {/* Decorative Leaf on Left */}
          <div className="absolute left-[-20px] top-10 w-24 h-24 text-brand-dark/20 rotate-[-30deg] -z-10 animate-pulse duration-[7s]">
            <Leaf className="w-full h-full fill-current" strokeWidth={0.5} />
          </div>

          {/* Masked Chef Image */}
          <div className="relative w-full max-w-[450px] aspect-[4/3] md:aspect-square overflow-hidden shadow-2xl border-[6px] border-white organic-mask-chef">
            <Image
              src={img}
              alt="Chef Rajeev cooking royal Indian dish"
              fill
              unoptimized={img.startsWith("data:")}
              className="object-cover hover:scale-105 transition-transform duration-700 ease-out"
              sizes="(max-width: 768px) 100vw, 450px"
            />
          </div>
        </motion.div>

        {/* Right Column: Editorial Details */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex flex-col space-y-6 md:space-y-8 text-left order-1 lg:order-2"
        >
          {/* Label */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-[0.25em] text-brand-gold uppercase">
              {label}
            </span>
            <div className="w-8 h-[1px] bg-brand-gold/60" />
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <h2 className="font-serif text-4xl md:text-5xl leading-tight text-brand-dark font-medium">
              {h1} <span className="block">{h2}</span>
            </h2>
            <span className="font-script text-brand-gold text-5xl md:text-6xl font-normal block pl-2 tracking-wide pt-2">
              {name}
            </span>
          </div>

          {/* Description */}
          <p className="text-brand-text/80 text-sm md:text-base leading-relaxed font-medium">
            {desc}
          </p>

          {/* Awards Badges */}
          <div className="grid grid-cols-3 gap-4 pt-4 max-w-md">
            {awards.map((award, i) => (
              <div
                key={i}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white border border-brand-gold/10 shadow-sm text-center"
              >
                {/* Wreath SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.2"
                  stroke="currentColor"
                  className="w-10 h-10 text-brand-gold mb-2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m0-15a4.5 4.5 0 0 0-4.5 4.5v3M12 4.5a4.5 4.5 0 0 1 4.5 4.5v3m-9 3a4.5 4.5 0 0 0 4.5 4.5m4.5-4.5a4.5 4.5 0 0 1-4.5 4.5m-6-7.5a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0zm9 0a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0z"
                  />
                </svg>
                <div className="text-[10px] md:text-[11px] font-bold text-brand-dark uppercase tracking-wider leading-tight">
                  {award.title}
                </div>
                <div className="text-[9px] text-brand-text/60 font-semibold uppercase tracking-widest mt-0.5">
                  {award.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="pt-2">
            <button
              onClick={() => setIsChefsOpen(true)}
              className="inline-block bg-brand-dark text-brand-bg px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-brand-gold hover:text-brand-dark transition-all duration-300 shadow-md cursor-pointer border border-brand-dark hover:border-brand-gold"
            >
              Meet the Culinary Team
            </button>
          </div>
        </motion.div>
      </div>

      <ChefsModal isOpen={isChefsOpen} onClose={() => setIsChefsOpen(false)} />
    </section>
  );
}
