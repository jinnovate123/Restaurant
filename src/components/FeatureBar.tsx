"use client";

import { motion } from "framer-motion";

export default function FeatureBar() {
  const features = [
    {
      title: "Authentic Spices",
      description: "Locally sourced, handpicked spices",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1"
          stroke="currentColor"
          className="w-8 h-8 text-brand-gold"
        >
          {/* Leaf / sprout bowl icon */}
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3v18M12 3a9 9 0 0 1 9 9M12 3a9 9 0 0 0-9 9M3 12a9 9 0 0 0 9 9M21 12a9 9 0 0 1-9 9M9 9a3 3 0 0 1 6 0M8 12a4 4 0 0 1 8 0"
          />
        </svg>
      ),
    },
    {
      title: "Heritage Cooking",
      description: "Decades of heritage culinary skills",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1"
          stroke="currentColor"
          className="w-8 h-8 text-brand-gold"
        >
          {/* Chef Hat outline */}
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 16v-1c0-2 2-3 4-3h4c2 0 4 1 4 3v1M5 16h14a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 12c2.5 0 4.5-2 4.5-4.5S14.5 3 12 3 7.5 5 7.5 7.5 9.5 12 12 12z"
          />
        </svg>
      ),
    },
    {
      title: "Royal Ambience",
      description: "A warm dining setup fit for royalty",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1"
          stroke="currentColor"
          className="w-8 h-8 text-brand-gold"
        >
          {/* Serving cloche dome icon */}
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 19h18M12 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 6a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z"
          />
        </svg>
      ),
    },
    {
      title: "Fast Delivery",
      description: "Piping hot delivery at your doorstep",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1"
          stroke="currentColor"
          className="w-8 h-8 text-brand-gold"
        >
          {/* Delivery scooter SVG */}
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 17h8M9 17v-4h6M9 13l2-5h5v5"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 10h3M15 8h4a1 1 0 0 1 1 1v2h-5"
          />
        </svg>
      ),
    },
  ];

  return (
    <section className="relative px-6 md:px-12 py-8 z-30">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-white rounded-[24px] md:rounded-[32px] shadow-xl shadow-brand-dark/5 border border-brand-gold/10 p-8 md:p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 divide-y md:divide-y-0 lg:divide-x divide-brand-gold/15"
        >
          {features.map((feature, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-4 pt-6 md:pt-0 ${
                idx > 0 && "lg:pl-8"
              } first:pt-0`}
            >
              <div className="flex-shrink-0 p-3 rounded-2xl bg-brand-bg border border-brand-gold/5 flex items-center justify-center">
                {feature.icon}
              </div>
              <div className="flex flex-col text-left space-y-1">
                <h3 className="font-serif text-base font-semibold text-brand-dark">
                  {feature.title}
                </h3>
                <p className="text-xs md:text-sm text-brand-text/60 leading-relaxed font-medium">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
