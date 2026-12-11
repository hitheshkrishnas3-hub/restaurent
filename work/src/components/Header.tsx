import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, X, Coffee, Calendar, Info, User, Shield, 
  ShoppingCart, Package, ChevronDown, LogOut, PhoneCall,
  Twitter, Linkedin, Facebook, Instagram, Heart, ArrowRight, Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface HeaderProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  openBookingHistory: () => void;
  activeBookingsCount: number;
  onLoginClick?: () => void;
  openOrdersHistory: () => void;
  openCartDrawer: () => void;
}

export default function Header({
  activeSection,
  onNavigate,
  openBookingHistory,
  activeBookingsCount,
  onLoginClick,
  openOrdersHistory,
  openCartDrawer,
}: HeaderProps) {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'menu', label: 'Curation Menu' },
    { id: 'booking', label: 'Seat Booking' },
    { id: 'atmosphere', label: 'Philosophy' },
  ];

  const handleItemClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Container Wrapper */}
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        id="main-app-header"
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      >
        {/* ── Top Utility Black Bar (Social Icons & Phone) ── */}
        <div className={`bg-stone-950 text-stone-300 text-xs py-1.5 px-4 sm:px-8 border-b border-stone-800/60 transition-all duration-300 ${
          isScrolled ? 'hidden md:block py-1 opacity-90' : 'block'
        }`}>
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Social Icons */}
            <div className="flex items-center space-x-3 text-stone-400">
              <a href="#twitter" className="w-5 h-5 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors text-stone-300 hover:text-white" title="Twitter / X">
                <Twitter className="w-3 h-3" />
              </a>
              <a href="#linkedin" className="w-5 h-5 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors text-stone-300 hover:text-white" title="LinkedIn">
                <Linkedin className="w-3 h-3" />
              </a>
              <a href="#facebook" className="w-5 h-5 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors text-stone-300 hover:text-white" title="Facebook">
                <Facebook className="w-3 h-3" />
              </a>
              <a href="#instagram" className="w-5 h-5 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors text-stone-300 hover:text-white" title="Instagram">
                <Instagram className="w-3 h-3" />
              </a>
            </div>

            {/* Phone Number Call to Action */}
            <div className="flex items-center gap-2 text-stone-300 font-mono text-[11px] tracking-wider">
              <div className="w-5 h-5 rounded-full bg-stone-800 flex items-center justify-center text-amber-400">
                <PhoneCall className="w-3 h-3" />
              </div>
              <span className="text-stone-400 font-sans hidden sm:inline">Reservations:</span>
              <a href="tel:+14079178217" className="font-semibold text-stone-100 hover:text-amber-300 transition-colors">
                +1 (407) 917-8217
              </a>
            </div>
          </div>
        </div>

        {/* ── Main Navigation Header (Clean Light Bar) ── */}
        <div className={`transition-all duration-300 ${
          isScrolled
            ? 'bg-sand-50/95 backdrop-blur-md py-3 shadow-md border-b border-sand-300/60'
            : 'bg-sand-50/90 backdrop-blur-sm py-4 border-b border-sand-200/50'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between">
            
            {/* Logo */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              id="header-logo-btn"
              onClick={() => handleItemClick('home')}
              className="flex items-center gap-3 cursor-pointer group text-left focus:outline-none shrink-0"
            >
              {/* Rolling pin / Heart icon badge */}
              <div className="w-9 h-9 rounded-full bg-amber-500/15 text-coffee-800 border border-amber-600/30 flex items-center justify-center group-hover:bg-coffee-800 group-hover:text-amber-300 transition-all duration-300 shadow-2xs">
                <Heart className="w-4 h-4 fill-amber-500/40 group-hover:fill-amber-300 transition-colors" />
              </div>
              
              <div className="flex flex-col">
                <span className="font-serif text-xl sm:text-2xl tracking-tight font-bold text-sand-900 transition-colors group-hover:text-coffee-600 whitespace-nowrap">
                  FruitRestaurant
                </span>
                <span className="font-sans text-[10px] tracking-wider uppercase text-sand-500 -mt-1 font-medium whitespace-nowrap">
                  Slow Brewing Curation
                </span>
              </div>
            </motion.button>

            {/* Central Clean Text Navigation Links */}
            <nav id="desktop-nav" className="hidden lg:flex items-center space-x-8 font-sans text-sm font-medium text-sand-800 whitespace-nowrap">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-link-${item.id}`}
                    onClick={() => handleItemClick(item.id)}
                    className={`relative py-1 tracking-wide transition-colors duration-200 cursor-pointer ${
                      isActive 
                        ? 'text-coffee-800 font-semibold' 
                        : 'text-sand-700 hover:text-coffee-600'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="active-nav-line"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-coffee-800 rounded-full"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Action Buttons */}
            <div className="hidden md:flex items-center space-x-3 shrink-0">
              {/* Cart Button */}
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                id="header-cart-btn"
                onClick={openCartDrawer}
                className="relative px-3.5 py-2 cursor-pointer border border-sand-300 hover:border-coffee-400 bg-white/90 hover:bg-sand-100 text-xs font-semibold tracking-wider uppercase transition-all duration-200 rounded-full flex items-center gap-1.5 text-sand-800 shadow-2xs whitespace-nowrap shrink-0"
              >
                <ShoppingCart className="w-4 h-4 text-coffee-600 shrink-0" />
                <span className="whitespace-nowrap">Cart</span>
                {totalItems > 0 && (
                  <span className="w-5 h-5 bg-amber-500 text-coffee-950 font-mono text-[10px] font-extrabold rounded-full flex items-center justify-center shadow shrink-0">
                    {totalItems}
                  </span>
                )}
              </motion.button>

              {/* Main Primary CTA Button: "Book Now" / "Reserve Table" */}
              <motion.button
                whileHover={{ y: -1, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                id="header-quick-reserve-btn"
                onClick={() => handleItemClick('booking')}
                className="px-6 py-2.5 bg-coffee-900 hover:bg-coffee-800 text-sand-50 cursor-pointer text-xs font-bold tracking-widest uppercase rounded-full shadow-md hover:shadow-lg transition-all duration-200 whitespace-nowrap shrink-0 border border-coffee-800 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Book Now</span>
              </motion.button>

              {/* User Profile Dropdown */}
              <div className="relative shrink-0">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  id="header-login-btn"
                  onClick={() => {
                    if (user) {
                      setUserDropdownOpen(!userDropdownOpen);
                    } else if (onLoginClick) {
                      onLoginClick();
                    }
                  }}
                  className={`px-3.5 py-2 cursor-pointer border rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-200 flex items-center gap-2 shadow-2xs whitespace-nowrap max-w-[200px] ${
                    user
                      ? 'bg-coffee-900 text-sand-100 border-coffee-800 hover:bg-coffee-950'
                      : 'bg-sand-100/90 border-sand-300 hover:border-coffee-400 text-sand-800 hover:bg-white'
                  }`}
                >
                  {user ? (
                    <>
                      <div className="w-5 h-5 rounded-full bg-amber-400 text-coffee-950 flex items-center justify-center font-bold font-mono text-[10px] shrink-0">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold max-w-[100px] truncate block text-left">
                        {user.username}
                      </span>
                      {user.role === 'admin' && (
                        <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-mono shrink-0">
                          ADMIN
                        </span>
                      )}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${userDropdownOpen ? 'rotate-180' : ''}`} />
                    </>
                  ) : (
                    <>
                      <User className="w-3.5 h-3.5 text-sand-600 shrink-0" />
                      <span className="whitespace-nowrap">Sign In</span>
                    </>
                  )}
                </motion.button>

                {/* User Dropdown Menu */}
                <AnimatePresence>
                  {user && userDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-56 bg-sand-50 rounded-2xl shadow-xl border border-sand-300/80 p-3 z-50 overflow-hidden"
                    >
                      <div className="px-3 py-2 border-b border-sand-200/80 mb-1">
                        <p className="text-xs font-serif font-bold text-sand-900">{user.username}</p>
                        <p className="text-[10px] font-mono text-sand-500 uppercase tracking-widest">
                          Role: {user.role}
                        </p>
                      </div>

                      {user.role === 'admin' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            if (onLoginClick) onLoginClick();
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-mono tracking-wider uppercase text-coffee-800 hover:bg-coffee-100/70 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Shield className="w-3.5 h-3.5 text-coffee-600" />
                          Admin Dashboard
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          openOrdersHistory();
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-mono tracking-wider uppercase text-sand-800 hover:bg-sand-200/60 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Package className="w-3.5 h-3.5 text-sand-500" />
                        My Orders
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          openBookingHistory();
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-mono tracking-wider uppercase text-sand-800 hover:bg-sand-200/60 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-sand-500" />
                        My Bookings ({activeBookingsCount})
                      </button>

                      <div className="pt-2 border-t border-sand-200/80 mt-1">
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            logout();
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-mono tracking-wider uppercase text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5 text-red-500" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Mobile Hamburger Toggle */}
            <div className="flex lg:hidden items-center space-x-2">
              <button
                id="mobile-cart-badge"
                onClick={openCartDrawer}
                className="relative p-2 text-coffee-900 border border-coffee-300 bg-coffee-50 rounded-full"
              >
                <ShoppingCart className="w-4 h-4" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-coffee-950 font-mono text-[9px] font-extrabold rounded-full flex items-center justify-center shadow">
                    {totalItems}
                  </span>
                )}
              </button>

              <button
                id="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-sand-800 hover:text-coffee-600 transition-colors focus:outline-none rounded-full bg-sand-200/60 border border-sand-300/60"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            id="mobile-nav-root"
            className="fixed inset-0 z-50 bg-sand-950/50 backdrop-blur-md lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-sand-50 p-6 sm:p-8 shadow-2xl flex flex-col justify-between overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-sand-200/80 pb-4 pt-2">
                  <div>
                    <span className="font-serif text-lg tracking-widest font-bold uppercase text-sand-900">
                      FruitRestaurant
                    </span>
                    <p className="font-mono text-[9px] text-sand-500 uppercase tracking-widest mt-0.5">
                      Slow Brewing Curation
                    </p>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 text-sand-500 hover:text-sand-900 rounded-full hover:bg-sand-200/60 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {user && (
                  <div className="p-3 bg-sand-200/60 rounded-xl border border-sand-300/60 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-coffee-800 text-amber-300 font-bold font-mono text-xs flex items-center justify-center">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-sand-900">{user.username}</p>
                        <p className="text-[10px] font-mono text-sand-500 uppercase">{user.role}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="text-[10px] font-mono uppercase text-red-600 hover:underline"
                    >
                      Sign Out
                    </button>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-sand-400 px-2">Navigation</p>
                  {navItems.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        id={`mobile-nav-${item.id}`}
                        onClick={() => handleItemClick(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${
                          isActive
                            ? 'bg-coffee-900 text-sand-50 shadow-sm'
                            : 'text-sand-800 hover:bg-sand-200/60'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowRight className={`w-3.5 h-3.5 opacity-50 ${isActive ? 'text-amber-300 opacity-100' : ''}`} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-6 border-t border-sand-200/80 mt-6">
                <button
                  id="mobile-drawer-cart-btn"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openCartDrawer();
                  }}
                  className="w-full py-3 px-4 border border-sand-300 text-xs font-bold tracking-widest uppercase rounded-xl bg-white hover:bg-sand-100 text-sand-900 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-coffee-600" />
                    <span>My Cart</span>
                  </div>
                  {totalItems > 0 && (
                    <span className="w-5 h-5 bg-amber-500 text-coffee-950 font-mono text-[10px] font-bold rounded-full flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </button>

                <button
                  id="mobile-drawer-reserve-btn"
                  onClick={() => handleItemClick('booking')}
                  className="w-full py-3 px-4 bg-coffee-900 text-sand-50 text-xs font-bold tracking-widest uppercase rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Book Now</span>
                </button>

                {!user && (
                  <button
                    id="mobile-drawer-login-btn"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (onLoginClick) onLoginClick();
                    }}
                    className="w-full py-2.5 text-center text-xs font-mono tracking-widest uppercase text-sand-600 hover:text-coffee-800 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Sign In / Register</span>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

