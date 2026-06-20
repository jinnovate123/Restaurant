"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { X, Award, Sparkles, BookOpen, Compass, ChevronRight, Star, Heart } from "lucide-react";

interface StorytellingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StorytellingModal({ isOpen, onClose }: StorytellingModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Track scroll progress inside the modal
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      const progress = scrollTop / (scrollHeight - clientHeight);
      setScrollProgress(isNaN(progress) ? 0 : progress);
    };

    const container = containerRef.current;
    if (isOpen && container) {
      container.addEventListener("scroll", handleScroll);
      // Disable body scroll when modal is open
      document.body.style.overflow = "hidden";
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      }
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const handleReserveClick = () => {
    onClose();
    setTimeout(() => {
      const element = document.getElementById("reserve");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }, 450);
  };

  const timelineEvents = [
    {
      year: "2004",
      title: "Avadhi Archives & Roots",
      desc: "Chef Rajeev begins a multi-year journey through Lucknow, New Delhi, and old royal archives to gather centuries-old spice ratios and slow-cooking techniques.",
    },
    {
      year: "2012",
      title: "The Saffron Seed Pop-Up",
      desc: "A series of exclusive, invite-only luxury dining pop-ups are launched in New Delhi. Royal recipes are matched with premium hospitality concepts for the first time.",
    },
    {
      year: "2018",
      title: "Opening of Kesar Bistro",
      desc: "Kesar Bistro opens its physical sanctuary in a restored heritage space, presenting fine Avadhi-Mughlai gastronomy under custom-crafted brass chandeliers.",
    },
    {
      year: "2023",
      title: "Michelin Guide Recognition",
      desc: "Kesar Bistro is officially listed in prestigious gourmet guides, highlighting our slow-cooked 24-hour Dal Bukhara and saffron-infused breads.",
    },
    {
      year: "2026",
      title: "Gourmet Command Center",
      desc: "Introducing live smart table allocation and no-show protection to elevate reservation luxury and secure seamless experiences for every guest.",
    },
  ];

  const signatureDishes = [
    {
      name: "Saffron Royal Biryani",
      desc: "Fine basmati rice layered with spiced meat, saffron-infused milk, and vetiver water, cooked under a sealed dough lid (Pardah).",
      image: "/images/saffron-biryani.jpg",
      tag: "Royal Signature",
    },
    {
      name: "Dal Bukhara",
      desc: "Whole black lentils slow-cooked over wood embers for 24 hours, finished with churned white butter and vine-ripened tomatoes.",
      image: "/images/dal-bukhara.png",
      tag: "Legendary Slow Cook",
    },
    {
      name: "Shahi Tukda",
      desc: "Ghee-crisped artisan bread soaked in saffron syrup, layered with thick condensed rabri, and garnished with premium almonds and silver leaf.",
      image: "/images/shahi-tukda.jpg",
      tag: "Sweet Symphony",
    },
    {
      name: "Tandoori Paneer Tikka",
      desc: "Organic paneer cubes marinated in hand-ground yellow chili paste and hung curd, charred to perfection in a clay tandoor.",
      image: "/images/paneer-tikka.jpg",
      tag: "Wood-Fired Masterpiece",
    },
  ];

  const galleryImages = [
    { src: "/images/luxury-dining.png", title: "Royal Candlelit Setup", desc: "Crafting atmospheric fine dining tables" },
    { src: "/images/gourmet-plating.png", title: "Artisan Plating Craft", desc: "Applying gold leaf and fresh saffron" },
    { src: "/images/bistro-interior.jpg", title: "Bistro Sanctuary", desc: "Warm ambient spaces under arched wood" },
    { src: "/images/chef-rajeev.jpg", title: "Chef Rajeev in Action", desc: "Nurturing recipes passed down through generations" },
  ];

  const awardsList = [
    { title: "Culinary Heritage Award", org: "National Gastronomy Council", year: "2022" },
    { title: "Michelin Guide Recommendation", org: "International Restaurant Guide", year: "2025" },
    { title: "Saffron Excellence Trophy", org: "Fine Dine Association", year: "2024" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 bg-[#0F0D0A] text-white flex flex-col overflow-hidden"
        >
          {/* Scroll Progress Bar */}
          <div className="fixed top-0 left-0 w-full h-[3px] bg-white/10 z-50">
            <div
              className="h-full bg-brand-gold transition-all duration-75"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          </div>

          {/* Close Header */}
          <div className="absolute top-6 right-6 md:right-10 z-50">
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="w-12 h-12 rounded-full bg-white/5 hover:bg-brand-gold border border-white/10 hover:border-brand-gold text-white hover:text-brand-dark flex items-center justify-center cursor-pointer transition-colors shadow-2xl backdrop-blur-md"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Modal Container */}
          <div
            ref={containerRef}
            className="flex-grow overflow-y-auto scroll-smooth snap-y"
          >
            {/* HERO SECTION */}
            <section className="relative h-screen flex items-center justify-center snap-start overflow-hidden">
              <div className="absolute inset-0">
                <Image
                  src="/images/bistro-interior.jpg"
                  alt="Kesar Bistro Luxury Interior"
                  fill
                  priority
                  className="object-cover scale-105 animate-ken-burns opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F0D0A] via-[#0F0D0A]/60 to-transparent" />
              </div>

              <div className="relative max-w-4xl mx-auto px-6 text-center space-y-6 md:space-y-8 z-10">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  className="flex items-center justify-center gap-2"
                >
                  <span className="text-[10px] md:text-xs font-bold tracking-[0.3em] text-brand-gold uppercase">
                    ESTABLISHED 2018
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.9 }}
                  className="font-serif text-5xl md:text-7xl lg:text-8xl leading-tight font-medium"
                >
                  The Golden Legacy <span className="block font-script text-brand-gold text-4xl md:text-6xl lg:text-7xl normal-case italic mt-3">of Kesar</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.8 }}
                  className="text-xs md:text-sm tracking-widest text-white/70 uppercase max-w-lg mx-auto leading-relaxed"
                >
                  Embark on a luxury sensory journey honoring the royal heritage of Avadhi & Mughlai cuisines.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 0.8 }}
                  className="pt-6 animate-bounce"
                >
                  <span className="text-[9px] font-bold tracking-[0.2em] text-brand-gold uppercase block">
                    Scroll Down To Read
                  </span>
                  <span className="text-white/40 text-xs block mt-1">↓</span>
                </motion.div>
              </div>
            </section>

            {/* RESTAURANT STORY */}
            <section className="relative py-24 md:py-32 bg-[#0F0D0A] snap-start border-t border-white/5">
              <div className="max-w-5xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                <div className="md:col-span-7 space-y-6 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                      The Sanctuary of Taste
                    </span>
                    <div className="w-8 h-[1px] bg-brand-gold/60" />
                  </div>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium leading-tight">
                    Where Saffron represents culinary royalty.
                  </h2>
                  <div className="space-y-4 text-sm md:text-base text-white/80 leading-relaxed font-medium">
                    <p>
                      <span className="text-4xl font-serif text-brand-gold float-left mr-2 font-bold leading-[0.8] mt-1">K</span>
                      esar means Saffron—the most precious spice in the world. Historically reserved for kings, emperors, and high-altitude sanctuaries, saffron brings a beautiful golden glow, delicate fragrance, and subtle warmth to every recipe it touches.
                    </p>
                    <p>
                      Our founders envisioned a culinary escape where slow-cooking is treated as an art. In an era of instant indulgence, Kesar remains a sanctuary dedicated to the patient perfection of wood fire cooking, clay tandoors, and hand-ground spices.
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5 relative aspect-square rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  <Image
                    src="/images/gourmet-plating.png"
                    alt="Artisan culinary plating closeup"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>
              </div>
            </section>

            {/* HERITAGE TIMELINE */}
            <section className="py-24 md:py-32 bg-[#14120F] snap-start border-t border-white/5 relative">
              <div className="max-w-4xl mx-auto px-6 text-center space-y-12">
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                    Our Historic Milestones
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    The Heritage Timeline
                  </h2>
                </div>

                <div className="relative pt-10 text-left">
                  {/* Central Line */}
                  <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[1px] bg-brand-gold/20 -translate-x-1/2" />

                  {/* Events */}
                  <div className="space-y-16">
                    {timelineEvents.map((event, idx) => (
                      <div key={idx} className="relative flex flex-col md:flex-row md:items-center">
                        {/* Dot on Center Line */}
                        <div className="absolute left-4 md:left-1/2 w-3.5 h-3.5 rounded-full bg-brand-gold border-[3px] border-[#14120F] -translate-x-1/2 z-10 shadow shadow-brand-gold/50" />

                        {/* Event Card */}
                        <div className={`pl-12 md:pl-0 md:w-1/2 ${idx % 2 === 0 ? "md:pr-12 md:text-right" : "md:pl-12 md:order-2"}`}>
                          <motion.div
                            initial={{ opacity: 0, x: idx % 2 === 0 ? -30 : 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 0.6 }}
                            className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-2 hover:border-brand-gold/30 transition-all duration-300"
                          >
                            <span className="font-serif text-xl md:text-2xl font-bold text-brand-gold block">
                              {event.year}
                            </span>
                            <h4 className="font-serif text-base md:text-lg font-medium text-white">
                              {event.title}
                            </h4>
                            <p className="text-xs text-white/60 leading-relaxed font-medium">
                              {event.desc}
                            </p>
                          </motion.div>
                        </div>

                        {/* Spacer for MD screens to align properly */}
                        <div className="hidden md:block md:w-1/2" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* AWARDS & RECOGNITION */}
            <section className="py-20 md:py-24 bg-[#0F0D0A] snap-start border-t border-white/5">
              <div className="max-w-4xl mx-auto px-6 text-center space-y-10">
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                    Industry Acclaim
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    Awards & Recognition
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                  {awardsList.map((award, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.6 }}
                      className="flex flex-col items-center justify-center p-6 bg-white/[0.03] border border-white/10 rounded-2xl hover:border-brand-gold/40 transition-all duration-300 text-center space-y-3"
                    >
                      <div className="w-12 h-12 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold">
                        <Award className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-bold text-brand-gold font-serif">{award.year}</span>
                      <h4 className="font-serif text-sm font-semibold text-white leading-snug">
                        {award.title}
                      </h4>
                      <p className="text-[10px] text-white/40 uppercase tracking-wider font-semibold">
                        {award.org}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* SIGNATURE DISHES */}
            <section className="py-24 md:py-32 bg-[#14120F] snap-snap snap-start border-t border-white/5 overflow-hidden">
              <div className="max-w-6xl mx-auto px-6 space-y-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="space-y-2 text-left">
                    <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                      Culinary Jewels
                    </span>
                    <h2 className="font-serif text-3xl md:text-5xl font-medium">
                      Our Signature Dishes
                    </h2>
                  </div>
                  <p className="text-xs md:text-sm text-white/50 max-w-sm text-left leading-relaxed">
                    A curated selection of our most beloved dishes, representing traditional recipes prepared with precision.
                  </p>
                </div>

                {/* Horizontal Scroll Showcase */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
                  {signatureDishes.map((dish, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 35 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.6 }}
                      className="group relative flex flex-col bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden hover:border-brand-gold/40 transition-all duration-300"
                    >
                      <div className="relative aspect-video w-full overflow-hidden">
                        <Image
                          src={dish.image}
                          alt={dish.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        <span className="absolute top-3 left-3 bg-brand-dark/80 text-brand-gold text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                          {dish.tag}
                        </span>
                      </div>
                      <div className="p-5 flex-grow flex flex-col justify-between space-y-3 text-left">
                        <h4 className="font-serif text-base font-bold text-white group-hover:text-brand-gold transition-colors">
                          {dish.name}
                        </h4>
                        <p className="text-xs text-white/60 leading-relaxed font-medium flex-grow">
                          {dish.desc}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* MEET THE CHEFS */}
            <section className="py-24 md:py-32 bg-[#0F0D0A] snap-start border-t border-white/5">
              <div className="max-w-5xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                <div className="md:col-span-5 relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  <Image
                    src="/images/chef-rajeev.jpg"
                    alt="Chef Rajeev plating royal Indian dishes"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-5 left-5 text-left">
                    <span className="text-xs font-bold text-brand-gold uppercase tracking-wider block">Master Chef</span>
                    <strong className="font-serif text-lg text-white">Chef Rajeev</strong>
                  </div>
                </div>

                <div className="md:col-span-7 space-y-6 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                      The Custodians of Flavor
                    </span>
                    <div className="w-8 h-[1px] bg-brand-gold/60" />
                  </div>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium leading-tight">
                    Meet Our Culinary Artisans
                  </h2>
                  <div className="space-y-4 text-sm md:text-base text-white/70 leading-relaxed font-medium">
                    <p>
                      Chef Rajeev leads a brigade of ten highly trained culinary artists, each specializing in distinct aspects of traditional cookery—from clay tandoor management to the intricate art of kneading saffron-infused breads.
                    </p>
                    <p>
                      We believe a recipe is only as good as the hands that craft it. Our chefs treat every plate as a personal invitation, blending rigorous classic methods with fresh local ingredients to preserve the authentic soul of Indian gastronomy.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* GALLERY SECTION */}
            <section className="py-24 md:py-32 bg-[#14120F] snap-start border-t border-white/5">
              <div className="max-w-5xl mx-auto px-6 text-center space-y-12">
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                    Visual Story
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    Behind the Scenes Gallery
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {galleryImages.map((img, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.98 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 shadow-lg cursor-pointer"
                    >
                      <Image
                        src={img.src}
                        alt={img.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6 text-left">
                        <div className="space-y-1">
                          <h4 className="font-serif text-base font-bold text-brand-gold">
                            {img.title}
                          </h4>
                          <p className="text-xs text-white/80 font-medium">
                            {img.desc}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* CTA SECTION */}
            <section className="relative py-28 md:py-36 bg-[#0F0D0A] snap-start border-t border-white/5 overflow-hidden flex items-center justify-center">
              {/* Subtle background circles for premium luxury layout */}
              <div className="absolute w-[400px] h-[400px] rounded-full border border-white/[0.02] -top-1/4 -left-1/4 pointer-events-none" />
              <div className="absolute w-[400px] h-[400px] rounded-full border border-white/[0.02] -bottom-1/4 -right-1/4 pointer-events-none" />

              <div className="relative max-w-2xl mx-auto px-6 text-center space-y-6 md:space-y-8 z-10">
                <span className="font-script text-brand-gold text-4xl md:text-5xl block italic">
                  A Royal Dinner Awaits
                </span>
                <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl font-medium leading-none">
                  The sanctuary of taste awaits you.
                </h2>
                <p className="text-xs md:text-sm text-white/60 tracking-wider max-w-md mx-auto leading-relaxed">
                  Join us at Kesar Indian Bistro to experience fine dining that honors centuries of culinary devotion.
                </p>
                <div className="pt-4">
                  <button
                    onClick={handleReserveClick}
                    className="bg-brand-gold hover:bg-white text-brand-dark hover:text-brand-dark px-10 py-4 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 cursor-pointer shadow-lg hover:shadow-brand-gold/25"
                  >
                    Reserve Your Table
                  </button>
                </div>
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
