/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin, Clock, Award } from 'lucide-react';
import { ASSETS, CAFE_HOURS } from '../data';

interface HeroSectionProps {
  onNavClick: (sectionId: string) => void;
  heroImageUrl?: string;
}

export default function HeroSection({ onNavClick, heroImageUrl }: HeroSectionProps) {
  return (
    <section
      id="hero-section"
      className="relative min-h-screen flex items-center pt-24 pb-16 bg-sand-50 overflow-hidden"
    >
      {/* Decorative Warm Backlighting Glows with floating animations */}
      <motion.div
        animate={{
          x: [0, 30, -20, 0],
          y: [0, -40, 25, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-coffee-100/50 filter blur-[100px] pointer-events-none"
      />
      <motion.div
        animate={{
          x: [0, -25, 35, 0],
          y: [0, 30, -25, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-1/4 right-10 w-[400px] h-[400px] rounded-full bg-sand-200/40 filter blur-[120px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 w-full">
        
        {/* Left Side: Elegant Copy */}
        <div className="lg:col-span-6 flex flex-col items-start text-left space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-coffee-100/60 border border-coffee-200/50 rounded-full"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-coffee-500 animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.2em] font-medium text-coffee-800 uppercase">
              Fresh Batches Daily &bull; Slow Craft
            </span>
          </motion.div>

          <header className="space-y-4">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl sm:text-5xl lg:text-6xl font-serif text-sand-800 tracking-tight leading-[1.1] font-medium"
            >
              Where light,
              <br />
              <span className="italic font-normal text-coffee-500">design &amp; brewing</span>
              <br />
              converge.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="font-sans text-sm sm:text-base text-sand-800/85 max-w-lg leading-relaxed font-light"
            >
              We curate a sanctuary for slow living. Our space pair-selects artisanal, stone-milled Japanese ceremonial matcha, custom micro-lots of single-origin coffees, and flakiest hand-braided pastries baked fresh in the morning light.
            </motion.p>
          </header>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto"
          >
            <motion.button
              whileHover={{ y: -3, scale: 1.02, backgroundColor: '#352B22' }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              id="hero-reserve-btn"
              onClick={() => onNavClick('booking')}
              className="group px-6 py-3.5 bg-coffee-800 text-sand-50 font-medium tracking-widest text-xs uppercase cursor-pointer rounded flex items-center justify-center gap-2.5 shadow hover:shadow-lg transition-shadow"
            >
              Book Specific Table
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>

            <motion.button
              whileHover={{ y: -3, scale: 1.02, borderColor: '#8E7A63', backgroundColor: '#FAF0E4' }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              id="hero-explore-btn"
              onClick={() => onNavClick('menu')}
              className="px-6 py-3.5 border border-sand-300 text-sand-800 font-medium tracking-widest text-xs uppercase cursor-pointer rounded text-center shadow-sm hover:shadow transition-shadow"
            >
              Explore Curation Menu
            </motion.button>
          </motion.div>

          {/* Living Details Block */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 1.2, delay: 0.5 }}
            className="pt-6 border-t border-sand-200/70 w-full grid grid-cols-2 gap-4 text-xs font-sans text-sand-800/70"
          >
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-coffee-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sand-800">Edappady, Pala</p>
                <p className="text-[11px] text-sand-400">Kottayam, Kerala</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-coffee-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sand-800">Open Daily</p>
                <p className="text-[11px] text-sand-400">{CAFE_HOURS.weekdays}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Side: High Quality Generated Banner */}
        <div className="lg:col-span-6 relative flex justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="w-full relative max-w-[500px]"
          >
            {/* Elegant outer picture frame border accent */}
            <div className="absolute -inset-3 border border-sand-200 rounded-lg pointer-events-none z-0 translate-x-1.5 translate-y-1.5" />
            
            {/* Main Picture Frame */}
            <div className="relative z-10 bg-sand-100 p-3 rounded-lg shadow-xl overflow-hidden group">
              <div className="overflow-hidden rounded-md relative aspect-square lg:aspect-[4/5]">
                <img
                  src={heroImageUrl || ASSETS.heroBanner}
                  alt="Aesthetic interior of the minimalist cafe"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                
                {/* Visual Glass Filter Over Image */}
                <div className="absolute inset-0 bg-gradient-to-t from-sand-950/20 to-transparent mix-blend-multiply" />
              </div>

              {/* Floating seating indicator label */}
              <div className="absolute bottom-6 left-6 right-6 bg-sand-50/90 backdrop-blur-md px-4 py-3 rounded border border-sand-200/50 flex items-center justify-between shadow-sm">
                <div>
                  <h4 className="font-serif text-xs font-semibold text-sand-800 uppercase tracking-widest">
                    The Willow Conservatory
                  </h4>
                  <p className="font-mono text-[9px] text-sand-400 uppercase mt-0.5">
                    Premium greenhouse seating
                  </p>
                </div>
                <button
                  id="hero-conservatory-book"
                  onClick={() => onNavClick('booking')}
                  className="p-1.5 rounded-full bg-coffee-800 hover:bg-coffee-900 transition-colors text-white"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Micro aesthetic element near card */}
            <div className="absolute -bottom-6 -right-6 font-mono text-[9px] tracking-[0.3em] font-medium text-sand-300 uppercase select-none transform rotate-90 origin-bottom-left leading-none translate-x-8">
              AESTHETIQUE DESIGN STUDIO &bull; NYC
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
