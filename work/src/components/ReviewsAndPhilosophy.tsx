/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Quote, Heart, Send, Sparkles, BookOpen } from 'lucide-react';
import { Review } from '../types';
import { INSTAGRAM_PHOTOS } from '../data';

interface ReviewsAndPhilosophyProps {
  reviews: Review[];
  onAddReview: (review: Review) => void;
}

export default function ReviewsAndPhilosophy({ reviews, onAddReview }: ReviewsAndPhilosophyProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !comment) return;

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      guestName,
      rating,
      comment,
      date: 'Just now',
    };

    onAddReview(newReview);
    setGuestName('');
    setComment('');
    setRating(5);
    setShowAddForm(false);
  };

  const ambientConcepts = [
    {
      title: 'Light & Shadows',
      desc: 'Our skylights and concrete shutters are positioned manually to orchestrate calm morning shadow plays across dining surfaces.',
    },
    {
      title: 'Earthy Clay Ware',
      desc: 'We partner with local Hudson ceramists to formulate special rough-textured clay cups matching the exact density of raw tea.',
    },
    {
      title: 'Biodynamic Beans',
      desc: 'Every single crop harvested undergoes full anaerobic dry-cell resting under temperature-stabilized underground silos.',
    },
  ];

  return (
    <section id="atmosphere" className="py-24 bg-sand-100/50 relative overflow-hidden">
      <div className="absolute top-[20%] right-[-10vw] w-[35vw] h-[35vw] bg-coffee-200/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10 space-y-24">
        
        {/* TOP LAYOUT: Pure Brand Philosophy & Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Side (Col 5): Copy & Quote */}
          <div className="lg:col-span-5 space-y-6">
            <span className="font-mono text-xs tracking-[0.25em] text-coffee-500 uppercase font-medium block">
              Behind the Curation
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-medium tracking-tight text-sand-800">
              The Architecture of Space and Savor
            </h2>
            <div className="w-12 h-[1.5px] bg-coffee-500 my-4" />
            <p className="font-sans text-xs sm:text-sm text-sand-800/80 leading-relaxed font-light">
              We design spaces inspired by pure Japanese *Wabi-Sabi*—celebrating the raw, slow, and asymmetric textures of wood, stone, and plant life. Our cafe doesn't demand rush; it rewards silence, slow work, and conscious sips of coffee.
            </p>

            {/* Custom Quote Frame */}
            <div className="p-6 bg-sand-50 rounded-lg border border-sand-200 relative mt-6 font-serif italic text-sm text-sand-800/90 leading-relaxed">
              <Quote className="absolute top-3 left-3 w-8 h-8 text-coffee-100 -z-0" />
              <p className="relative z-10 font-normal">
                "There is deep luxury in allowing a cup of coffee to reach ambient room temperature, noticing the evolutionary acidity shift with every minute elapsed."
              </p>
              <span className="block font-mono text-[9px] tracking-widest text-coffee-500 uppercase font-bold not-italic mt-3">
                &mdash; Haruto Sato, Master Roaster
              </span>
            </div>
          </div>

          {/* Right Side (Col 7): Concept Trio Bento Grid with viewport entrance */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {ambientConcepts.map((concept, index) => (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ 
                  duration: 0.6, 
                  delay: index * 0.15,
                  type: 'spring',
                  stiffness: 260,
                  damping: 18
                }}
                key={index}
                className="bg-white p-6 rounded-lg border border-sand-200 hover:border-coffee-300 shadow hover:shadow-xl space-y-3 flex flex-col justify-between transition-shadow duration-300"
              >
                <div className="w-8 h-8 rounded-full bg-coffee-50 flex items-center justify-center font-mono text-[10px] font-bold text-coffee-700">
                  0{index + 1}
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-sm font-semibold text-sand-800">
                    {concept.title}
                  </h3>
                  <p className="font-sans text-[11px] text-sand-500 font-light leading-relaxed">
                    {concept.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>

        {/* BOTTOM LAYOUT: Guest Journal (Reviews) */}
        <div id="reviews-block" className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 border-t border-sand-200">
          
          {/* Left Side (Col 6): Review List */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-sand-200">
              <div className="space-y-1">
                <span className="font-mono text-[9px] tracking-[0.2em] text-coffee-500 uppercase font-bold flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-coffee-500" /> Human Narratives
                </span>
                <h3 className="font-serif text-xl font-medium text-sand-800">
                  The Guest Journal Logs
                </h3>
              </div>

              {/* Toggle Review Form Accordion */}
              {!showAddForm ? (
                <button
                  id="toggle-add-review-btn"
                  onClick={() => setShowAddForm(true)}
                  className="px-4 py-2 bg-coffee-800 hover:bg-coffee-900 text-sand-50 font-mono text-[9px] tracking-widest uppercase cursor-pointer rounded transition-all duration-300 shadow flex items-center gap-1.5"
                >
                  <Sparkles className="w-3 h-3 text-amber-300" /> Write in Journal
                </button>
              ) : (
                <button
                  id="toggle-cancel-review-btn"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-sand-300 hover:bg-sand-100 text-sand-800 font-mono text-[9px] tracking-widest uppercase cursor-pointer rounded transition-all"
                >
                  Cancel Note
                </button>
              )}
            </div>

            {/* EXPANDABLE REVIEW FORM */}
            <AnimatePresence>
              {showAddForm && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  id="add-review-accordion"
                  className="overflow-hidden"
                >
                  <form onSubmit={handleSubmitReview} className="p-6 bg-white rounded-lg border border-coffee-200/50 space-y-4 shadow-inner mb-6">
                    <h4 className="font-serif text-sm font-semibold text-sand-800">Add Entry to Guest Journal</h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name input */}
                      <div className="space-y-1">
                        <label htmlFor="rev-input-name" className="block font-mono text-[9px] uppercase font-bold text-sand-400">Your Pen Name</label>
                        <input
                          id="rev-input-name"
                          type="text"
                          required
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="E.g. Scott Fitzgerald"
                          className="w-full bg-sand-50 px-3 py-2 border border-sand-300 focus:outline-none focus:border-coffee-500 rounded text-xs"
                        />
                      </div>

                      {/* Stars Rating selection */}
                      <div className="space-y-1">
                        <span className="block font-mono text-[9px] uppercase font-bold text-sand-400">Score Rating</span>
                        <div className="flex items-center space-x-1.5 pt-1">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <button
                              key={num}
                              id={`rating-star-btn-${num}`}
                              type="button"
                              onClick={() => setRating(num)}
                              className="focus:outline-none cursor-pointer text-amber-400 hover:scale-110 transition-transform"
                            >
                              <Star className={`w-5 h-5 ${num <= rating ? 'fill-amber-400' : 'text-sand-350'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Comment text */}
                    <div className="space-y-1">
                      <label htmlFor="rev-input-text" className="block font-mono text-[9px] uppercase font-bold text-sand-400">Narrative Comment</label>
                      <textarea
                        id="rev-input-text"
                        required
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Detail your coffee, matcha or atmosphere experience here..."
                        className="w-full bg-sand-50 px-3 py-2 border border-sand-300 focus:outline-none focus:border-coffee-500 rounded text-xs font-sans resize-none leading-relaxed"
                      />
                    </div>

                    <button
                      id="submit-journal-review-btn"
                      type="submit"
                      className="px-5 py-2.5 bg-coffee-800 hover:bg-coffee-900 text-sand-50 font-mono text-[9px] tracking-widest uppercase cursor-pointer rounded shadow transition-all flex items-center justify-center gap-1.5"
                    >
                      <Send className="w-3 h-3 text-sand-50" /> Publish Journal Record
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* REVIEWS GRID CONTAINER */}
            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2">
              <AnimatePresence initial={false}>
                {reviews.map((rev, idx) => (
                  <motion.div
                    key={rev.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.4 }}
                    id={`review-log-card-${rev.id}`}
                    className="p-5 bg-white rounded border border-sand-200 flex items-start gap-4 shadow-sm"
                  >
                    {/* Star Badge Icon visual column */}
                    <div className="w-10 h-10 rounded-full bg-coffee-100/50 flex items-center justify-center shrink-0">
                      <Star className="w-4 h-4 text-coffee-800 fill-coffee-800" />
                    </div>

                    <div className="space-y-2 flex-1">
                      <header className="flex justify-between items-baseline gap-2">
                        <div>
                          <h4 className="font-serif text-sm font-semibold text-sand-800">
                            {rev.guestName}
                          </h4>
                          <div className="flex items-center space-x-0.5 mt-0.5">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} className="w-3 h-3 text-amber-500 fill-amber-500" />
                            ))}
                          </div>
                        </div>
                        <span className="font-mono text-[9px] text-sand-400 uppercase tracking-wider">
                          {rev.date}
                        </span>
                      </header>

                      <p className="font-sans text-[11px] text-sand-600 font-light leading-relaxed">
                        "{rev.comment}"
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Side (Col 5): Instagram aesthetics block */}
          <div className="lg:col-span-5 space-y-6">
            <header>
              <span className="font-mono text-[9px] tracking-[0.2em] text-coffee-500 uppercase font-medium block">
                Visual Sanctuary
              </span>
              <h3 className="font-serif text-xl font-medium tracking-wide text-sand-800">
                Moments Captured &bull; @FruitRestaurantPJJ
              </h3>
            </header>

            {/* Instagram Bento Box */}
            <div className="grid grid-cols-2 gap-4">
              {INSTAGRAM_PHOTOS.map((photoUrl, index) => (
                <div
                  key={index}
                  className="aspect-square bg-sand-200 rounded-lg overflow-hidden border border-sand-300 relative group cursor-pointer"
                >
                  <img
                    src={photoUrl}
                    alt={`Aesthetic cafe scene ${index + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Subtle dark layout gloss overlay */}
                  <div className="absolute inset-0 bg-sand-950/0 group-hover:bg-sand-950/20 transition-colors duration-300" />

                  {/* Copy handle tooltip indicator */}
                  <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-sm p-2 text-center text-[9px] font-mono rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Sip &bull; Capture &bull; Tag
                  </div>
                </div>
              ))}
            </div>

            {/* Curating note */}
            <p className="font-sans text-[10px] text-sand-400 font-light text-center">
              *All pictures represent daily captures on physical medium. Join the visual circle.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
