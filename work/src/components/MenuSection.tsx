/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, SlidersHorizontal, Info, Bean, Compass, Clock, X, Heart, ShoppingCart, Plus } from 'lucide-react';
import { MenuItem, MenuCategory } from '../types';
import { useCart } from '../context/CartContext';

export default function MenuSection() {
  const { addItem } = useCart();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | 'all'>('all');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const handleAddToCart = (item: MenuItem) => {
    addItem({ id: item.id, name: item.name, price: item.price, image: item.image });
    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => setAddedIds((prev) => ({ ...prev, [item.id]: false })), 1200);
  };

  // Fetch menu items from the API on mount
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch('/api/menu');
        if (res.ok) {
          const data: MenuItem[] = await res.json();
          setMenuItems(data);
        }
      } catch (err) {
        console.error('Failed to fetch menu:', err);
      }
    };
    fetchMenu();
  }, []);

  // Available general filters for the sidebar
  const filterTags = ['Fresh', 'Healthy', 'Signature', 'Best Seller', 'Local Favorite'];

  const categories: { id: MenuCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'All Curations' },
    { id: 'breakfast', label: 'Breakfast' },
    { id: 'starters', label: 'Anytime Bites' },
    { id: 'mains', label: 'Mains & Sizzlers' },
    { id: 'juices', label: 'Healthy Juices' },
    { id: 'beverages', label: 'Beverages' },
    { id: 'desserts', label: 'Sundaes & Puds' },
  ];

  // Filter items based on category, tag filter, and search text
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag =
        selectedTag === 'all' ||
        item.tags.some((t) => t.toLowerCase().includes(selectedTag.toLowerCase()));

      return matchesCategory && matchesSearch && matchesTag;
    });
  }, [menuItems, activeCategory, searchQuery, selectedTag]);

  // Generate taste profiling for menu modal
  const getFlavorProfile = (item: MenuItem) => {
    switch (item.category) {
      case 'breakfast':
        return {
          bitterness: 10,
          sweetness: 60,
          acidity: 20,
          origin: 'Wayanad High-Range Honey / Local Sourdough',
          temp: 'Served Warm',
          roast: 'Made fresh-to-order',
          pairing: 'Mint Lime Sparkle (Juices)',
        };
      case 'starters':
        return {
          bitterness: 15,
          sweetness: 40,
          acidity: 30,
          origin: 'Malabar Farm-Sourced Ingredients',
          temp: 'Crispy & Hot',
          roast: 'Flash-fried or grilled to perfection',
          pairing: 'Dragon Fruit Fresh Juice (Juices)',
        };
      case 'mains':
        return {
          bitterness: 25,
          sweetness: 30,
          acidity: 35,
          origin: 'Pala Eco-Farms & Premium Wholesalers',
          temp: 'Served Smoking Hot',
          roast: 'Stir-fried on live charcoal cast iron',
          pairing: 'Iced Salted Caramel Latte (Beverages)',
        };
      case 'juices':
        return {
          bitterness: 5,
          sweetness: 75,
          acidity: 65,
          origin: 'Kanthalloor Orchards & Local Groves',
          temp: 'Chilled over natural ice blocks',
          roast: '100% cold-pressed raw pulp extract',
          pairing: 'Avocado Toast (Breakfast)',
        };
      case 'beverages':
        return {
          bitterness: 40,
          sweetness: 70,
          acidity: 25,
          origin: 'Coorg Single-Origin Arabica / Kempton Creamery',
          temp: 'Chilled or Hot Brewed',
          roast: 'Barista-infused hand shake or brew',
          pairing: 'Banana Fritters with Chilli Honey Dip (Starters)',
        };
      case 'desserts':
        return {
          bitterness: 10,
          sweetness: 95,
          acidity: 15,
          origin: 'In-house Patisserie & Dairy Craft',
          temp: 'Frozen or Cold Chilled',
          roast: 'Hand-churned premium dairy setting',
          pairing: 'Royal Avil Milk (Beverages)',
        };
      default:
        return {
          bitterness: 30,
          sweetness: 50,
          acidity: 40,
          origin: 'Artisanal Selection',
          temp: 'Fresh',
          roast: 'House Recipe',
          pairing: 'Fresh Lime Soda',
        };
    }
  };

  return (
    <section id="menu" className="py-24 bg-sand-100 relative overflow-hidden">
      {/* Background Decorative Accent */}
      <span className="absolute right-[-10vw] top-[10vw] font-serif text-[18vw] font-bold text-sand-200/40 select-none pointer-events-none">
        Curation
      </span>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <header className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="font-mono text-xs tracking-[0.25em] text-coffee-500 uppercase font-medium">
            Pure Fruit Gastronomy
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-medium tracking-tight text-sand-800">
            Our Signature Menu &amp; Curation
          </h2>
          <div className="w-12 h-[1px] bg-coffee-500 mx-auto my-3" />
          <p className="font-sans text-xs sm:text-sm text-sand-800/70 font-light leading-relaxed">
            Explore our handcrafted, premium selection of fresh juices, slow bites, live sizzlers, and artisanal desserts. Locally sourced from organic farms around Edappady and Pala.
          </p>
        </header>

        {/* Filters and Controls */}
        <div id="menu-controls" className="space-y-6 mb-12">
          {/* Category Tabs Block */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  key={cat.id}
                  id={`category-tab-${cat.id}`}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setSelectedTag('all'); // reset tag filter on category change
                  }}
                  className={`relative px-5 py-2.5 rounded text-xs font-semibold tracking-widest uppercase cursor-pointer transition-colors duration-300 ${
                    isActive
                      ? 'text-sand-50 font-bold z-10'
                      : 'text-sand-800 hover:text-coffee-700'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeCategoryPill"
                      className="absolute inset-0 bg-coffee-800 rounded shadow-md -z-10"
                      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                    />
                  )}
                  {!isActive && (
                    <div className="absolute inset-0 bg-white/75 hover:bg-sand-200/50 rounded -z-20 transition-all border border-sand-200/50" />
                  )}
                  {cat.label}
                </motion.button>
              );
            })}
          </div>

          {/* Search Index & Tag Pill Filters */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-sand-50 rounded-lg border border-sand-200/50">
            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
              <input
                id="menu-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search fresh juices, sizzlers, pancakes, sundaes..."
                className="w-full pl-10 pr-4 py-2 border border-sand-200 focus:outline-none focus:border-coffee-500 bg-white text-xs tracking-wider rounded font-sans transition-colors"
              />
            </div>

            {/* Diet / Tag Filters */}
            <div className="flex flex-wrap items-center justify-center gap-2 w-full md:w-auto">
              <span className="text-[10px] uppercase font-mono tracking-wider text-sand-400 mr-2 flex items-center gap-1">
                <SlidersHorizontal className="w-3 h-3" /> Filters:
              </span>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                id="tag-pill-all"
                onClick={() => setSelectedTag('all')}
                className={`relative px-3.5 py-1.5 text-[10px] tracking-wider uppercase rounded-full font-medium cursor-pointer transition-colors ${
                  selectedTag === 'all' ? 'text-coffee-800 font-bold' : 'text-sand-800'
                }`}
              >
                {selectedTag === 'all' && (
                  <motion.div
                    layoutId="activeTagPill"
                    className="absolute inset-0 bg-coffee-100 border border-coffee-300 rounded-full -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  />
                )}
                {selectedTag !== 'all' && (
                  <div className="absolute inset-0 bg-white border border-sand-200 rounded-full hover:bg-sand-100 -z-20 transition-all" />
                )}
                All Diets
              </motion.button>
              {filterTags.map((tag) => {
                const isSelected = selectedTag === tag;
                return (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    key={tag}
                    id={`tag-pill-${tag.toLowerCase().replace(' ', '-')}`}
                    onClick={() => setSelectedTag(tag)}
                    className={`relative px-3.5 py-1.5 text-[10px] tracking-wider uppercase rounded-full font-medium cursor-pointer transition-colors ${
                      isSelected ? 'text-coffee-800 font-bold' : 'text-sand-800'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="activeTagPill"
                        className="absolute inset-0 bg-coffee-100 border border-coffee-300 rounded-full -z-10"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      />
                    )}
                    {!isSelected && (
                      <div className="absolute inset-0 bg-white border border-sand-200 rounded-full hover:bg-sand-100 -z-20 transition-all" />
                    )}
                    {tag}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Menu Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -6, scale: 1.015 }}
                transition={{ 
                  duration: 0.5, 
                  delay: index * 0.03,
                  type: 'spring',
                  stiffness: 300,
                  damping: 20
                }}
                key={item.id}
                id={`menu-card-${item.id}`}
                className="bg-sand-50 rounded-lg overflow-hidden border border-sand-200/40 hover:border-coffee-300 shadow-md hover:shadow-xl flex flex-col justify-between group h-full transition-shadow duration-300"
              >
                {/* Visual Thumbnail */}
                <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
                  {item.signature && (
                    <span className="absolute top-3 left-3 z-10 bg-coffee-800 text-sand-50 font-mono text-[9px] font-semibold uppercase tracking-[0.15em] px-2.5 py-1 rounded shadow-sm">
                      Signature Curation
                    </span>
                  )}
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Subtle hover accent glass overlay */}
                  <div className="absolute inset-0 bg-coffee-900/5 group-hover:bg-transparent transition-colors duration-300" />
                </div>

                {/* Information block */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-base font-semibold tracking-wide text-sand-800 hover:text-coffee-500 transition-colors">
                        {item.name}
                      </h3>
                      <span className="font-mono text-sm font-semibold text-coffee-800 shrink-0">
                        ₹{item.price}
                      </span>
                    </div>

                    <p className="font-sans text-xs text-sand-800/80 leading-relaxed font-light line-clamp-2">
                      {item.description}
                    </p>

                    {/* Nutrition & Allergens minimal strip */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-mono text-sand-500 pt-2 border-t border-sand-200/40">
                      <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50/50 px-1.5 py-0.5 rounded">
                        {item.calories} kcal
                      </span>
                      <span className="text-sand-300">•</span>
                      <span className="truncate max-w-[140px] text-[9.5px]" title={item.allergens?.join(', ')}>
                        <span className="font-semibold text-sand-600">Allergy:</span> {item.allergens?.join(', ')}
                      </span>
                    </div>
                  </div>

                  {/* Tags & Action Row */}
                  <div className="space-y-3 pt-2">
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-sand-100 text-sand-800 font-mono text-[9px] tracking-wider uppercase px-2 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Action buttons row */}
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.02, backgroundColor: '#FAF0E4', borderColor: '#8E7A63' }}
                        whileTap={{ scale: 0.98 }}
                        id={`recipe-details-btn-${item.id}`}
                        onClick={() => setSelectedItem(item)}
                        className="flex-1 py-2 bg-transparent border border-sand-300 text-sand-800 font-medium tracking-widest text-[9px] uppercase cursor-pointer rounded flex items-center justify-center gap-1.5 transition-colors duration-300"
                      >
                        <Info className="w-3 h-3 text-coffee-500" />
                        Taste Palette
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        id={`add-to-cart-btn-${item.id}`}
                        onClick={() => handleAddToCart(item)}
                        className={`py-2 px-3 border font-bold tracking-widest text-[9px] uppercase cursor-pointer rounded flex items-center gap-1.5 transition-all duration-300 ${
                          addedIds[item.id]
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'bg-coffee-800 border-coffee-800 text-sand-50 hover:bg-coffee-900'
                        }`}
                      >
                        {addedIds[item.id] ? (
                          <><Plus className="w-3 h-3" /> Added!</>
                        ) : (
                          <><ShoppingCart className="w-3 h-3" /> Add</>
                        )}
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty State Search Result */}
        {filteredItems.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-sand-50 rounded border border-dashed border-sand-200 mt-6"
          >
            <Compass className="w-8 h-8 text-sand-300 mx-auto mb-4" />
            <h3 className="font-serif text-base font-medium text-sand-800 mb-1">
              No matching curation found
            </h3>
            <p className="font-sans text-xs text-sand-400 max-w-sm mx-auto">
              Try exploring our other categories, clearing search filters, or viewing "All Items".
            </p>
            <button
              id="clear-filters-btn"
              onClick={() => {
                setSearchQuery('');
                setSelectedTag('all');
                setActiveCategory('all');
              }}
              className="mt-4 px-4 py-2 border border-coffee-200 hover:border-coffee-500 text-coffee-800 font-mono text-[9px] tracking-widest uppercase rounded bg-white hover:bg-coffee-50"
            >
              Clear All Filters
            </button>
          </motion.div>
        )}
      </div>

      {/* DETAILED TASTING MODAL */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            {/* Modal backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              id="tasting-modal-backdrop"
              className="absolute inset-0 bg-sand-950/40 backdrop-blur-md"
              onClick={() => setSelectedItem(null)}
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              id="tasting-modal-content"
              className="relative w-full max-w-2xl bg-sand-50 rounded-lg shadow-2xl p-6 sm:p-8 z-10 border border-sand-300 max-h-[90vh] overflow-y-auto"
            >
              {/* Close Button */}
              <button
                id="close-tasting-modal"
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-sand-200 focus:outline-none transition-colors text-sand-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Quick Add to Cart from modal */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                id={`modal-add-to-cart-btn-${selectedItem.id}`}
                onClick={() => handleAddToCart(selectedItem)}
                className={`absolute top-4 left-4 px-3 py-1.5 font-mono text-[9px] uppercase tracking-widest font-bold rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  addedIds[selectedItem.id]
                    ? 'bg-emerald-500 text-white'
                    : 'bg-coffee-800 hover:bg-coffee-900 text-sand-50'
                }`}
              >
                <ShoppingCart className="w-3 h-3" />
                {addedIds[selectedItem.id] ? 'Added!' : 'Add to Cart'}
              </motion.button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                {/* Left Side: Thumbnail in Frame */}
                <div className="space-y-4">
                  <div className="aspect-square bg-sand-200 rounded overflow-hidden shadow">
                    <img
                      src={selectedItem.image}
                      alt={selectedItem.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-3 bg-coffee-100/50 rounded-lg border border-coffee-200/30 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-coffee-800 mb-1">
                      <Heart className="w-3.5 h-3.5 fill-coffee-500 text-coffee-500" />
                      Chef Pairing Advice
                    </div>
                    <p className="text-sand-800/80 font-light text-[11px] leading-relaxed">
                      We recommend pairing this with our{' '}
                      <span className="font-semibold">{getFlavorProfile(selectedItem).pairing}</span> to unlock balanced sensory notes.
                    </p>
                  </div>
                </div>

                {/* Right Side: Details & Meters */}
                <div className="flex flex-col justify-between space-y-6">
                  <div>
                    <span className="font-mono text-[9px] tracking-widest text-coffee-500 uppercase font-bold">
                      {selectedItem.category} &bull; palette
                    </span>
                    <h3 className="font-serif text-2xl font-semibold tracking-wide text-sand-800 mt-1">
                      {selectedItem.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1.5">
                      <p className="font-mono text-sm font-semibold text-coffee-800">
                        ₹{selectedItem.price}
                      </p>
                      <span className="text-sand-300 font-light">|</span>
                      <span className="font-mono text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-medium border border-emerald-100">
                        {selectedItem.calories} kcal
                      </span>
                    </div>
                    <p className="font-sans text-xs text-sand-800/80 leading-relaxed font-light mt-3">
                      {selectedItem.description}
                    </p>

                    {/* Allergen Indicators */}
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-sand-400">Allergens:</span>
                      {selectedItem.allergens && selectedItem.allergens.length > 0 ? (
                        selectedItem.allergens.map((allergen) => (
                          <span
                            key={allergen}
                            className={`px-2 py-0.5 rounded-full font-mono text-[9px] tracking-wider uppercase font-semibold ${
                              allergen === 'None'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100/65'
                                : 'bg-amber-50 text-amber-800 border border-amber-200/60'
                            }`}
                          >
                            {allergen}
                          </span>
                        ))
                      ) : (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-100/65 px-2.5 py-0.5 rounded-full font-mono text-[9px] tracking-wider uppercase font-semibold">
                          None
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Flavor Meters */}
                  <div className="space-y-3 pt-2 border-t border-sand-200">
                    <h4 className="font-serif text-xs font-semibold uppercase tracking-wider text-sand-800 flex items-center gap-1.5">
                      <Bean className="w-3.5 h-3.5 text-coffee-500" /> Tasting Profile Breakdown
                    </h4>

                    {/* Bitter scale */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono uppercase text-sand-500">
                        <span>Bitter Accent / Boldness</span>
                        <span>{getFlavorProfile(selectedItem).bitterness}%</span>
                      </div>
                      <div className="w-full h-1 bg-sand-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${getFlavorProfile(selectedItem).bitterness}%` }}
                          transition={{ duration: 0.8, delay: 0.1 }}
                          className="h-full bg-coffee-500"
                        />
                      </div>
                    </div>

                    {/* Sweet scale */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono uppercase text-sand-500">
                        <span>Sweetness</span>
                        <span>{getFlavorProfile(selectedItem).sweetness}%</span>
                      </div>
                      <div className="w-full h-1 bg-sand-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${getFlavorProfile(selectedItem).sweetness}%` }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                          className="h-full bg-coffee-500"
                        />
                      </div>
                    </div>

                    {/* Acid scale */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono uppercase text-sand-500">
                        <span>Acidity / Citrus Sharpness</span>
                        <span>{getFlavorProfile(selectedItem).acidity}%</span>
                      </div>
                      <div className="w-full h-1 bg-sand-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${getFlavorProfile(selectedItem).acidity}%` }}
                          transition={{ duration: 0.8, delay: 0.3 }}
                          className="h-full bg-coffee-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Metadata labels */}
                  <div className="grid grid-cols-2 gap-3 text-[11px] border-t border-sand-200 pt-3">
                    <div>
                      <span className="font-mono text-sand-400 uppercase">Sourced Crop</span>
                      <p className="font-medium text-sand-800">{getFlavorProfile(selectedItem).origin}</p>
                    </div>
                    <div>
                      <span className="font-mono text-sand-400 uppercase">Serving Prep</span>
                      <p className="font-medium text-sand-800 font-sans">{getFlavorProfile(selectedItem).roast}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
