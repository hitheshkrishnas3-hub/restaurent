/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, ArrowRight, Check, Heart, ShieldAlert } from 'lucide-react';
import { CAFE_HOURS } from '../data';

interface FooterProps {
  onAdminClick?: () => void;
}

export default function Footer({ onAdminClick }: FooterProps) {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setIsSubscribed(true);
      setEmail('');
    }, 1000);
  };

  return (
    <footer id="app-footer" className="bg-sand-950 text-sand-200 pt-20 pb-8 border-t border-sand-800">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-16 border-b border-sand-800">
        
        {/* Col 1: Aesthetic Brand Signature */}
        <div className="space-y-6">
          <div className="flex flex-col">
            <span className="font-serif text-xl tracking-[0.2em] font-semibold text-white uppercase">
              FruitRestaurant by PJJ
            </span>
            <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-sand-400 mt-1">
              Slow Brewing Curation
            </span>
          </div>

          <p className="font-sans text-xs text-sand-400 font-light leading-relaxed max-w-sm">
            We are curated curators. We design sensory spaces that pause the rush of urban environments, linking farmers directly with city dwellers.
          </p>

          <div className="flex items-center space-x-3 text-xs text-sand-500 font-mono">
            <span>KERALA</span>
            <span>&bull;</span>
            <span>INDIA</span>
          </div>
        </div>

        {/* Col 2: Calendar Operating Hours */}
        <div className="space-y-4">
          <h4 className="font-serif text-sm font-semibold tracking-wider text-white uppercase">
            Working Hours
          </h4>
          <div className="space-y-2.5 font-sans text-xs text-sand-400">
            <div>
              <p className="text-sand-300 font-medium">Monday — Friday</p>
              <p className="text-[11px] text-sand-500 mt-0.5">{CAFE_HOURS.weekdays}</p>
            </div>
            <div>
              <p className="text-sand-300 font-medium font-sans">Saturday — Sunday</p>
              <p className="text-[11px] text-sand-500 mt-0.5">{CAFE_HOURS.weekends}</p>
            </div>
            <p className="text-[10px] italic text-coffee-400 mt-1">
              *Kitchen closes 45 minutes prior to structural shutting.
            </p>
          </div>
        </div>

        {/* Col 3: Direct Address & Telecoms */}
        <div className="space-y-4">
          <h4 className="font-serif text-sm font-semibold tracking-wider text-white uppercase">
            Sip &amp; Write Us
          </h4>
          <div className="space-y-2 font-sans text-xs text-sand-400 leading-relaxed">
            <p>
              <span className="text-sand-300 font-medium block">Pala Sanctuary:</span>
              Edappady, Pala, Kottayam, Kerala
            </p>
            <p>
              <span className="text-sand-300 font-medium block">Contact Desk:</span>
              +1 (212) 555-0199
            </p>
            <p>
              <span className="text-sand-300 font-medium block">General Inquiries:</span>
              hello@fruitrestaurantpjj.com
            </p>
          </div>
        </div>

        {/* Col 4: Newsletter Subscriber box */}
        <div className="space-y-4">
          <h4 className="font-serif text-sm font-semibold tracking-wider text-white uppercase">
            The Bi-Weekly Circular
          </h4>
          <p className="font-sans text-xs text-sand-400 font-light leading-relaxed">
            Subscribe to receive master roaster updates, seasonal drop listings, and prioritized booking vouchers.
          </p>

          <AnimatePresence mode="wait">
            {!isSubscribed ? (
              <motion.form
                key="sub-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubscribe}
                id="footer-email-form"
                className="flex items-center border-b border-sand-700 py-1.5 focus-within:border-coffee-500 transition-colors"
                aria-label="Newsletter Subscription"
              >
                <Mail className="w-4 h-4 text-sand-500 mr-2 shrink-0" />
                <input
                  id="footer-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="enter email address..."
                  className="bg-transparent text-xs w-full focus:outline-none text-white tracking-widest font-sans placeholder-sand-600"
                />
                <button
                  id="footer-submit-email-btn"
                  type="submit"
                  disabled={isSaving}
                  className="p-1 text-sand-400 hover:text-white transition-colors cursor-pointer focus:outline-none"
                  aria-label="Submit email"
                >
                  {isSaving ? (
                    <span className="w-3.5 h-3.5 border-2 border-sand-400 border-t-white rounded-full animate-spin block" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="sub-success"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                id="footer-sub-success-card"
                className="p-3 bg-coffee-900/40 rounded border border-coffee-800 flex items-center gap-2.5"
              >
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-[11px] text-emerald-300 font-mono uppercase tracking-wider">
                  Joined Curation List
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Bottom Branding / Credits */}
      <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-sand-500 tracking-wider uppercase col-span-full gap-4">
        <div>
          &copy; {new Date().getFullYear()} FRUITRESTAURANT by PJJ &bull; ALL RIGHTS RESERVED.
        </div>
        <div className="flex items-center gap-1.5">
          <span>Crafted in Studio</span>
          <Heart className="w-3.5 h-3.5 text-coffee-500 fill-coffee-500" />
          <span>with Slow Coffee Code</span>
          <span className="mx-2">|</span>
          <button onClick={onAdminClick} className="text-sand-600 hover:text-coffee-400 cursor-pointer transition-colors" title="Admin Access">
            <ShieldAlert className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
