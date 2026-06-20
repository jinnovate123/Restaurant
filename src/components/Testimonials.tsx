"use client";

import Image from "next/image";
import { Star, Quote } from "lucide-react";
import { motion } from "framer-motion";
import { testimonials } from "../data/testimonials";

export default function Testimonials() {
  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <section id="experience" className="relative py-20 md:py-28 bg-brand-bg overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col items-center justify-center text-center mb-12 md:mb-16 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-[0.25em] text-brand-gold uppercase">
              What Our Guests Say
            </span>
            <div className="w-8 h-[1px] bg-brand-gold/60" />
          </div>
          <h2 className="font-serif text-4xl md:text-5xl leading-tight text-brand-dark font-medium">
            Customer Testimonials
          </h2>
        </div>

        {/* Testimonials Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {testimonials.map((item) => (
            <motion.div
              key={item.id}
              variants={cardVariants}
              className="bg-white rounded-3xl p-8 border border-brand-gold/10 shadow-lg shadow-brand-dark/5 flex flex-col justify-between relative hover:shadow-xl hover:translate-y-[-4px] smooth-transition"
            >
              {/* Quote Mark in Top-Right */}
              <Quote className="absolute top-8 right-8 w-8 h-8 text-brand-gold/20 stroke-1" />

              <div className="space-y-6">
                {/* Star rating */}
                <div className="flex items-center gap-0.5">
                  {[...Array(item.stars)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-brand-gold text-brand-gold"
                    />
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-left text-brand-text/80 text-sm md:text-base leading-relaxed italic font-medium">
                  &ldquo;{item.text}&rdquo;
                </p>
              </div>

              {/* User details */}
              <div className="flex items-center gap-4 mt-8 pt-6 border-t border-brand-gold/10">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-brand-gold/25">
                  <Image
                    src={item.avatar}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-sm font-bold text-brand-dark">
                    {item.name}
                  </span>
                  <span className="text-[11px] tracking-wide text-brand-text/50 font-bold uppercase mt-0.5">
                    {item.city}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Indicators at the bottom */}
        <div className="flex justify-center items-center gap-2 mt-12">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === 1 ? "w-6 bg-brand-gold" : "w-2 bg-brand-gold/30"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
