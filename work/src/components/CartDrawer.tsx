/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * CartDrawer — Slide-out cart panel.
 *  - Lists items with +/- controls.
 *  - Lets user choose Delivery / Pickup / Dining.
 *  - For Delivery: shows an interactive DeliveryMap to pin address and compute fee.
 *  - Checkout form: name, email, phone.
 *  - Places order via POST /api/orders.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, Minus, Plus, Trash2, ShoppingBag, MapPin, Bike, Coffee, UtensilsCrossed,
  CheckCircle2, Loader2, AlertCircle, ChevronDown, ChevronUp
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import DeliveryMap from './DeliveryMap';

type OrderType = 'delivery' | 'pickup' | 'dining';

export default function CartDrawer() {
  const { items, updateQuantity, removeItem, clearCart, subtotal, isCartOpen, closeCart } = useCart();

  // Checkout form state
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableId, setTableId] = useState('');
  const [address, setAddress] = useState('');

  // Delivery map state
  const [deliveryLat, setDeliveryLat] = useState<number | null>(null);
  const [deliveryLng, setDeliveryLng] = useState<number | null>(null);
  const [deliveryDistKm, setDeliveryDistKm] = useState<number | null>(null);
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [showMap, setShowMap] = useState(false);

  // UI state
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [placedOrderId, setPlacedOrderId] = useState('');

  const total = subtotal + (orderType === 'delivery' ? deliveryFee : 0);

  const handleLocationSet = (lat: number, lng: number, distKm: number, fee: number) => {
    setDeliveryLat(lat);
    setDeliveryLng(lng);
    setDeliveryDistKm(distKm);
    setDeliveryFee(fee);
    setAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (orderType === 'delivery' && deliveryLat === null) {
      setError('Please pin your delivery location on the map.');
      return;
    }

    setLoading(true);
    setError('');

    const payload: any = {
      items: items.map((i) => ({
        menuItemId: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      })),
      type: orderType,
      customerName,
      customerEmail,
      customerPhone,
      address: address || undefined,
      tableId: orderType === 'dining' ? tableId || undefined : undefined,
      deliveryLat: orderType === 'delivery' ? deliveryLat : undefined,
      deliveryLng: orderType === 'delivery' ? deliveryLng : undefined,
      deliveryDistance: orderType === 'delivery' ? deliveryDistKm : undefined,
      deliveryFee: orderType === 'delivery' ? deliveryFee : undefined,
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setPlacedOrderId(data.id);
        clearCart();
        setStep('success');
        setDeliveryLat(null);
        setDeliveryLng(null);
        setDeliveryDistKm(null);
        setDeliveryFee(0);
        setAddress('');
        setCustomerName('');
        setCustomerEmail('');
        setCustomerPhone('');
        setTableId('');
      } else {
        const err = await res.json();
        setError(err.detail || 'Failed to place order. Please try again.');
      }
    } catch (_e) {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    closeCart();
    setTimeout(() => {
      setStep('cart');
      setError('');
    }, 400);
  };

  const orderTypeConfig: { id: OrderType; label: string; icon: React.ComponentType<any>; desc: string }[] = [
    { id: 'delivery', label: 'Delivery', icon: Bike, desc: 'Home delivery with live tracking' },
    { id: 'pickup', label: 'Pickup', icon: ShoppingBag, desc: 'Ready in 20–30 min' },
    { id: 'dining', label: 'Dine In', icon: UtensilsCrossed, desc: 'Served at your table' },
  ];

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-sand-950/50 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            id="cart-drawer"
            className="relative w-full max-w-lg bg-sand-50 h-full shadow-2xl flex flex-col z-10 border-l border-sand-200"
          >
            {/* ── Header ── */}
            <div className="px-6 pt-6 pb-4 border-b border-sand-200 flex items-center justify-between shrink-0">
              <div>
                <span className="font-mono text-[9px] tracking-[0.25em] text-coffee-500 uppercase font-bold">
                  {step === 'success' ? '✓ Order Placed' : 'Your Cart'}
                </span>
                <h2 className="font-serif text-lg font-semibold text-sand-800 mt-0.5">
                  {step === 'cart'
                    ? `${items.length} item${items.length !== 1 ? 's' : ''} selected`
                    : step === 'checkout'
                    ? 'Complete Your Order'
                    : 'Order Confirmed!'}
                </h2>
              </div>
              <button
                id="close-cart-drawer-btn"
                onClick={handleClose}
                className="p-1.5 rounded-full hover:bg-sand-200 text-sand-600 cursor-pointer transition-colors"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* ── Body ── */}
            <div className="flex-1 overflow-y-auto">
              {/* ── STEP: Cart ── */}
              {step === 'cart' && (
                <div className="p-6 space-y-4">
                  {items.length === 0 ? (
                    <div className="py-20 text-center space-y-4">
                      <div className="w-14 h-14 rounded-full bg-coffee-50 border border-coffee-200 flex items-center justify-center mx-auto">
                        <ShoppingBag className="w-6 h-6 text-coffee-400" />
                      </div>
                      <p className="font-serif text-sm text-sand-600">Your cart is empty</p>
                      <p className="font-sans text-xs text-sand-400">
                        Browse the menu and add items to get started.
                      </p>
                      <button
                        onClick={handleClose}
                        className="mt-2 px-4 py-2 bg-coffee-800 text-sand-50 font-mono text-[10px] tracking-widest uppercase rounded hover:bg-coffee-900 transition-colors cursor-pointer"
                      >
                        Explore Menu
                      </button>
                    </div>
                  ) : (
                    <>
                      {items.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="flex items-center gap-3 bg-white border border-sand-200 rounded-lg p-3 shadow-sm"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-14 h-14 object-cover rounded"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-serif text-sm font-semibold text-sand-800 truncate">
                              {item.name}
                            </p>
                            <p className="font-mono text-xs text-coffee-700 font-bold mt-0.5">
                              ₹{item.price}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              id={`cart-qty-minus-${item.id}`}
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-6 h-6 rounded-full bg-sand-100 hover:bg-sand-200 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3 text-sand-700" />
                            </button>
                            <span className="font-mono text-sm font-bold text-sand-800 w-5 text-center">
                              {item.quantity}
                            </span>
                            <button
                              id={`cart-qty-plus-${item.id}`}
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-6 h-6 rounded-full bg-coffee-100 hover:bg-coffee-200 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3 text-coffee-700" />
                            </button>
                            <button
                              id={`cart-remove-${item.id}`}
                              onClick={() => removeItem(item.id)}
                              className="ml-1 p-1 rounded text-sand-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      ))}

                      {/* Order Type Selector */}
                      <div className="pt-2">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-sand-500 mb-3">
                          Order Method
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {orderTypeConfig.map(({ id, label, icon: Icon, desc }) => (
                            <button
                              key={id}
                              id={`order-type-${id}`}
                              onClick={() => setOrderType(id)}
                              className={`p-3 rounded-lg border-2 text-center transition-all cursor-pointer ${
                                orderType === id
                                  ? 'border-coffee-700 bg-coffee-50'
                                  : 'border-sand-200 bg-white hover:border-coffee-300'
                              }`}
                            >
                              <Icon
                                className={`w-5 h-5 mx-auto mb-1 ${
                                  orderType === id ? 'text-coffee-700' : 'text-sand-400'
                                }`}
                              />
                              <p
                                className={`font-mono text-[9px] uppercase tracking-wider font-bold ${
                                  orderType === id ? 'text-coffee-800' : 'text-sand-600'
                                }`}
                              >
                                {label}
                              </p>
                              <p className="text-[8px] text-sand-400 mt-0.5 leading-tight">{desc}</p>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Delivery Map */}
                      {orderType === 'delivery' && (
                        <div className="space-y-3">
                          <button
                            id="toggle-delivery-map-btn"
                            onClick={() => setShowMap((v) => !v)}
                            className="w-full flex items-center justify-between px-4 py-3 bg-white border border-sand-200 rounded-lg text-xs font-semibold text-sand-700 hover:border-coffee-300 transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-coffee-500" />
                              {deliveryLat
                                ? `Pinned: ${deliveryDistKm?.toFixed(2)} km — ₹${deliveryFee} delivery`
                                : 'Click to pin your delivery location'}
                            </span>
                            {showMap ? (
                              <ChevronUp className="w-4 h-4 text-sand-400" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-sand-400" />
                            )}
                          </button>

                          <AnimatePresence>
                            {showMap && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 280, opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden rounded-lg border border-sand-200"
                              >
                                <DeliveryMap mode="pinpoint" onLocationSet={handleLocationSet} />
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {deliveryLat && (
                            <p className="text-[10px] text-sand-500 font-mono text-center">
                              📍 Location pinned • {deliveryDistKm?.toFixed(2)} km from restaurant
                            </p>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* ── STEP: Checkout ── */}
              {step === 'checkout' && (
                <form id="checkout-form" onSubmit={handlePlaceOrder} className="p-6 space-y-5">
                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-xs text-red-700">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      {error}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="font-mono text-[10px] uppercase tracking-widest text-sand-500 block">
                      Full Name *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full border border-sand-200 rounded-lg p-3 text-sm focus:outline-none focus:border-coffee-500 bg-white"
                      placeholder="e.g. Priya Joseph"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-mono text-[10px] uppercase tracking-widest text-sand-500 block">
                      Email Address *
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full border border-sand-200 rounded-lg p-3 text-sm focus:outline-none focus:border-coffee-500 bg-white"
                      placeholder="you@example.com"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-mono text-[10px] uppercase tracking-widest text-sand-500 block">
                      Phone Number *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full border border-sand-200 rounded-lg p-3 text-sm focus:outline-none focus:border-coffee-500 bg-white"
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  {orderType === 'delivery' && (
                    <div className="space-y-1">
                      <label className="font-mono text-[10px] uppercase tracking-widest text-sand-500 block">
                        Delivery Address (auto-filled from pin)
                      </label>
                      <input
                        id="checkout-address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full border border-sand-200 rounded-lg p-3 text-sm focus:outline-none focus:border-coffee-500 bg-white"
                        placeholder="Or type your address manually"
                      />
                    </div>
                  )}

                  {orderType === 'dining' && (
                    <div className="space-y-1">
                      <label className="font-mono text-[10px] uppercase tracking-widest text-sand-500 block">
                        Table Number (optional)
                      </label>
                      <input
                        id="checkout-table"
                        type="text"
                        value={tableId}
                        onChange={(e) => setTableId(e.target.value)}
                        className="w-full border border-sand-200 rounded-lg p-3 text-sm focus:outline-none focus:border-coffee-500 bg-white"
                        placeholder="e.g. t3, window-1"
                      />
                    </div>
                  )}

                  {/* Order Summary */}
                  <div className="bg-white border border-sand-200 rounded-lg p-4 space-y-2 text-xs">
                    <p className="font-mono uppercase tracking-widest text-sand-500 text-[10px] mb-3">
                      Order Summary
                    </p>
                    {items.map((i) => (
                      <div key={i.id} className="flex justify-between text-sand-700">
                        <span>
                          {i.name} × {i.quantity}
                        </span>
                        <span className="font-mono font-semibold">₹{i.price * i.quantity}</span>
                      </div>
                    ))}
                    <div className="border-t border-dashed border-sand-200 pt-2 mt-2 space-y-1">
                      <div className="flex justify-between text-sand-600">
                        <span>Subtotal</span>
                        <span className="font-mono">₹{subtotal}</span>
                      </div>
                      {orderType === 'delivery' && (
                        <div className="flex justify-between text-sand-600">
                          <span>
                            Delivery ({deliveryDistKm?.toFixed(1) ?? '?'} km)
                          </span>
                          <span className="font-mono">₹{deliveryFee}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-sand-900 text-sm pt-1">
                        <span>Total</span>
                        <span className="font-mono text-coffee-800">₹{total}</span>
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {/* ── STEP: Success ── */}
              {step === 'success' && (
                <div className="p-8 text-center space-y-6">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-300 flex items-center justify-center mx-auto"
                  >
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                  </motion.div>
                  <div className="space-y-2">
                    <h3 className="font-serif text-xl font-semibold text-sand-800">
                      Order Confirmed!
                    </h3>
                    <p className="font-sans text-xs text-sand-500 leading-relaxed max-w-xs mx-auto">
                      Your order <span className="font-mono text-coffee-700 font-bold">{placedOrderId}</span> has been placed successfully.
                      You can track it from the <strong>My Orders</strong> panel.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button
                      id="success-view-orders-btn"
                      onClick={handleClose}
                      className="w-full py-3 bg-coffee-800 hover:bg-coffee-900 text-sand-50 font-mono text-[10px] uppercase tracking-widest rounded transition-colors cursor-pointer"
                    >
                      View My Orders
                    </button>
                    <button
                      id="success-continue-btn"
                      onClick={() => {
                        setStep('cart');
                        handleClose();
                      }}
                      className="w-full py-3 border border-sand-200 text-sand-600 hover:bg-sand-100 font-mono text-[10px] uppercase tracking-widest rounded transition-colors cursor-pointer"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── Footer ── */}
            {step !== 'success' && items.length > 0 && (
              <div className="p-6 border-t border-sand-200 space-y-3 shrink-0 bg-white">
                {/* Price row */}
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-sand-500">
                    {step === 'checkout' ? 'Total to Pay' : 'Estimated Total'}
                  </span>
                  <span className="font-serif text-xl font-bold text-coffee-800">
                    ₹{total}
                  </span>
                </div>

                {step === 'cart' ? (
                  <button
                    id="proceed-to-checkout-btn"
                    onClick={() => {
                      setError('');
                      setStep('checkout');
                    }}
                    disabled={orderType === 'delivery' && deliveryLat === null}
                    className="w-full py-3 bg-coffee-800 hover:bg-coffee-900 text-sand-50 font-mono text-[11px] uppercase tracking-widest rounded shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {orderType === 'delivery' && deliveryLat === null
                      ? 'Pin your location first'
                      : 'Proceed to Checkout →'}
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      onClick={() => { setStep('cart'); setError(''); }}
                      className="flex-1 py-3 border border-sand-200 text-sand-600 hover:bg-sand-100 font-mono text-[10px] uppercase tracking-widest rounded transition-colors cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      id="place-order-btn"
                      type="submit"
                      form="checkout-form"
                      disabled={loading}
                      className="flex-1 py-3 bg-coffee-800 hover:bg-coffee-900 text-sand-50 font-mono text-[10px] uppercase tracking-widest rounded shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Placing...
                        </>
                      ) : (
                        'Place Order ✓'
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
