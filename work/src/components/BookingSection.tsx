/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, Users, Map, CheckCircle2, ChevronRight, X, Trash2, ShieldCheck, MapPin, AlertTriangle } from 'lucide-react';
import { TABLE_SPOTS } from '../data';
import { TableSpot, TableBooking } from '../types';
import { useAuth } from '../context/AuthContext';

interface BookingSectionProps {
  bookings: TableBooking[];
  onAddBooking: (booking: TableBooking) => void;
  onCancelBooking: (id: string) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedTimeSlot: string;
  setSelectedTimeSlot: (slot: string) => void;
  onRequestLogin?: () => void;
}

const AVAILABLE_TIME_SLOTS = [
  '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
];

const formatSlotDisplay = (slot: string) => {
  const [hourStr, minStr] = slot.split(':');
  const hour = parseInt(hourStr, 10);
  if (hour === 12) return `12:${minStr} PM`;
  if (hour > 12) return `${hour - 12}:${minStr} PM`;
  return `${hour}:${minStr} AM`;
};

export default function BookingSection({
  bookings,
  onAddBooking,
  onCancelBooking,
  selectedDate,
  setSelectedDate,
  selectedTimeSlot,
  setSelectedTimeSlot,
  onRequestLogin,
}: BookingSectionProps) {
  const { user } = useAuth();
  
  // Step indicator state
  const [step, setStep] = useState<1 | 2>(1);

  // Selected table state
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  // Hovered table state for tooltips
  const [hoveredTableId, setHoveredTableId] = useState<string | null>(null);

  // Guest details form state
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestsCount, setGuestsCount] = useState(2);
  const [notes, setNotes] = useState('');

  // Processing indicators
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Toast warning state
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
  } | null>(null);

  // Auto dismiss toast warnings
  useEffect(() => {
    if (toast && toast.show) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Selected Table spot details
  const selectedTable = useMemo(() => {
    return TABLE_SPOTS.find((t) => t.id === selectedTableId) || null;
  }, [selectedTableId]);

  // Determine occupied table IDs for the CURRENTLY selected Date and Time Slot
  const occupiedTableIds = useMemo(() => {
    return bookings
      .filter((b) => b.date === selectedDate && b.time === selectedTimeSlot)
      .map((b) => b.tableId);
  }, [bookings, selectedDate, selectedTimeSlot]);

  // Reset selected table if the chosen date/time changes and makes it unavailable
  useEffect(() => {
    if (selectedTableId && occupiedTableIds.includes(selectedTableId)) {
      setSelectedTableId(null);
    }
  }, [selectedDate, selectedTimeSlot, occupiedTableIds]);

  // Handle Form Submission
  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      if (onRequestLogin) onRequestLogin();
      return;
    }

    if (!selectedTableId || !selectedDate || !selectedTimeSlot) return;

    setIsSubmitting(true);

    // Simulate authentic server latency for aesthetic premium styling
    setTimeout(() => {
      const newBooking: TableBooking = {
        id: `res-${Date.now()}`,
        tableId: selectedTableId,
        tableName: selectedTable?.name || 'Artisan Table',
        guestName,
        guestEmail,
        guestPhone,
        date: selectedDate,
        time: selectedTimeSlot,
        guestsCount,
        notes,
        createdAt: new Date().toISOString(),
      };

      onAddBooking(newBooking);
      setIsSubmitting(false);
      setShowSuccess(true);
      
      // Reset state for subsequent entries
      setGuestName('');
      setGuestEmail('');
      setGuestPhone('');
      setNotes('');
      setSelectedTableId(null);
      setStep(1);
    }, 2000);
  };

  return (
    <section id="booking" className="py-24 bg-sand-50 relative overflow-hidden">
      {/* Absolute ambient warm glow shadows with floating kinetics */}
      <motion.div
        animate={{
          x: [0, 20, -15, 0],
          y: [0, -30, 20, 0],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-[10%] left-[-10vw] w-[40vw] h-[40vw] bg-coffee-100/40 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div
        animate={{
          x: [0, -25, 20, 0],
          y: [0, 25, -20, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-[10%] right-[-10vw] w-[40vw] h-[40vw] bg-sand-200/50 rounded-full blur-[120px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <header className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="font-mono text-xs tracking-[0.25em] text-coffee-500 uppercase font-medium">
            Socio-Seating Reservations
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-medium tracking-tight text-sand-800">
            Book a FruitRestaurant Dining Habitat
          </h2>
          <div className="w-12 h-[1px] bg-coffee-500 mx-auto my-3" />
          <p className="font-sans text-xs sm:text-sm text-sand-800/70 font-light leading-relaxed">
            Reserve a dedicated nook with specific natural lighting properties or architectural characteristics. Occupancy is updated in real time.
          </p>
        </header>

        {/* Outer Grid Box containing configuration workflow */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* LEFT SIDE (Lg Col 7): Setup Slots & Interactive Seat Outline */}
          <div className="lg:col-span-7 space-y-8 bg-sand-100/60 p-6 sm:p-8 rounded-xl border border-sand-200/50">
            
            {/* Step Controls bar */}
            <div className="flex items-center justify-between border-b border-sand-200 pb-4">
              <div className="flex items-center space-x-3 text-xs tracking-wider uppercase font-semibold">
                <span className={`px-2.5 py-1 rounded ${step === 1 ? 'bg-coffee-800 text-sand-50' : 'bg-sand-300 text-sand-850'}`}>
                  1
                </span>
                <span className="text-sand-800">Date, Time &amp; Seating Area</span>
              </div>
              <ChevronRight className="w-4 h-4 text-sand-400 hidden sm:block" />
              <div className="flex items-center space-x-3 text-xs tracking-wider uppercase font-semibold">
                <span className={`px-2.5 py-1 rounded ${step === 2 ? 'bg-coffee-800 text-sand-50' : 'bg-sand-200 text-sand-400'}`}>
                  2
                </span>
                <span className={step === 2 ? 'text-sand-800' : 'text-sand-400'}>Contact Details</span>
              </div>
            </div>

            {step === 1 ? (
              <div className="space-y-8">
                {/* 1A. Date Picker & Guest Size */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Calendar Selector */}
                  <div className="space-y-2">
                    <label htmlFor="booking-date" className="block font-mono text-[10px] tracking-widest text-sand-500 uppercase font-bold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-coffee-500" /> Choose Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      value={selectedDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full bg-white px-4 py-3 rounded border border-sand-300 focus:outline-none focus:border-coffee-500 font-sans text-xs tracking-wide"
                    />
                  </div>

                  {/* Size count */}
                  <div className="space-y-2">
                    <label className="block font-mono text-[10px] tracking-widest text-sand-500 uppercase font-bold flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-coffee-500" /> Guest Space Required
                    </label>
                    <div className="flex items-center bg-white border border-sand-300 rounded overflow-hidden">
                      <button
                        id="guest-deg-btn"
                        type="button"
                        onClick={() => {
                          const newCount = Math.max(1, guestsCount - 1);
                          setGuestsCount(newCount);
                          if (selectedTable && selectedTable.capacity < newCount) {
                            setToast({
                              show: true,
                              message: `Table ${selectedTable.id.replace('t', '')} is designed for a maximum of ${selectedTable.capacity} guest${selectedTable.capacity > 1 ? 's' : ''}. Your selected party of ${newCount} exceeds this table's ideal workspace.`
                            });
                          } else {
                            setToast(null);
                          }
                        }}
                        className="px-4 py-3 bg-sand-100 hover:bg-sand-200/50 text-sand-800 text-sm font-bold min-w-11 cursor-pointer"
                      >
                        -
                      </button>
                      <div className="flex-1 text-center font-sans text-xs font-semibold text-sand-800">
                        {guestsCount} {guestsCount === 1 ? 'Guest' : 'Guests'}
                      </div>
                      <button
                        id="guest-inc-btn"
                        type="button"
                        onClick={() => {
                          const newCount = Math.min(6, guestsCount + 1);
                          setGuestsCount(newCount);
                          if (selectedTable && selectedTable.capacity < newCount) {
                            setToast({
                              show: true,
                              message: `Table ${selectedTable.id.replace('t', '')} is designed for a maximum of ${selectedTable.capacity} guest${selectedTable.capacity > 1 ? 's' : ''}. Your selected party of ${newCount} exceeds this table's ideal workspace.`
                            });
                          } else {
                            setToast(null);
                          }
                        }}
                        className="px-4 py-3 bg-sand-100 hover:bg-sand-200/50 text-sand-800 text-sm font-bold min-w-11 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* 1B. Time Slots Pill Selector */}
                <div className="space-y-3">
                  <label className="block font-mono text-[10px] tracking-widest text-sand-500 uppercase font-bold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-coffee-500" /> Time slot
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
                    {AVAILABLE_TIME_SLOTS.map((slot) => {
                      const isSelected = selectedTimeSlot === slot;
                      return (
                        <button
                          key={slot}
                          id={`time-slot-${slot.replace(':', '')}`}
                          type="button"
                          onClick={() => setSelectedTimeSlot(slot)}
                          className={`py-2 text-[10px] font-semibold text-center rounded tracking-wider transition-colors cursor-pointer border ${
                            isSelected
                              ? 'bg-coffee-800 text-sand-50 border-coffee-800 shadow-sm'
                              : 'bg-white text-sand-800 border-sand-300 hover:bg-sand-200/50'
                          }`}
                        >
                          {formatSlotDisplay(slot)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 1C. ARCHITECTURAL MAP BLUEPRINT */}
                <div className="space-y-4">
                  <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="space-y-1">
                      <label className="font-mono text-[10px] tracking-widest text-sand-500 uppercase font-bold flex items-center gap-1.5">
                        <Map className="w-4 h-4 text-coffee-500" /> Select Physical Table Location
                      </label>
                      <p className="font-sans text-[11px] text-sand-400 font-light">
                        Interact with our curated floor. Red tables are currently occupied at {selectedTimeSlot} on {selectedDate}.
                      </p>
                    </div>

                    {/* Simple Indicator Legend */}
                    <div className="flex items-center space-x-3 text-[10px] font-mono tracking-wider uppercase text-sand-500">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-white border border-sand-300 inline-block" /> Available
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Active Selection
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-400/90 inline-block" /> Occupied
                      </span>
                    </div>
                  </header>

                  {/* Floor Plan Container */}
                  <div className="relative w-full aspect-[16/10] bg-sand-200/60 rounded-lg p-4 border border-sand-200 overflow-hidden select-none">
                    {/* Architectural Floor Details */}
                    {/* Entrance door marker */}
                    <div className="absolute top-0 left-12 w-14 h-1 border-b-2 border-dashed border-sand-400 flex items-center justify-center">
                      <span className="font-mono text-[8px] text-sand-400 uppercase tracking-widest bg-sand-50 px-1">Entrance</span>
                    </div>

                    {/* Window glass walls marker at left and top */}
                    <div className="absolute left-0 top-1/4 bottom-1/4 w-1.5 bg-sky-200/70 border-r border-sky-400/30 flex items-center justify-center">
                      <span className="font-mono text-[8px] text-sky-600 uppercase tracking-widest transform -rotate-90 select-none">Glass Facade</span>
                    </div>

                    {/* Long Premium Coffee Bar Counter on the right side */}
                    <div className="absolute top-[8%] bottom-[8%] right-[8%] w-10 bg-sand-300/85 rounded-lg border border-sand-400/50 flex flex-col justify-between items-center py-8 shadow-sm">
                      <span className="font-mono text-[7px] uppercase font-bold tracking-widest text-sand-600 select-none">B</span>
                      <span className="font-mono text-[7px] uppercase font-bold tracking-widest text-sand-600 select-none">A</span>
                      <span className="font-mono text-[7px] uppercase font-bold tracking-widest text-sand-600 select-none">R</span>
                      <div className="w-4 h-px bg-sand-400/60" />
                      <span className="font-serif text-[8px] uppercase font-bold tracking-widest text-sand-800 select-none">C</span>
                      <span className="font-serif text-[8px] uppercase font-bold tracking-widest text-sand-800 select-none">O</span>
                      <span className="font-serif text-[8px] uppercase font-bold tracking-widest text-sand-800 select-none">U</span>
                      <span className="font-serif text-[8px] uppercase font-bold tracking-widest text-sand-800 select-none">N</span>
                      <span className="font-serif text-[8px] uppercase font-bold tracking-widest text-sand-800 select-none">T</span>
                      <span className="font-serif text-[8px] uppercase font-bold tracking-widest text-sand-800 select-none">E</span>
                      <span className="font-serif text-[8px] uppercase font-bold tracking-widest text-sand-800 select-none">R</span>
                    </div>

                    {/* Centered Hearth Stove outline to prevent bar stool clash */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-20 h-10 bg-sand-300 rounded-lg border border-sand-400/40 flex flex-col justify-center items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 rounded-full bg-amber-400/60 animate-pulse" />
                        <span className="font-mono text-[7px] text-sand-600 uppercase tracking-wider font-semibold">Central Hearth</span>
                      </div>
                    </div>

                    {/* Area Labels */}
                    <div className="absolute top-2.5 left-[20%] -translate-x-1/2 pointer-events-none opacity-60 flex flex-col items-center z-10">
                      <span className="font-mono text-[7.5px] uppercase tracking-widest text-coffee-600 font-bold bg-sand-100/90 px-1.5 py-0.5 rounded border border-sand-300/50">Dining Column A</span>
                    </div>
                    <div className="absolute top-2.5 left-[50%] -translate-x-1/2 pointer-events-none opacity-60 flex flex-col items-center z-10">
                      <span className="font-mono text-[7.5px] uppercase tracking-widest text-coffee-600 font-bold bg-sand-100/90 px-1.5 py-0.5 rounded border border-sand-300/50">Dining Column B</span>
                    </div>
                    <div className="absolute top-2.5 left-[80%] -translate-x-1/2 pointer-events-none opacity-60 flex flex-col items-center z-10">
                      <span className="font-mono text-[7.5px] uppercase tracking-widest text-coffee-600 font-bold bg-sand-100/90 px-1.5 py-0.5 rounded border border-sand-300/50">Brew Bar Lounge</span>
                    </div>

                    {/* Floor Area Dividers */}
                    <div className="absolute top-0 bottom-0 left-[35%] w-px border-l border-dashed border-sand-300 pointer-events-none" />
                    <div className="absolute top-0 bottom-0 left-[66%] w-px border-l border-dashed border-sand-300 pointer-events-none" />

                    {/* Main floor grid of columns */}
                    <div className="absolute top-1/4 left-1/4 w-6 h-6 rounded bg-sand-300/40 border border-sand-400/20" />
                    <div className="absolute bottom-1/4 left-1/4 w-6 h-6 rounded bg-sand-300/40 border border-sand-400/20" />
                    <div className="absolute top-1/4 left-3/5 w-6 h-6 rounded bg-sand-300/40 border border-sand-400/20" />
                    <div className="absolute bottom-1/4 left-3/5 w-6 h-6 rounded bg-sand-300/40 border border-sand-400/20" />

                    {/* PLOTTED SEATING SPOTS MAP MARKERS */}
                    {TABLE_SPOTS.map((table) => {
                      const isOccupied = occupiedTableIds.includes(table.id);
                      const isSelected = selectedTableId === table.id;
                      const tooltipIsAbove = table.y > 50;
                      
                      return (
                        <div
                          key={table.id}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                          style={{ left: `${table.x}%`, top: `${table.y}%`, zIndex: isSelected ? 30 : hoveredTableId === table.id ? 40 : 10 }}
                        >
                          <motion.button
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 15 }}
                            id={`floor-map-table-${table.id}`}
                            type="button"
                            onMouseEnter={() => setHoveredTableId(table.id)}
                            onMouseLeave={() => setHoveredTableId(null)}
                            onClick={() => {
                              setSelectedTableId(table.id);
                              if (isOccupied) {
                                setToast({
                                  show: true,
                                  message: `Table ${table.id.replace('t', '')} is already occupied at ${selectedTimeSlot} on ${selectedDate}. Please select another table.`
                                });
                              } else if (table.capacity < guestsCount) {
                                setToast({
                                  show: true,
                                  message: `Table ${table.id.replace('t', '')} is designed for a maximum of ${table.capacity} guest${table.capacity > 1 ? 's' : ''}. Your requested party of ${guestsCount} exceeds this table's ideal habitat.`
                                });
                              } else {
                                setToast(null);
                              }
                            }}
                            className={`w-10 h-10 rounded-full flex flex-col items-center justify-center transition-shadow duration-300 cursor-pointer ${
                              isOccupied
                                ? isSelected
                                  ? 'bg-red-100 border-2 border-red-500 text-red-600 shadow-lg ring-4 ring-red-400/20'
                                  : 'bg-red-200 border border-red-300 text-red-500 opacity-80 hover:opacity-100 shadow-inner'
                                : isSelected
                                ? 'bg-amber-50 border-2 border-amber-500 text-amber-800 shadow-xl ring-4 ring-amber-400/30'
                                : 'bg-white hover:bg-coffee-50 border border-sand-400 text-sand-800 shadow hover:shadow-lg'
                            }`}
                          >
                            <span className="font-mono text-xs font-semibold">{table.id.replace('t', '')}</span>
                            <span className="text-[7px] font-sans text-sand-400 -mt-1 uppercase">Cap.{table.capacity}</span>

                            {/* Subtle interactive pulse indicator for available unselected tables */}
                            {!isOccupied && !isSelected && (
                              <motion.span
                                animate={{
                                  scale: [1, 1.16, 1],
                                  opacity: [0.2, 0.6, 0.2]
                                }}
                                transition={{
                                  duration: 2.8,
                                  repeat: Infinity,
                                  ease: "easeInOut"
                                }}
                                className="absolute -inset-1.5 rounded-full border border-coffee-400/40 pointer-events-none"
                              />
                            )}

                            {/* Complex organic halo ripple waves for selected table */}
                            {isSelected && (
                              <>
                                <motion.span
                                  animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
                                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                                  className="absolute -inset-2 rounded-full border border-amber-400 pointer-events-none"
                                />
                                <motion.span
                                  animate={{ scale: [1, 1.8], opacity: [0.4, 0] }}
                                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
                                  className="absolute -inset-3 rounded-full border border-amber-300 pointer-events-none"
                                />
                              </>
                            )}
                          </motion.button>

                          {/* Dynamic premium visual hover tooltip */}
                          <AnimatePresence>
                            {hoveredTableId === table.id && (
                              <motion.div
                                initial={{ opacity: 0, y: tooltipIsAbove ? 10 : -10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: tooltipIsAbove ? 10 : -10, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className={`absolute left-1/2 -translate-x-1/2 bg-coffee-950 text-sand-50 p-2.5 rounded-md shadow-2xl z-50 min-w-[155px] border border-coffee-800/80 pointer-events-none ${
                                  tooltipIsAbove ? 'bottom-12' : 'top-12'
                                }`}
                              >
                                <span className="block font-serif text-[10px] font-semibold tracking-wide text-sand-100 text-center leading-tight">
                                  {table.name}
                                </span>
                                <span className="block font-mono text-[8px] uppercase tracking-wider text-sand-400 mt-0.5 text-center">
                                  Capacity: {table.capacity} &bull; {table.location}
                                </span>
                                <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[8px] font-mono tracking-wider uppercase">
                                  {isOccupied ? (
                                    <>
                                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                                      <span className="text-red-300 font-bold">Booked for hour</span>
                                    </>
                                  ) : (
                                    <>
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                      <span className="text-emerald-400">Available</span>
                                    </>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Area description blocks */}
                  <AnimatePresence mode="wait">
                    {selectedTable ? (
                      (() => {
                        const isSelectedOccupied = occupiedTableIds.includes(selectedTable.id);
                        return (
                          <motion.div
                            key={selectedTable.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            id="floor-table-description-card"
                            className={`p-4 rounded border shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                              isSelectedOccupied
                                ? 'bg-red-50/60 border-red-250'
                                : 'bg-white border-sand-300'
                            }`}
                          >
                            <div className="space-y-1">
                              <span className="font-mono text-[9px] tracking-widest text-coffee-500 uppercase font-bold flex items-center gap-1.5">
                                Area: {selectedTable.location} &bull; Capacity up to {selectedTable.capacity} 
                                {isSelectedOccupied && (
                                  <span className="px-1.5 py-0.5 bg-red-100 text-red-700 text-[8px] font-mono rounded font-bold uppercase tracking-wider">
                                    Already Booked
                                  </span>
                                )}
                              </span>
                              <h4 className="font-serif text-sm font-semibold text-sand-800 tracking-wide">
                                Table {selectedTable.id.replace('t', '')}: {selectedTable.name}
                              </h4>
                              {isSelectedOccupied ? (
                                <p className="font-sans text-xs text-red-600 font-normal leading-relaxed">
                                  This particular dining habitat is already booked for <span className="font-semibold">{selectedTimeSlot}</span> on <span className="font-semibold">{selectedDate}</span>. Please choose another available table spot or select a different time.
                                </p>
                              ) : (
                                <p className="font-sans text-xs text-sand-500 font-light leading-relaxed">
                                  {selectedTable.description}
                                </p>
                              )}
                            </div>
                            {isSelectedOccupied ? (
                              <div className="px-4 py-2 bg-sand-200 border border-sand-300 text-sand-400 text-[10px] font-semibold tracking-widest uppercase rounded cursor-not-allowed select-none shrink-0 text-center">
                                Occupied Slot
                              </div>
                            ) : (
                              <button
                                id="floor-confirm-table-selection"
                                type="button"
                                onClick={() => setStep(2)}
                                className="px-4 py-2 bg-coffee-800 hover:bg-coffee-900 text-sand-50 text-[10px] font-semibold tracking-widest uppercase rounded shrink-0 transition-colors cursor-pointer"
                              >
                                Confirm Table &amp; Proceed
                              </button>
                            )}
                          </motion.div>
                        );
                      })()
                    ) : (
                      <div className="p-4 bg-sand-100/50 text-center rounded border border-sand-300 text-xs text-sand-400 font-sans font-light">
                        Click any of the circular markers (1-6) on the floor map to specify your dining table.
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 1D. INTERACTIVE HABITAT DIRECTORY & STATUS LEDGER */}
                <div className="space-y-3 pt-4 border-t border-sand-250">
                  <div className="flex items-center justify-between">
                    <h4 className="font-mono text-[10px] tracking-widest text-sand-500 uppercase font-bold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-coffee-500" /> Habitat Live Directory ({selectedTimeSlot})
                    </h4>
                    <span className="text-[9px] font-sans text-sand-400">
                      Click any tile to inspect or select
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {TABLE_SPOTS.map((table) => {
                      const isOccupied = occupiedTableIds.includes(table.id);
                      const isSelected = selectedTableId === table.id;
                      
                      return (
                        <motion.button
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          key={table.id}
                          id={`directory-table-${table.id}`}
                          type="button"
                          onClick={() => {
                            setSelectedTableId(table.id);
                            if (isOccupied) {
                              setToast({
                                show: true,
                                message: `Table ${table.id.replace('t', '')} is already occupied at ${selectedTimeSlot} on ${selectedDate}. Please select another table.`
                              });
                            } else if (table.capacity < guestsCount) {
                              setToast({
                                show: true,
                                message: `Table ${table.id.replace('t', '')} is designed for a maximum of ${table.capacity} guest${table.capacity > 1 ? 's' : ''}. Your requested party of ${guestsCount} exceeds this table's ideal habitat.`
                              });
                            } else {
                              setToast(null);
                            }
                          }}
                          className={`p-3 rounded-lg border text-left flex flex-col justify-between h-24 transition-all duration-305 cursor-pointer ${
                            isSelected
                              ? isOccupied
                                ? 'bg-red-50 border-red-400 ring-2 ring-red-400/20 shadow-md'
                                : 'bg-amber-50 border-amber-500 ring-2 ring-amber-400/20 shadow-md'
                              : isOccupied
                              ? 'bg-sand-100/45 border-sand-205 text-sand-600 opacity-80'
                              : 'bg-white border-sand-300 hover:border-sand-400 shadow-sm'
                          }`}
                        >
                          <div className="flex items-start justify-between w-full">
                            <div className="space-y-0.5">
                              <span className="font-mono text-[9px] text-sand-400 block uppercase">
                                Seat 0{table.id.replace('t', '')}
                              </span>
                              <span className="font-serif text-xs font-semibold text-sand-800 line-clamp-1">
                                {table.name}
                              </span>
                            </div>
                            {isOccupied ? (
                              <span className="px-1.5 py-0.5 bg-red-100 border border-red-200 text-red-700 text-[8px] uppercase tracking-wider font-mono rounded-md font-medium shrink-0 animate-pulse">
                                Booked
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[8px] uppercase tracking-wider font-mono rounded-md font-medium shrink-0">
                                Open
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between w-full mt-2 pt-1 border-t border-sand-100 text-[10px] font-sans">
                            <span className="text-sand-500 font-light capitalize">
                              {table.location} &bull; Cap. {table.capacity}
                            </span>
                            <span className={`font-mono text-[9px] font-bold ${isSelected ? 'text-coffee-700' : 'text-sand-400'}`}>
                              {isSelected ? '✓ Selected' : 'Select \u2192'}
                            </span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Step 2: Guest Details Form */
              <form onSubmit={handleSubmitBooking} className="space-y-6">
                <div>
                  <h3 className="font-serif text-lg font-semibold tracking-wide text-sand-800 mb-1">
                    Complete Reservation
                  </h3>
                  <p className="font-sans text-xs text-sand-400 font-light leading-relaxed">
                    You have selected <span className="font-semibold">{selectedTable?.name}</span> for a guest count of{' '}
                    <span className="font-semibold">{guestsCount}</span> on <span className="font-semibold">{selectedDate}</span> at{' '}
                    <span className="font-semibold">{selectedTimeSlot}</span>.
                  </p>
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="form-guest-name" className="block font-mono text-[9px] tracking-widest text-sand-500 uppercase font-bold">
                      Full Name
                    </label>
                    <input
                      id="form-guest-name"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Eleanor Vance"
                      className="w-full bg-white px-4 py-2 border border-sand-300 focus:outline-none focus:border-coffee-500 text-xs rounded transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label htmlFor="form-guest-email" className="block font-mono text-[9px] tracking-widest text-sand-500 uppercase font-bold">
                      Email Address
                    </label>
                    <input
                      id="form-guest-email"
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="eleanor@domain.com"
                      className="w-full bg-white px-4 py-2 border border-sand-300 focus:outline-none focus:border-coffee-500 text-xs rounded transition-colors"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label htmlFor="form-guest-phone" className="block font-mono text-[9px] tracking-widest text-sand-500 uppercase font-bold">
                      Phone Number
                    </label>
                    <input
                      id="form-guest-phone"
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+1 (555) 019-2834"
                      className="w-full bg-white px-4 py-2 border border-sand-300 focus:outline-none focus:border-coffee-500 text-xs rounded transition-colors"
                    />
                  </div>

                  {/* Guests size (display) */}
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[9px] tracking-widest text-sand-500 uppercase font-bold">
                      Guests Count Chosen
                    </label>
                    <div className="w-full bg-sand-100 px-4 py-2 border border-sand-300/60 rounded text-xs text-sand-800 font-semibold font-sans">
                      {guestsCount} {guestsCount === 1 ? 'Guest' : 'Guests'}
                    </div>
                  </div>
                </div>

                {/* Optional Spec requests notes */}
                <div className="space-y-1.5">
                  <label htmlFor="form-guest-notes" className="block font-mono text-[9px] tracking-widest text-sand-500 uppercase font-bold">
                    Special Accommodations or Dietary Notes
                  </label>
                  <textarea
                    id="form-guest-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="E.g. Celebrating an anniversary, requiring highchair, severe peanut allergy..."
                    className="w-full bg-white px-4 py-2 border border-sand-300 focus:outline-none focus:border-coffee-500 text-xs rounded transition-colors font-sans leading-relaxed resize-none"
                  />
                </div>

                {/* Buttons block */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-sand-200">
                  <button
                    id="form-back-to-step-1"
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-5 py-3 border border-sand-300 hover:bg-sand-200/50 text-sand-800 text-center text-xs font-semibold tracking-widest uppercase rounded transition-colors cursor-pointer"
                  >
                    Adjust Seating selection
                  </button>

                  <button
                    id="form-submit-booking-btn"
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 bg-coffee-800 hover:bg-coffee-900 text-sand-50 text-center text-xs font-semibold tracking-widest uppercase rounded shadow transition-all duration-300 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {!user ? (
                      'Sign In To Reserve'
                    ) : isSubmitting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-sand-200 border-t-coffee-500 rounded-full animate-spin" />
                        Holding Slot Reservation...
                      </>
                    ) : (
                      'Reserve My Table Now'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* RIGHT SIDE (Lg Col 5): Live Reservation Log ledger, Hours & Instructions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-sand-800 text-sand-100 p-6 sm:p-8 rounded-xl border border-sand-950/20 shadow-xl space-y-6">
              <header className="border-b border-sand-700/60 pb-4">
                <span className="font-mono text-[9px] tracking-[0.2em] text-coffee-400 uppercase font-medium">
                  Workspace Curation
                </span>
                <h3 className="font-serif text-xl font-medium tracking-wide text-sand-100">
                  The Reservation House Rules
                </h3>
              </header>

              <div className="space-y-4 font-sans text-xs text-sand-100/80 font-light leading-relaxed">
                <p>
                  1. **15-Minute Grace Period**: We hold booked tables for exactly 15 minutes past scheduled arrivals. If you run slow, please drop a note or telephone our barista desks.
                </p>
                <p>
                  2. **Custom Seating Rights**: Selecting specific table spots (e.g. Hearthside Cozy Alcove) represents our primary commitment. On rare occasions, we may adjust seating coordinates to fulfill special mobility requirements.
                </p>
                <p>
                  3. **Group Sizes**: For gatherings exceeding 6 guests, please contact our physical front desk via direct telephone lines to allocate combined multiple conservatory halls.
                </p>
              </div>

              {/* Secure Booking badge */}
              <div className="flex items-center gap-2 px-3 py-2 bg-sand-950/30 border border-sand-700/40 rounded">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-mono text-[9px] uppercase tracking-widest text-sand-300">
                  Instant Confirmation Ledger Enabled
                </span>
              </div>
            </div>

            {/* Quick Map visual marker card */}
            <div className="bg-white p-6 rounded-xl border border-sand-200 shadow-md flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-coffee-50 border border-coffee-200 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6 text-coffee-700" />
              </div>
              <div>
                <h4 className="font-serif text-sm font-semibold text-sand-800">Edappady, Pala</h4>
                <p className="font-sans text-[11px] text-sand-400 mt-0.5">Kottayam, Kerala</p>
                <p className="font-mono text-[9px] text-sand-300 mt-1 uppercase">VALET PARKING SERVICE OUT FRONT</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* LIVE BOOKING SUCCESS DIALOG */}
      <AnimatePresence>
        {toast && toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm bg-white border border-amber-300 rounded-lg shadow-xl p-4 flex items-start gap-3.5"
          >
            <div className="w-9 h-9 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 mt-0.5 text-amber-600 animate-pulse">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <header className="flex items-center justify-between">
                <span className="font-mono text-[9px] tracking-widest text-amber-700 uppercase font-bold">
                  Habitat Capacity Alert
                </span>
                <button
                  id="close-warning-toast"
                  onClick={() => setToast(null)}
                  className="p-1 hover:bg-sand-100 rounded text-sand-400 hover:text-sand-700 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </header>
              <p className="font-sans text-xs text-sand-700 font-light leading-relaxed">
                {toast.message}
              </p>
            </div>
          </motion.div>
        )}

        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-sand-950/40 backdrop-blur-sm"
              onClick={() => setShowSuccess(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-white rounded-xl shadow-2xl p-8 z-10 border border-sand-300 text-center space-y-6"
            >
              <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border border-emerald-300">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>

              <div className="space-y-2">
                <span className="font-mono text-[10px] tracking-widest text-emerald-600 uppercase font-semibold">
                  Ticket Confirmed
                </span>
                <h3 className="font-serif text-xl font-medium tracking-wide text-sand-800">
                  Table Booked Successfully
                </h3>
                <p className="font-sans text-xs text-sand-500 font-light leading-relaxed">
                  Your seat has been securely added to the ledger stack. A confirmation details voucher has been forwarded to your email address. We look forward to welcome you.
                </p>
              </div>

              <button
                id="close-success-booking-dialog"
                onClick={() => setShowSuccess(false)}
                className="w-full py-3 bg-coffee-800 hover:bg-coffee-900 text-sand-50 text-xs font-semibold tracking-widest uppercase rounded shadow transition-all duration-300 cursor-pointer"
              >
                Dismiss &bull; Return to Site
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
