"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Award, Star, Send, Play, Pause, Volume2, VolumeX, Sparkles, MessageCircle } from "lucide-react";

interface ChefsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChefsModal({ isOpen, onClose }: ChefsModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Timeline state
  const [activeYear, setActiveYear] = useState("2002");

  // Video story states
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(15); // mock start at 15%

  // Ask Chef states
  const [askName, setAskName] = useState("");
  const [askEmail, setAskEmail] = useState("");
  const [askQuestion, setAskQuestion] = useState("");
  const [askSubmitted, setAskSubmitted] = useState(false);
  const [submittingQuestion, setSubmittingQuestion] = useState(false);

  // Recommendations state
  const [occasion, setOccasion] = useState("romantic");
  const [pairing, setPairing] = useState("");

  // Video progress simulated ticking
  useEffect(() => {
    if (!isOpen || !isPlaying) return;

    const interval = setInterval(() => {
      setVideoProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying]);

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
      document.body.style.overflow = "hidden";
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      }
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Update recommendations based on occasion selection
  useEffect(() => {
    if (occasion === "romantic") {
      setPairing("Chef Rajeev recommends: Start with crispy Paneer Tikka, followed by Saffron Royal Biryani, and finish with gold-gilded Shahi Tukda rabri. Best paired with mocktails.");
    } else if (occasion === "family") {
      setPairing("Chef Rajeev recommends: Gather around our 24-hour slow-cooked Dal Bukhara, ordered with garlic-butter naans, tandoori appetizers, and a royal sharing Thali.");
    } else {
      setPairing("Chef Rajeev recommends: Embark on a hot spice trial. Start with Clay-oven Masala Tandoor platter, paired with yellow-chili Paneer Tikka and garlic naan.");
    }
  }, [occasion]);

  const handleReserveClick = () => {
    onClose();
    setTimeout(() => {
      const element = document.getElementById("reserve");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }, 450);
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askName || !askEmail || !askQuestion) return;
    setSubmittingQuestion(true);
    setTimeout(() => {
      setSubmittingQuestion(false);
      setAskSubmitted(true);
    }, 1200);
  };

  const timelineMilestones = [
    {
      year: "2002",
      title: "Avadhi Apprenticeship",
      location: "Lucknow, India",
      desc: "Apprenticed under fifth-generation royal Khansamas. Mastered the secret ratios of Potli Masala (bouquets of spices) and the geometry of Dum-style slow breathing vessels.",
    },
    {
      year: "2009",
      title: "Chef de Cuisine",
      location: "New Delhi (5-Star Luxury)",
      desc: "Led the Mughlai kitchen of a premier Delhi sanctuary. Introduced dry-ice smoked saffron starters and modernized classical gravies for global gourmands.",
    },
    {
      year: "2015",
      title: "National Spice Craft Trophy",
      location: "Mumbai Culinary Forum",
      desc: "Awarded for exceptional contribution in reviving endangered recipes, including saffron-infused Avadhi bread and slow wood-fire lentil emulsions.",
    },
    {
      year: "2018",
      title: "Founding Kesar Bistro",
      location: "Kesar Headquarters",
      desc: "Pioneered the dream of an boutique space where royal gastronomy is cooked with absolute patience. Chef Rajeev personally curates every single spice blend.",
    },
  ];

  const chefTeam = [
    { name: "Chef Rajeev", role: "Executive Chef", desc: "Two decades mastering royal Mughlai-Avadhi kitchens.", img: "/images/chef-rajeev.jpg" },
    { name: "Chef Amit", role: "Sous Chef / Tandoor Master", desc: "Spends his days maintaining raw clay tandoor temperatures.", img: "/images/chef-amit.png" },
    { name: "Chef Priya", role: "Pastry Chef / Dessert Artisan", desc: "Expert in condensed milk reductions and edible gold decorations.", img: "/images/chef-priya.png" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 bg-[#0E120A]/98 backdrop-blur-md text-white flex flex-col overflow-hidden"
        >
          {/* Scroll Progress Indicator */}
          <div className="fixed top-0 left-0 w-full h-[3px] bg-white/10 z-50">
            <div
              className="h-full bg-brand-gold transition-all duration-75"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          </div>

          {/* Close Circular Button */}
          <div className="absolute top-6 right-6 md:right-10 z-50">
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="w-12 h-12 rounded-full bg-white/5 hover:bg-brand-gold border border-white/10 hover:border-brand-gold text-white hover:text-brand-dark flex items-center justify-center cursor-pointer transition-colors shadow-2xl"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Scroll Container */}
          <div
            ref={containerRef}
            className="flex-grow overflow-y-auto scroll-smooth snap-y"
          >
            {/* HERO SECTION */}
            <section className="relative h-screen flex items-center justify-center snap-start overflow-hidden">
              <div className="absolute inset-0">
                <Image
                  src="/images/chef-rajeev.jpg"
                  alt="Executive Chef Rajeev Plating"
                  fill
                  priority
                  className="object-cover scale-105 opacity-30 animate-ken-burns"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E120A] via-[#0E120A]/70 to-transparent" />
              </div>

              <div className="relative max-w-4xl mx-auto px-6 text-center space-y-6 z-10">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-[10px] md:text-xs font-bold tracking-[0.3em] text-brand-gold uppercase">
                    THE CULINARY MAESTRO
                  </span>
                </div>

                <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl leading-tight font-medium">
                  Chef Rajeev <span className="block font-script text-brand-gold text-3xl md:text-5xl lg:text-6xl normal-case italic mt-2">The Sanctuary Architect</span>
                </h1>

                <p className="text-xs md:text-sm tracking-widest text-white/70 uppercase max-w-md mx-auto leading-relaxed">
                  Reviving the aromatic secrets of Lucknow and the royal courts of ancient India.
                </p>

                <div className="pt-6 animate-bounce">
                  <span className="text-[9px] font-bold tracking-[0.2em] text-brand-gold uppercase block">
                    Discover Culinary Journey
                  </span>
                  <span className="text-white/40 text-xs block mt-1">↓</span>
                </div>
              </div>
            </section>

            {/* EXECUTIVE CHEF INTRODUCTION */}
            <section className="py-24 bg-[#0E120A] snap-start border-t border-white/5">
              <div className="max-w-5xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                <div className="md:col-span-7 space-y-6 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                      The Philosophy
                    </span>
                    <div className="w-8 h-[1px] bg-brand-gold/60" />
                  </div>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium leading-tight">
                    "Cooking is not chemistry, it is patient poetry."
                  </h2>
                  <div className="space-y-4 text-sm md:text-base text-white/80 leading-relaxed font-medium">
                    <p>
                      Chef Rajeev firmly believes that fine Avadhi and Mughlai culinary arts depend on the chef's state of mind. Each emulsion, lentil simmering, or dough-sealed dum biryani breathes the devotion of the hands that prepare it.
                    </p>
                    <p>
                      At Kesar Bistro, we reject modern fast-dining tricks. The black lentils simmer for twenty-four hours over wood embers; the saffron is selected thread-by-thread from high altitude fields; the spice mixes are custom-ground every morning.
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5 relative aspect-[4/5] rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                  <Image
                    src="/images/chef-rajeev.jpg"
                    alt="Chef Rajeev kitchen portrait"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </section>

            {/* INTERACTIVE CAREER TIMELINE */}
            <section className="py-24 bg-[#12160E] snap-start border-t border-white/5 relative">
              <div className="max-w-4xl mx-auto px-6 text-center space-y-12">
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                    THE MILESTONES
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    Career Timeline
                  </h2>
                </div>

                {/* Timeline Selector Buttons */}
                <div className="flex justify-center gap-4 border-b border-white/10 pb-4 max-w-md mx-auto">
                  {timelineMilestones.map((milestone) => (
                    <button
                      key={milestone.year}
                      onClick={() => setActiveYear(milestone.year)}
                      className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        activeYear === milestone.year
                          ? "bg-brand-gold text-brand-dark shadow-lg shadow-brand-gold/15"
                          : "bg-white/5 text-white/60 hover:text-white"
                      }`}
                    >
                      {milestone.year}
                    </button>
                  ))}
                </div>

                {/* Timeline Content card */}
                <div className="min-h-[220px] max-w-lg mx-auto flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {timelineMilestones.map((milestone) => {
                      if (milestone.year !== activeYear) return null;
                      return (
                        <motion.div
                          key={milestone.year}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -15 }}
                          transition={{ duration: 0.4 }}
                          className="bg-white/[0.02] border border-white/10 p-6 md:p-8 rounded-3xl space-y-3 text-left w-full hover:border-brand-gold/30 transition-all duration-300"
                        >
                          <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                            <span className="font-serif text-xl font-bold text-brand-gold">{milestone.year}</span>
                            <span className="text-[10px] text-white/40 uppercase tracking-widest font-semibold">{milestone.location}</span>
                          </div>
                          <h4 className="font-serif text-base md:text-lg font-bold text-white">
                            {milestone.title}
                          </h4>
                          <p className="text-xs md:text-sm text-white/60 leading-relaxed font-medium">
                            {milestone.desc}
                          </p>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            </section>

            {/* MEET THE CHEF TEAM */}
            <section className="py-24 bg-[#0E120A] snap-start border-t border-white/5">
              <div className="max-w-6xl mx-auto px-6 space-y-12">
                <div className="text-center space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase block">
                    THE BRIGADE
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    Meet The Chef Team
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
                  {chefTeam.map((member, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.6 }}
                      className="group flex flex-col bg-white/[0.02] border border-white/10 rounded-3xl overflow-hidden hover:border-brand-gold/30 transition-all duration-300 text-left justify-between"
                    >
                      <div className="relative aspect-square w-full overflow-hidden">
                        <Image
                          src={member.img}
                          alt={member.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-4 left-4">
                          <span className="text-[10px] text-brand-gold font-bold uppercase tracking-wider block">{member.role}</span>
                          <strong className="font-serif text-lg text-white">{member.name}</strong>
                        </div>
                      </div>
                      <div className="p-5 flex-grow">
                        <p className="text-xs text-white/60 leading-relaxed font-medium">
                          {member.desc}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* CHEF RECOMMENDATIONS SECTION */}
            <section className="py-24 bg-[#12160E] snap-start border-t border-white/5">
              <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase block">
                    OCCASION SELECTOR
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    Chef's Recommendation
                  </h2>
                </div>

                <div className="bg-white/[0.02] border border-white/10 p-6 md:p-8 rounded-3xl max-w-lg mx-auto text-left space-y-6">
                  <div>
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest block mb-2.5">Occasion / Occasion Vibe</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "romantic", label: "Romantic" },
                        { id: "family", label: "Family Feast" },
                        { id: "spice", label: "Spice Trial" },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setOccasion(item.id)}
                          className={`py-2 px-1 text-center rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer border ${
                            occasion === item.id
                              ? "bg-brand-gold border-brand-gold text-brand-dark"
                              : "bg-white/5 border-white/5 text-white/60 hover:text-white"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-brand-gold/5 border border-brand-gold/10 rounded-2xl flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] font-bold text-brand-gold uppercase tracking-wider block mb-0.5">Chef's Gastronomy Suggestion</span>
                      <p className="text-xs font-bold text-white leading-relaxed">
                        {pairing}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* AWARDS & STATS WALL */}
            <section className="py-20 bg-[#0E120A] snap-start border-t border-white/5">
              <div className="max-w-4xl mx-auto px-6 text-center space-y-10">
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                    THE RECOGNITIONS
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    Awards & Achievements
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { val: "24", unit: "Years", title: "Gastronomy Experience" },
                    { val: "3", unit: "National", title: "Culinary Gold Trophies" },
                    { val: "100%", unit: "Authentic", title: "Hand-ground spices" },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white/[0.02] border border-white/10 p-6 rounded-2xl space-y-1">
                      <strong className="font-serif text-4xl font-bold text-brand-gold block">
                        {stat.val} <span className="text-sm font-sans font-semibold text-white/60 uppercase">{stat.unit}</span>
                      </strong>
                      <span className="text-[11px] text-white/40 uppercase tracking-wider font-bold block">{stat.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* VIDEO STORIES (Simulated cooking reels) */}
            <section className="py-24 bg-[#12160E] snap-start border-t border-white/5">
              <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase block">
                    CULINARY ART IN MOTION
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    Chef Rajeev's Video Stories
                  </h2>
                </div>

                {/* Simulated luxury media player */}
                <div className="max-w-xl mx-auto aspect-video rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl relative group">
                  {/* Backdrop animated cook background simulation */}
                  <Image
                    src="/images/gourmet-plating.png"
                    alt="Plating luxury dessert simulation"
                    fill
                    className={`object-cover transition-transform duration-1000 ${
                      isPlaying ? "scale-105 blur-[2px]" : "scale-100"
                    }`}
                  />
                  <div className="absolute inset-0 bg-black/55" />

                  {/* Cooking animated overlay when playing */}
                  {isPlaying && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="w-10 h-10 rounded-full border-2 border-brand-gold border-t-transparent animate-spin mb-3" />
                      <span className="text-[10px] text-brand-gold font-bold uppercase tracking-widest animate-pulse">
                        Simulating luxury culinary playback...
                      </span>
                    </div>
                  )}

                  {/* Non-playing Center Play Button */}
                  {!isPlaying && (
                    <button
                      onClick={() => setIsPlaying(true)}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-brand-gold hover:bg-white text-brand-dark hover:text-brand-dark flex items-center justify-center transition-all cursor-pointer shadow-lg z-10"
                    >
                      <Play className="w-6 h-6 fill-current ml-1" />
                    </button>
                  )}

                  {/* Player Controls Bar */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between gap-4 z-20 opacity-90">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="text-white hover:text-brand-gold cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>

                    {/* Progress Bar slider */}
                    <div className="flex-grow h-1.5 bg-white/20 rounded-full overflow-hidden relative cursor-pointer">
                      <div
                        className="h-full bg-brand-gold transition-all duration-300"
                        style={{ width: `${videoProgress}%` }}
                      />
                    </div>

                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="text-white hover:text-brand-gold cursor-pointer"
                    >
                      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* ASK THE CHEF FORM */}
            <section className="py-24 bg-[#0E120A] snap-start border-t border-white/5">
              <div className="max-w-4xl mx-auto px-6 text-center space-y-10">
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-gold uppercase">
                    DIRECT ENGAGEMENT
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-medium">
                    Ask The Chef
                  </h2>
                  <p className="text-xs text-white/50 max-w-md mx-auto leading-relaxed">
                    Have a question regarding cooking temperatures, dietary adjustments, or the origin of our spices? Submit your query directly to Chef Rajeev.
                  </p>
                </div>

                <div className="max-w-md mx-auto">
                  <AnimatePresence mode="wait">
                    {!askSubmitted ? (
                      <motion.form
                        key="ask-form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onSubmit={handleAskSubmit}
                        className="bg-white/[0.02] border border-white/10 p-6 md:p-8 rounded-3xl text-left space-y-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[9px] font-bold text-white/40 uppercase tracking-widest block mb-2">Name</label>
                            <input
                              type="text"
                              placeholder="Full Name"
                              value={askName}
                              onChange={(e) => setAskName(e.target.value)}
                              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-white focus:outline-none focus:border-brand-gold/40 shadow-sm"
                              required
                            />
                          </div>

                          <div>
                            <label className="text-[9px] font-bold text-white/40 uppercase tracking-widest block mb-2">Email Address</label>
                            <input
                              type="email"
                              placeholder="Email Address"
                              value={askEmail}
                              onChange={(e) => setAskEmail(e.target.value)}
                              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-white focus:outline-none focus:border-brand-gold/40 shadow-sm"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[9px] font-bold text-white/40 uppercase tracking-widest block mb-2">Your Question / Inquiry</label>
                          <textarea
                            placeholder="Type your question here (e.g. Can Dal Bukhara be made vegan?)"
                            value={askQuestion}
                            onChange={(e) => setAskQuestion(e.target.value)}
                            rows={3}
                            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-xs font-semibold text-white focus:outline-none focus:border-brand-gold/40 shadow-sm resize-none"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={submittingQuestion}
                          className="w-full bg-brand-gold hover:bg-white text-brand-dark hover:text-brand-dark py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 cursor-pointer shadow-lg flex items-center justify-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          {submittingQuestion ? "Sending Question..." : "Send Question to Chef Rajeev"}
                        </button>
                      </motion.form>
                    ) : (
                      <motion.div
                        key="ask-welcome"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="bg-brand-gold/5 border border-brand-gold/20 p-8 rounded-3xl text-center space-y-4"
                      >
                        <div className="w-12 h-12 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold mx-auto">
                          <MessageCircle className="w-6 h-6" />
                        </div>
                        <h4 className="font-serif text-2xl font-semibold text-white">
                          Inquiry Dispatched!
                        </h4>
                        <p className="text-xs text-white/70 leading-relaxed font-semibold max-w-xs mx-auto">
                          Dear {askName}, Chef Rajeev has received your inquiry. A detailed culinary response will be sent to your email ({askEmail}) shortly.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </section>

            {/* ENDING SECTION */}
            <section className="py-24 bg-[#0A0907] snap-start border-t border-white/5 flex flex-col items-center justify-center">
              <div className="max-w-xl mx-auto px-6 text-center space-y-6">
                <span className="font-script text-brand-gold text-3xl block italic">Dum-style Gastronomy</span>
                <h3 className="font-serif text-2xl md:text-3xl font-medium">Taste the poetic creations of our masters.</h3>
                <p className="text-xs text-white/50 leading-relaxed font-semibold">
                  Book your table today to secure direct allocations. Meet Chef Rajeev during your dinner visit.
                </p>
                <div className="pt-2">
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
