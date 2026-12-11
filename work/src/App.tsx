/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, Users, Trash2, Sparkles, Smile, Coffee, Package, MapPin, Bike, ShoppingBag, UtensilsCrossed, RefreshCw } from 'lucide-react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import MenuSection from './components/MenuSection';
import BookingSection from './components/BookingSection';
import ReviewsAndPhilosophy from './components/ReviewsAndPhilosophy';
import Footer from './components/Footer';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/AdminDashboard';
import CartDrawer from './components/CartDrawer';
import DeliveryMap from './components/DeliveryMap';
import { CartProvider, useCart } from './context/CartContext';
import { TableBooking, Review, AppSettings, FoodOrder } from './types';
import { useAuth } from './context/AuthContext';

// Helper to format date cleanly
const TODAY_STRING = '2026-06-01';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  preparing: 'bg-blue-50 text-blue-700 border-blue-200',
  dispatched: 'bg-purple-50 text-purple-700 border-purple-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
};

function AppInner() {
  const { user } = useAuth();
  const { openCart } = useCart();

  const getInitialView = (): 'main' | 'login' | 'admin' => {
    if (!user) return 'login';
    return user.role === 'admin' ? 'admin' : 'main';
  };
  const [view, setView] = useState<'main' | 'login' | 'admin'>(getInitialView);
  const [activeSection, setActiveSection] = useState('home');
  const [bookings, setBookings] = useState<TableBooking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  const [showBookingsLedger, setShowBookingsLedger] = useState(false);

  // Orders History Drawer
  const [showOrdersHistory, setShowOrdersHistory] = useState(false);
  const [userOrders, setUserOrders] = useState<FoodOrder[]>([]);
  const [trackingOrder, setTrackingOrder] = useState<FoodOrder | null>(null);
  const [ordersEmail, setOrdersEmail] = useState('');
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [selectedDate, setSelectedDate] = useState(TODAY_STRING);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('10:00');
  const [upcomingReminder, setUpcomingReminder] = useState<TableBooking | null>(null);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data: TableBooking[] = await res.json();
        setBookings(data);
        const now = new Date();
        const upcoming = data.find((b) => {
          if (b.id.startsWith('mock')) return false;
          try {
            const bookingDate = new Date(`${b.date}T${b.time}:00`);
            const timeDiff = bookingDate.getTime() - now.getTime();
            return timeDiff > 0 && timeDiff <= 24 * 60 * 60 * 1000;
          } catch (_e) {
            return false;
          }
        });
        if (upcoming) setUpcomingReminder(upcoming);
      }
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) setReviews(await res.json());
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) setSettings(await res.json());
    } catch (err) {}
  };

  const fetchUserOrders = async (email: string) => {
    if (!email.trim()) return;
    setOrdersLoading(true);
    try {
      const res = await fetch(`/api/orders?email=${encodeURIComponent(email.trim())}`);
      if (res.ok) setUserOrders(await res.json());
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (!user && view !== 'login') setView('login');
  }, [user]);

  useEffect(() => {
    fetchBookings();
    fetchReviews();
    fetchSettings();
  }, []);

  const handleAddBooking = async (newBooking: TableBooking) => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableId: newBooking.tableId,
          tableName: newBooking.tableName,
          guestName: newBooking.guestName,
          guestEmail: newBooking.guestEmail,
          guestPhone: newBooking.guestPhone,
          date: newBooking.date,
          time: newBooking.time,
          guestsCount: newBooking.guestsCount,
          notes: newBooking.notes,
        }),
      });
      if (res.ok) await fetchBookings();
    } catch (err) {
      console.error('Failed to create booking:', err);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, { method: 'DELETE' });
      if (res.ok) await fetchBookings();
    } catch (err) {
      console.error('Failed to cancel booking:', err);
    }
  };

  const handleAddReview = async (newReview: Review) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: newReview.guestName,
          rating: newReview.rating,
          comment: newReview.comment,
          date: newReview.date,
        }),
      });
      if (res.ok) await fetchReviews();
    } catch (err) {
      console.error('Failed to create review:', err);
    }
  };

  const handleNavigate = (sectionId: string) => {
    if (view !== 'main') {
      setView('main');
      setTimeout(() => handleNavigate(sectionId), 100);
      return;
    }
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const topOffset = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: topOffset, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handleScrollActiveLink = () => {
      const scrollPosition = window.scrollY + 120;
      const sections = ['home', 'menu', 'booking', 'atmosphere'];
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScrollActiveLink);
    return () => window.removeEventListener('scroll', handleScrollActiveLink);
  }, [view]);

  if (view === 'login') {
    return (
      <LoginPage
        onBack={user?.role === 'customer' ? () => setView('main') : undefined}
        onLoginSuccess={(role: string) => {
          if (role === 'admin') setView('admin');
          else setView('main');
        }}
      />
    );
  }

  if (view === 'admin') {
    if (user?.role !== 'admin') { setView('login'); return null; }
    return <AdminDashboard onLogout={() => setView('login')} />;
  }

  return (
    <div className="min-h-screen bg-sand-50 selection:bg-coffee-200 selection:text-coffee-900 smooth-scroll">

      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        openBookingHistory={() => setShowBookingsLedger(true)}
        activeBookingsCount={bookings.filter(b => !b.id.startsWith('mock')).length}
        onLoginClick={() => { if (user?.role === 'admin') setView('admin'); else setView('login'); }}
        openOrdersHistory={() => setShowOrdersHistory(true)}
        openCartDrawer={openCart}
      />

      <main>
        <div id="home">
          <HeroSection onNavClick={handleNavigate} heroImageUrl={settings?.heroImageUrl} />
        </div>
        <MenuSection />
        <BookingSection
          bookings={bookings}
          onAddBooking={handleAddBooking}
          onCancelBooking={handleCancelBooking}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          selectedTimeSlot={selectedTimeSlot}
          setSelectedTimeSlot={setSelectedTimeSlot}
          onRequestLogin={() => setView('login')}
        />
        <ReviewsAndPhilosophy reviews={reviews} onAddReview={handleAddReview} />
      </main>

      <Footer onAdminClick={() => setView('login')} />

      {/* ── Cart Drawer ── */}
      <CartDrawer />

      {/* ── Orders History Drawer ── */}
      <AnimatePresence>
        {showOrdersHistory && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-sand-950/40 backdrop-blur-md"
              onClick={() => { setShowOrdersHistory(false); setTrackingOrder(null); }}
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              id="orders-history-drawer"
              className="relative w-full max-w-lg bg-sand-50 h-full shadow-2xl flex flex-col z-10 border-l border-sand-200"
            >
              {/* Header */}
              <div className="px-6 pt-6 pb-4 border-b border-sand-200 flex items-center justify-between shrink-0">
                <div>
                  <span className="font-mono text-[9px] tracking-[0.25em] text-coffee-500 uppercase font-bold flex items-center gap-1">
                    <Package className="w-3 h-3" /> My Orders
                  </span>
                  <h2 className="font-serif text-lg font-semibold text-sand-800 mt-0.5">
                    {trackingOrder ? 'Live Tracking' : 'Order History'}
                  </h2>
                </div>
                <button
                  id="close-orders-history-btn"
                  onClick={() => { setShowOrdersHistory(false); setTrackingOrder(null); }}
                  className="p-1.5 rounded-full hover:bg-sand-200 text-sand-600 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {trackingOrder ? (
                  /* ── Tracking View ── */
                  <div className="space-y-4">
                    <button
                      onClick={() => setTrackingOrder(null)}
                      className="text-coffee-600 hover:text-coffee-800 font-mono text-[10px] uppercase tracking-widest flex items-center gap-1 cursor-pointer"
                    >
                      ← Back to orders
                    </button>
                    <div className="bg-white border border-sand-200 rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-mono text-[10px] text-coffee-500 uppercase tracking-widest">Order ID</p>
                          <p className="font-mono font-bold text-coffee-800 text-sm">{trackingOrder.id}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider font-bold border ${STATUS_COLORS[trackingOrder.status] || ''}`}>
                          {trackingOrder.status}
                        </span>
                      </div>
                      <div className="text-xs text-sand-600 space-y-1">
                        {(trackingOrder.items as any[]).map((item: any, i: number) => (
                          <div key={i} className="flex justify-between">
                            <span>{item.name} × {item.quantity}</span>
                            <span className="font-mono">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                        <div className="flex justify-between font-bold text-sand-800 border-t border-sand-100 pt-1 mt-1">
                          <span>Total</span>
                          <span className="font-mono text-coffee-700">₹{trackingOrder.totalPrice}</span>
                        </div>
                      </div>
                    </div>

                    {trackingOrder.type === 'delivery' && trackingOrder.deliveryLat && trackingOrder.deliveryLng ? (
                      <div className="space-y-2">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-sand-500">
                          {trackingOrder.status === 'dispatched' ? '🛵 Scooter en route to you...' : 'Delivery Route'}
                        </p>
                        <div className="h-72 rounded-lg overflow-hidden border border-sand-200 shadow-sm">
                          <DeliveryMap
                            mode="tracking"
                            deliveryLat={trackingOrder.deliveryLat}
                            deliveryLng={trackingOrder.deliveryLng}
                            animate={trackingOrder.status === 'dispatched'}
                          />
                        </div>
                        {trackingOrder.deliveryDistance && (
                          <p className="text-[10px] text-sand-400 font-mono text-center">
                            {trackingOrder.deliveryDistance.toFixed(2)} km • Delivery fee: ₹{trackingOrder.deliveryFee}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="py-8 text-center bg-white border border-dashed border-sand-200 rounded-lg">
                        <p className="font-sans text-xs text-sand-400">
                          {trackingOrder.type === 'pickup' ? '📦 Pickup order — no map needed.' : '🍽️ Dine-in order — enjoy your meal!'}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  /* ── Order List View ── */
                  <div className="space-y-5">
                    <div className="bg-white border border-sand-200 rounded-lg p-4 space-y-3">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-sand-500">
                        Enter your email to view orders
                      </p>
                      <div className="flex gap-2">
                        <input
                          id="orders-email-input"
                          type="email"
                          value={ordersEmail}
                          onChange={(e) => setOrdersEmail(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && fetchUserOrders(ordersEmail)}
                          placeholder="you@example.com"
                          className="flex-1 border border-sand-200 rounded px-3 py-2 text-xs focus:outline-none focus:border-coffee-500"
                        />
                        <button
                          id="fetch-orders-btn"
                          onClick={() => fetchUserOrders(ordersEmail)}
                          disabled={ordersLoading}
                          className="px-4 py-2 bg-coffee-800 hover:bg-coffee-900 text-sand-50 font-mono text-[10px] uppercase tracking-widest rounded transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                        >
                          {ordersLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'Find'}
                        </button>
                      </div>
                    </div>

                    {userOrders.length > 0 ? (
                      userOrders.map((order) => {
                        const typeIcons: Record<string, React.ComponentType<any>> = {
                          delivery: Bike,
                          pickup: ShoppingBag,
                          dining: UtensilsCrossed,
                        };
                        const TypeIcon = typeIcons[order.type] || Package;
                        return (
                          <motion.div
                            key={order.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            id={`order-card-${order.id}`}
                            className="bg-white border border-sand-200 rounded-lg p-4 space-y-3 shadow-sm"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-mono text-[10px] text-coffee-500 uppercase tracking-widest">{order.id}</p>
                                <p className="text-[10px] text-sand-400 mt-0.5">
                                  {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                </p>
                              </div>
                              <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider font-bold border shrink-0 ${STATUS_COLORS[order.status] || ''}`}>
                                {order.status}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-sand-600">
                              <TypeIcon className="w-3.5 h-3.5 text-coffee-500 shrink-0" />
                              <span className="capitalize font-medium text-sand-700">{order.type}</span>
                              <span className="text-sand-300">•</span>
                              <span className="truncate">{(order.items as any[]).map((i: any) => i.name).join(', ')}</span>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-dashed border-sand-200">
                              <span className="font-mono font-bold text-coffee-800">₹{order.totalPrice}</span>
                              {order.type === 'delivery' && order.deliveryLat && (
                                <button
                                  id={`track-order-btn-${order.id}`}
                                  onClick={() => setTrackingOrder(order)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-coffee-800 hover:bg-coffee-900 text-sand-50 font-mono text-[9px] uppercase tracking-widest rounded transition-colors cursor-pointer"
                                >
                                  <MapPin className="w-3 h-3" />
                                  {order.status === 'dispatched' ? 'Track Scooter' : 'View Route'}
                                </button>
                              )}
                            </div>
                          </motion.div>
                        );
                      })
                    ) : ordersEmail && !ordersLoading ? (
                      <div className="py-14 text-center border-2 border-dashed border-sand-200 rounded-lg">
                        <Package className="w-8 h-8 text-sand-300 mx-auto mb-3" />
                        <p className="font-serif text-sm text-sand-600">No orders found</p>
                        <p className="text-xs text-sand-400 mt-1">for {ordersEmail}</p>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Bookings Ledger Drawer ── */}
      <AnimatePresence>
        {showBookingsLedger && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              id="ledger-modal-backdrop"
              className="absolute inset-0 bg-sand-950/40 backdrop-blur-md"
              onClick={() => setShowBookingsLedger(false)}
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              id="ledger-modal-content"
              className="relative w-full max-w-md bg-sand-50 h-full shadow-2xl p-6 sm:p-8 flex flex-col justify-between z-10 border-l border-sand-200"
            >
              <div className="space-y-6">
                <header className="flex items-center justify-between border-b border-sand-200 pb-4">
                  <div className="space-y-1">
                    <span className="font-mono text-[9px] tracking-[0.25em] text-coffee-500 uppercase font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" /> Dining Ledger
                    </span>
                    <h3 className="font-serif text-lg font-semibold tracking-wide text-sand-800">My Booking Vouchers</h3>
                  </div>
                  <button
                    id="close-bookings-ledger-btn"
                    onClick={() => setShowBookingsLedger(false)}
                    className="p-1.5 rounded-full hover:bg-sand-200 text-sand-800 cursor-pointer transition-colors"
                    aria-label="Close panel"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </header>

                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                  {bookings.filter((b) => !b.id.startsWith('mock')).length > 0 ? (
                    bookings.filter((b) => !b.id.startsWith('mock')).map((book) => (
                      <motion.div
                        key={book.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        id={`user-reservation-ticket-${book.id}`}
                        className="p-5 bg-white rounded-lg border border-coffee-200/50 shadow-sm relative overflow-hidden space-y-3.5 group"
                      >
                        <div className="absolute top-0 right-0 bg-coffee-100 px-2.5 py-0.5 rounded-bl font-mono text-[8px] uppercase tracking-wider text-coffee-950 font-bold">
                          CONFIRMED
                        </div>
                        <div className="space-y-1">
                          <span className="font-mono text-[8px] tracking-widest text-coffee-500 uppercase font-bold">
                            Table Reference ID: {book.tableId.toUpperCase()}
                          </span>
                          <h4 className="font-serif text-base font-semibold text-sand-800">{book.tableName}</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] bg-sand-50/75 p-2 rounded border border-sand-200">
                          <span className="flex items-center gap-1.5 text-sand-800 font-sans font-light">
                            <Calendar className="w-3.5 h-3.5 text-coffee-500 shrink-0" />{book.date}
                          </span>
                          <span className="flex items-center gap-1.5 text-sand-850 font-sans font-light">
                            <Clock className="w-3.5 h-3.5 text-coffee-500 shrink-0" />{book.time}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-sand-400">
                          <span className="flex items-center gap-1 uppercase font-mono">
                            <Users className="w-3.5 h-3.5 text-sand-300 shrink-0" /> Size: {book.guestsCount}
                          </span>
                          <span className="truncate italic max-w-[200px]" title={book.guestName}>
                            Res. holder: {book.guestName}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-dashed border-sand-200 flex justify-end">
                          <button
                            id={`cancel-reservation-btn-${book.id}`}
                            type="button"
                            onClick={() => handleCancelBooking(book.id)}
                            className="px-3 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-mono text-[9px] tracking-widest uppercase cursor-pointer rounded flex items-center gap-1 transition-all duration-300"
                          >
                            <Trash2 className="w-3 h-3 text-red-500" /> Cancel Reservation
                          </button>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="py-20 text-center border-2 border-dashed border-sand-300 rounded-lg bg-white/40 space-y-4">
                      <div className="w-12 h-12 rounded-full bg-coffee-50 border border-coffee-200 flex items-center justify-center mx-auto">
                        <Coffee className="w-5 h-5 text-coffee-500" />
                      </div>
                      <div>
                        <h4 className="font-serif text-sm font-semibold text-sand-800 mb-1">No active bookings detected</h4>
                        <p className="font-sans text-[11px] text-sand-400 font-light max-w-xs mx-auto leading-relaxed">
                          Once you click "Reserve A Table" and complete your preferred seat alignment, vouchers will render dynamically here.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-sand-200 flex items-center justify-center gap-2 text-[10px] text-sand-400 font-mono tracking-wider uppercase">
                <Smile className="w-4 h-4 text-coffee-500 fill-coffee-100" />
                <span>Slow Living Guarantee Registered</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Upcoming Reminder Toast ── */}
      <AnimatePresence>
        {upcomingReminder && (
          <motion.div
            initial={{ opacity: 0, x: -50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="fixed bottom-6 left-6 z-50 w-[calc(100%-3rem)] sm:w-[380px] bg-coffee-950 text-sand-50 border border-coffee-800 rounded-lg shadow-2xl p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-coffee-900 border border-coffee-800 flex items-center justify-center shrink-0">
                  <Coffee className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <span className="font-mono text-[9px] tracking-widest text-amber-400 uppercase font-bold block">Upcoming Seating</span>
                  <h4 className="font-serif text-sm font-semibold tracking-wide text-sand-100">Slow Brewing Reservation</h4>
                </div>
              </div>
              <button
                id="close-reminder-toast-btn"
                onClick={() => setUpcomingReminder(null)}
                className="p-1 rounded-full hover:bg-coffee-900 text-sand-400 hover:text-sand-200 transition-colors cursor-pointer"
                aria-label="Close reminder"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              <p className="font-sans text-xs text-sand-200 font-light leading-relaxed">
                Welcome back, <span className="font-medium text-sand-50">{upcomingReminder.guestName}</span>. Your curated dining workspace,{' '}
                <span className="text-amber-300 font-medium">{upcomingReminder.tableName}</span>, is prepared for you soon.
              </p>
              <div className="flex justify-between items-center text-[11px] bg-coffee-900/60 p-2 rounded border border-coffee-800 font-mono text-sand-300">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-amber-400" />{upcomingReminder.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />{upcomingReminder.time}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                id="reminder-action-dismiss"
                onClick={() => setUpcomingReminder(null)}
                className="px-3 py-1.5 hover:bg-coffee-900 text-sand-400 hover:text-sand-200 font-mono text-[9px] tracking-widest uppercase cursor-pointer rounded transition-colors"
              >
                Dismiss
              </button>
              <button
                id="reminder-action-view"
                onClick={() => { setUpcomingReminder(null); setShowBookingsLedger(true); }}
                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-coffee-950 font-semibold font-mono text-[9px] tracking-widest uppercase cursor-pointer rounded transition-colors"
              >
                View Voucher
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppInner />
    </CartProvider>
  );
}
