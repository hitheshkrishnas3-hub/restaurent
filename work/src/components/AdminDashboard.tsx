import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Calendar, Coffee, Image as ImageIcon, Trash2, Edit2, Plus, RefreshCw, X, ShieldAlert, Package, ChevronDown } from 'lucide-react';
import { TableBooking, MenuItem, AppSettings, TableSpot, MenuCategory, FoodOrder } from '../types';

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'bookings' | 'menu' | 'settings' | 'orders'>('bookings');
  
  // Data States
  const [bookings, setBookings] = useState<TableBooking[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [tablesList, setTablesList] = useState<TableSpot[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [orders, setOrders] = useState<FoodOrder[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);

  // Modal control states
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [menuFormMode, setMenuFormMode] = useState<'add' | 'edit'>('add');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);

  // Menu Form fields
  const [menuFormId, setMenuFormId] = useState('');
  const [menuFormName, setMenuFormName] = useState('');
  const [menuFormDescription, setMenuFormDescription] = useState('');
  const [menuFormPrice, setMenuFormPrice] = useState(0);
  const [menuFormCategory, setMenuFormCategory] = useState<MenuCategory>('breakfast');
  const [menuFormTags, setMenuFormTags] = useState('');
  const [menuFormImage, setMenuFormImage] = useState('');
  const [menuFormSignature, setMenuFormSignature] = useState(false);
  const [menuFormCalories, setMenuFormCalories] = useState('');
  const [menuFormAllergens, setMenuFormAllergens] = useState('');

  // Booking Form fields
  const [bookingFormGuestName, setBookingFormGuestName] = useState('');
  const [bookingFormGuestEmail, setBookingFormGuestEmail] = useState('');
  const [bookingFormGuestPhone, setBookingFormGuestPhone] = useState('');
  const [bookingFormDate, setBookingFormDate] = useState('');
  const [bookingFormTime, setBookingFormTime] = useState('');
  const [bookingFormTableId, setBookingFormTableId] = useState('');
  const [bookingFormGuestsCount, setBookingFormGuestsCount] = useState(1);
  const [bookingFormNotes, setBookingFormNotes] = useState('');

  // General error message for modals
  const [modalError, setModalError] = useState('');

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) setBookings(await res.json());
    } catch (err) {}
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch('/api/menu');
      if (res.ok) setMenuItems(await res.json());
    } catch (err) {}
  };

  const fetchTables = async () => {
    try {
      const res = await fetch('/api/tables');
      if (res.ok) setTablesList(await res.json());
    } catch (err) {}
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) setSettings(await res.json());
    } catch (err) {}
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) setOrders(await res.json());
    } catch (err) {}
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) fetchOrders();
      else {
        const err = await res.json();
        alert(`Error: ${err.detail || 'Failed to update order status'}`);
      }
    } catch (e) {
      alert('Network error updating order status');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Cancel this order?')) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
      if (res.ok) fetchOrders();
    } catch (e) {
      alert('Network error cancelling order');
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchMenu();
    fetchTables();
    fetchSettings();
    fetchOrders();
  }, []);

  const handleLogout = () => {
    logout();
    onLogout();
  };

  // Booking Handlers
  const handleCancelBooking = async (id: string) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchBookings();
      } else {
        const err = await res.json();
        alert(`Error: ${err.detail || 'Failed to cancel booking'}`);
      }
    } catch (e) {
      alert('Network error canceling booking');
    }
  };

  const handleEditBookingClick = (b: TableBooking) => {
    setEditingBookingId(b.id);
    setBookingFormGuestName(b.guestName);
    setBookingFormGuestEmail(b.guestEmail);
    setBookingFormGuestPhone(b.guestPhone);
    setBookingFormDate(b.date);
    setBookingFormTime(b.time);
    setBookingFormTableId(b.tableId);
    setBookingFormGuestsCount(b.guestsCount);
    setBookingFormNotes(b.notes || '');
    setModalError('');
    setShowBookingModal(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBookingId) return;
    setLoading(true);
    setModalError('');

    const targetTable = tablesList.find(t => t.id === bookingFormTableId);
    const tableName = targetTable ? targetTable.name : 'Unknown Table';

    const payload = {
      tableId: bookingFormTableId,
      tableName: tableName,
      guestName: bookingFormGuestName,
      guestEmail: bookingFormGuestEmail,
      guestPhone: bookingFormGuestPhone,
      date: bookingFormDate,
      time: bookingFormTime,
      guestsCount: Number(bookingFormGuestsCount),
      notes: bookingFormNotes
    };

    try {
      const res = await fetch(`/api/bookings/${editingBookingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        fetchBookings();
        setShowBookingModal(false);
      } else {
        const err = await res.json();
        setModalError(err.detail || 'Failed to update reservation details');
      }
    } catch (err) {
      setModalError('Network error updating reservation');
    } finally {
      setLoading(false);
    }
  };

  // Menu Handlers
  const handleDeleteMenu = async (id: string) => {
    if (!confirm('Delete this menu item?')) return;
    try {
      const res = await fetch(`/api/menu/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (res.ok) {
        fetchMenu();
      } else {
        const err = await res.json();
        alert(`Error: ${err.detail || 'Failed to delete menu item'}`);
      }
    } catch (e) {
      alert('Network error deleting menu item');
    }
  };

  const handleAddMenuClick = () => {
    setMenuFormMode('add');
    setMenuFormId('');
    setMenuFormName('');
    setMenuFormDescription('');
    setMenuFormPrice(0);
    setMenuFormCategory('breakfast');
    setMenuFormTags('');
    setMenuFormImage('');
    setMenuFormSignature(false);
    setMenuFormCalories('');
    setMenuFormAllergens('');
    setModalError('');
    setShowMenuModal(true);
  };

  const handleEditMenuClick = (item: MenuItem) => {
    setMenuFormMode('edit');
    setMenuFormId(item.id);
    setMenuFormName(item.name);
    setMenuFormDescription(item.description);
    setMenuFormPrice(item.price);
    setMenuFormCategory(item.category);
    setMenuFormTags(item.tags ? item.tags.join(', ') : '');
    setMenuFormImage(item.image);
    setMenuFormSignature(!!item.signature);
    setMenuFormCalories(item.calories !== undefined && item.calories !== null ? String(item.calories) : '');
    setMenuFormAllergens(item.allergens ? item.allergens.join(', ') : '');
    setModalError('');
    setShowMenuModal(true);
  };

  const handleMenuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setModalError('');

    // Parse array properties
    const tagsArray = menuFormTags
      ? menuFormTags.split(',').map(s => s.trim()).filter(s => s.length > 0)
      : [];
    const allergensArray = menuFormAllergens
      ? menuFormAllergens.split(',').map(s => s.trim()).filter(s => s.length > 0)
      : [];
    const caloriesNum = menuFormCalories ? Number(menuFormCalories) : undefined;

    const payload = {
      id: menuFormId || `item-${Date.now()}`,
      name: menuFormName,
      description: menuFormDescription,
      price: Number(menuFormPrice),
      category: menuFormCategory,
      tags: tagsArray,
      image: menuFormImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600',
      signature: menuFormSignature,
      calories: caloriesNum,
      allergens: allergensArray
    };

    try {
      const url = menuFormMode === 'add' ? '/api/menu' : `/api/menu/${menuFormId}`;
      const method = menuFormMode === 'add' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        fetchMenu();
        setShowMenuModal(false);
      } else {
        const err = await res.json();
        setModalError(err.detail || 'Failed to save menu item');
      }
    } catch (err) {
      setModalError('Network error saving menu item');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setLoading(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        alert('Settings updated!');
      } else {
        const err = await res.json();
        alert(`Failed: ${err.detail || 'Server error'}`);
      }
    } catch (e) {
      alert('Failed to update settings');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-sand-100 flex flex-col md:flex-row font-sans">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-coffee-950 text-sand-200 flex flex-col shadow-xl z-10">
        <div className="p-6 border-b border-coffee-800">
          <h2 className="font-serif text-xl text-sand-50 tracking-wide">FruitRestaurant</h2>
          <p className="font-mono text-[10px] uppercase tracking-widest text-coffee-400 mt-1">Admin Portal</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('bookings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded text-sm transition-colors cursor-pointer ${activeTab === 'bookings' ? 'bg-coffee-800 text-white font-medium' : 'hover:bg-coffee-900'}`}
          >
            <Calendar className="w-4 h-4" /> Bookings
          </button>
          <button 
            onClick={() => setActiveTab('menu')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded text-sm transition-colors cursor-pointer ${activeTab === 'menu' ? 'bg-coffee-800 text-white font-medium' : 'hover:bg-coffee-900'}`}
          >
            <Coffee className="w-4 h-4" /> Menu Items
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded text-sm transition-colors cursor-pointer ${activeTab === 'orders' ? 'bg-coffee-800 text-white font-medium' : 'hover:bg-coffee-900'}`}
          >
            <Package className="w-4 h-4" /> Orders
            {orders.filter(o => o.status === 'pending').length > 0 && (
              <span className="ml-auto bg-amber-500 text-coffee-950 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full">
                {orders.filter(o => o.status === 'pending').length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded text-sm transition-colors cursor-pointer ${activeTab === 'settings' ? 'bg-coffee-800 text-white font-medium' : 'hover:bg-coffee-900'}`}
          >
            <ImageIcon className="w-4 h-4" /> App Images
          </button>
        </nav>

        <div className="p-4 border-t border-coffee-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded bg-coffee-800 flex items-center justify-center text-xs font-bold text-amber-500 uppercase">
              {user?.username ? user.username.charAt(0) : 'A'}
            </div>
            <div className="overflow-hidden text-ellipsis">
              <p className="text-sm font-medium text-white truncate">{user?.username}</p>
              <p className="text-[10px] text-coffee-400 uppercase font-mono truncate">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-coffee-900 hover:bg-red-950/40 hover:text-red-400 rounded text-sm transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto bg-sand-50">
        
        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="p-6 md:p-10 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-serif text-sand-900">Reservations Overview</h1>
              <button onClick={fetchBookings} className="p-2 rounded hover:bg-sand-200 text-sand-500 transition-colors cursor-pointer" title="Refresh">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-sand-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-sand-100 text-sand-600 font-mono text-[10px] uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4 font-medium">Guest</th>
                      <th className="px-6 py-4 font-medium">Date & Time</th>
                      <th className="px-6 py-4 font-medium">Table</th>
                      <th className="px-6 py-4 font-medium">Guests</th>
                      <th className="px-6 py-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-100">
                    {bookings.map(b => (
                      <tr key={b.id} className="hover:bg-sand-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-medium text-sand-900">{b.guestName}</p>
                          <p className="text-xs text-sand-500">{b.guestPhone} | {b.guestEmail}</p>
                        </td>
                        <td className="px-6 py-4 text-sand-700">
                          <span className="font-medium">{b.date}</span> at {b.time}
                        </td>
                        <td className="px-6 py-4 text-sand-700">{b.tableName}</td>
                        <td className="px-6 py-4 text-sand-700">{b.guestsCount}</td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => handleEditBookingClick(b)} className="text-coffee-600 hover:text-coffee-800 p-2 cursor-pointer transition-colors rounded hover:bg-sand-100 mr-2" title="Edit booking details">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleCancelBooking(b.id)} className="text-red-500 hover:text-red-700 p-2 cursor-pointer transition-colors rounded hover:bg-red-50" title="Cancel booking">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {bookings.length === 0 && (
                      <tr><td colSpan={5} className="px-6 py-8 text-center text-sand-500 italic">No bookings found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Menu Tab */}
        {activeTab === 'menu' && (
          <div className="p-6 md:p-10 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-serif text-sand-900">Menu Management</h1>
              <div className="flex gap-2">
                <button onClick={fetchMenu} className="p-2 rounded hover:bg-sand-200 text-sand-500 transition-colors cursor-pointer" title="Refresh">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button onClick={handleAddMenuClick} className="flex items-center gap-2 px-4 py-2 bg-coffee-800 text-white rounded font-mono text-[10px] tracking-widest uppercase cursor-pointer hover:bg-coffee-900">
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuItems.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow-sm border border-sand-200 overflow-hidden flex flex-col">
                  <div className="h-40 overflow-hidden relative">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider text-coffee-800">
                      ₹{item.price}
                    </div>
                    {item.signature && (
                      <div className="absolute bottom-2 left-2 bg-amber-500/90 text-white px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-widest font-bold">
                        Signature
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-serif font-medium text-sand-900 leading-tight">{item.name}</h3>
                      <span className="shrink-0 px-2 py-0.5 bg-sand-100 rounded text-[9px] font-mono uppercase tracking-wider text-sand-600">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-sand-500 line-clamp-2 mb-4 flex-1">{item.description}</p>
                    <div className="flex justify-end gap-2 border-t border-sand-100 pt-3 mt-auto">
                      <button onClick={() => handleEditMenuClick(item)} className="p-1.5 text-sand-400 hover:text-coffee-600 cursor-pointer rounded hover:bg-sand-100 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteMenu(item.id)} className="p-1.5 text-sand-400 hover:text-red-600 cursor-pointer rounded hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="p-6 md:p-10 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h1 className="text-3xl font-serif text-sand-900">Orders Management</h1>
              <div className="flex items-center gap-3">
                <select
                  id="admin-orders-filter"
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="border border-sand-200 bg-white rounded px-3 py-2 text-xs font-mono uppercase tracking-wider focus:outline-none focus:border-coffee-500"
                >
                  <option value="all">All Orders</option>
                  <option value="pending">Pending</option>
                  <option value="preparing">Preparing</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button onClick={fetchOrders} className="p-2 rounded hover:bg-sand-200 text-sand-500 transition-colors cursor-pointer" title="Refresh">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-sand-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sand-100 text-sand-600 font-mono text-[10px] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3 font-medium">Order ID</th>
                      <th className="px-4 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Items</th>
                      <th className="px-4 py-3 font-medium">Total</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-100">
                    {orders
                      .filter((o) => orderStatusFilter === 'all' || o.status === orderStatusFilter)
                      .map((order) => {
                        const statusColors: Record<string, string> = {
                          pending: 'bg-amber-50 text-amber-700 border-amber-200',
                          preparing: 'bg-blue-50 text-blue-700 border-blue-200',
                          dispatched: 'bg-purple-50 text-purple-700 border-purple-200',
                          completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                          cancelled: 'bg-red-50 text-red-600 border-red-200',
                        };
                        return (
                          <tr key={order.id} className="hover:bg-sand-50 transition-colors">
                            <td className="px-4 py-3">
                              <p className="font-mono text-[10px] text-coffee-700 font-bold">{order.id}</p>
                              <p className="text-[10px] text-sand-400 mt-0.5">{new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-sand-900 text-xs">{order.customerName}</p>
                              <p className="text-[10px] text-sand-500">{order.customerPhone}</p>
                              <p className="text-[10px] text-sand-400 truncate max-w-[140px]">{order.customerEmail}</p>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded text-[9px] font-mono uppercase tracking-wider font-bold border ${
                                order.type === 'delivery' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                order.type === 'pickup' ? 'bg-sky-50 text-sky-700 border-sky-200' :
                                'bg-violet-50 text-violet-700 border-violet-200'
                              }`}>
                                {order.type}
                              </span>
                              {order.type === 'delivery' && order.deliveryDistance && (
                                <p className="text-[9px] text-sand-400 mt-1">{order.deliveryDistance.toFixed(1)} km</p>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-[10px] text-sand-700 space-y-0.5 max-w-[140px]">
                                {(order.items as any[]).slice(0, 2).map((item: any, idx: number) => (
                                  <div key={idx}>{item.name} ×{item.quantity}</div>
                                ))}
                                {(order.items as any[]).length > 2 && (
                                  <div className="text-sand-400">+{(order.items as any[]).length - 2} more</div>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-mono font-bold text-coffee-800 text-sm">₹{order.totalPrice}</span>
                              {order.deliveryFee ? (
                                <p className="text-[9px] text-sand-400">incl. ₹{order.deliveryFee} delivery</p>
                              ) : null}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider font-bold border ${statusColors[order.status] || 'bg-sand-100 text-sand-600 border-sand-200'}`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <select
                                  id={`order-status-select-${order.id}`}
                                  defaultValue={order.status}
                                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                  className="border border-sand-200 bg-white rounded px-2 py-1 text-[10px] font-mono uppercase tracking-wide focus:outline-none focus:border-coffee-500 cursor-pointer"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="preparing">Preparing</option>
                                  <option value="dispatched">Dispatched</option>
                                  <option value="completed">Completed</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                                <button
                                  id={`admin-cancel-order-${order.id}`}
                                  onClick={() => handleCancelOrder(order.id)}
                                  className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                  title="Delete order"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    {orders.filter(o => orderStatusFilter === 'all' || o.status === orderStatusFilter).length === 0 && (
                      <tr><td colSpan={7} className="px-6 py-8 text-center text-sand-500 italic text-xs">No orders found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="p-6 md:p-10 space-y-6">
            <h1 className="text-3xl font-serif text-sand-900">App Images & Settings</h1>
            
            <form onSubmit={handleUpdateSettings} className="bg-white rounded-lg shadow-sm border border-sand-200 p-6 max-w-2xl space-y-6">
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-sand-700 uppercase tracking-widest font-mono">Hero Banner Image URL</label>
                <input 
                  type="text" 
                  value={settings?.heroImageUrl || ''}
                  onChange={e => setSettings(s => s ? {...s, heroImageUrl: e.target.value} : null)}
                  className="w-full border border-sand-300 rounded p-3 text-sm focus:outline-none focus:border-coffee-500"
                  placeholder="https://images.unsplash.com/photo-..."
                />
                <p className="text-[11px] text-sand-500">This image appears on the main landing page.</p>
              </div>

              {settings?.heroImageUrl && (
                <div className="mt-4 border border-sand-200 rounded p-2 bg-sand-50">
                  <p className="text-[10px] font-mono text-sand-500 uppercase tracking-wider mb-2 text-center">Preview</p>
                  <img src={settings.heroImageUrl} alt="Hero Preview" className="w-full h-48 object-cover rounded shadow-inner" />
                </div>
              )}

              <div className="pt-4 border-t border-sand-200">
                <button type="submit" disabled={loading} className="px-6 py-2.5 bg-coffee-800 text-white rounded font-mono text-xs uppercase tracking-widest hover:bg-coffee-900 transition-colors cursor-pointer disabled:opacity-50">
                  {loading ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </form>
          </div>
        )}

      </main>

      {/* Booking Form Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-sand-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-sand-200 w-full max-w-lg p-6 overflow-y-auto max-h-[90vh] space-y-6">
            <div className="flex items-center justify-between border-b border-sand-100 pb-3">
              <h2 className="text-xl font-serif text-sand-900">Edit Reservation Details</h2>
              <button onClick={() => setShowBookingModal(false)} className="text-sand-400 hover:text-sand-600 transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3.5 bg-red-50 text-red-700 rounded border border-red-100 flex items-center gap-2 text-xs">
                <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
                {modalError}
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Guest Name</label>
                  <input 
                    type="text" 
                    required 
                    value={bookingFormGuestName}
                    onChange={e => setBookingFormGuestName(e.target.value)}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Guest Phone</label>
                  <input 
                    type="text" 
                    required 
                    value={bookingFormGuestPhone}
                    onChange={e => setBookingFormGuestPhone(e.target.value)}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Guest Email</label>
                <input 
                  type="email" 
                  required 
                  value={bookingFormGuestEmail}
                  onChange={e => setBookingFormGuestEmail(e.target.value)}
                  className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Date (YYYY-MM-DD)</label>
                  <input 
                    type="date" 
                    required 
                    value={bookingFormDate}
                    onChange={e => setBookingFormDate(e.target.value)}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Time Slot (HH:MM)</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. 10:00"
                    value={bookingFormTime}
                    onChange={e => setBookingFormTime(e.target.value)}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Table Spot</label>
                  <select 
                    value={bookingFormTableId}
                    onChange={e => setBookingFormTableId(e.target.value)}
                    className="w-full border border-sand-200 bg-white rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  >
                    {tablesList.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} (Cap: {t.capacity})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Guests Count</label>
                  <input 
                    type="number" 
                    required 
                    min="1"
                    value={bookingFormGuestsCount}
                    onChange={e => setBookingFormGuestsCount(Number(e.target.value))}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Special Notes</label>
                <textarea 
                  value={bookingFormNotes}
                  onChange={e => setBookingFormNotes(e.target.value)}
                  rows={3}
                  className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-sand-100">
                <button 
                  type="button" 
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 border border-sand-200 text-sand-600 rounded font-mono text-[10px] tracking-widest uppercase hover:bg-sand-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-6 py-2 bg-coffee-800 hover:bg-coffee-900 text-white rounded font-mono text-[10px] tracking-widest uppercase transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Menu Item Form Modal */}
      {showMenuModal && (
        <div className="fixed inset-0 bg-sand-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-sand-200 w-full max-w-lg p-6 overflow-y-auto max-h-[90vh] space-y-6">
            <div className="flex items-center justify-between border-b border-sand-100 pb-3">
              <h2 className="text-xl font-serif text-sand-900">
                {menuFormMode === 'add' ? 'Add New Menu Item' : 'Edit Menu Item'}
              </h2>
              <button onClick={() => setShowMenuModal(false)} className="text-sand-400 hover:text-sand-600 transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3.5 bg-red-50 text-red-700 rounded border border-red-100 flex items-center gap-2 text-xs">
                <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
                {modalError}
              </div>
            )}

            <form onSubmit={handleMenuSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Item ID</label>
                  <input 
                    type="text" 
                    required 
                    disabled={menuFormMode === 'edit'}
                    placeholder="e.g. b9, s8, m12"
                    value={menuFormId}
                    onChange={e => setMenuFormId(e.target.value)}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500 disabled:bg-sand-50 disabled:text-sand-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Name</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Matcha Scone"
                    value={menuFormName}
                    onChange={e => setMenuFormName(e.target.value)}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Category</label>
                  <select 
                    value={menuFormCategory}
                    onChange={e => setMenuFormCategory(e.target.value as MenuCategory)}
                    className="w-full border border-sand-200 bg-white rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="starters">Anytime Bites (Starters)</option>
                    <option value="mains">Mains & Sizzlers</option>
                    <option value="juices">Healthy Juices</option>
                    <option value="beverages">Beverages</option>
                    <option value="desserts">Sundaes & Puds (Desserts)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Price (₹)</label>
                  <input 
                    type="number" 
                    required 
                    min="0"
                    value={menuFormPrice}
                    onChange={e => setMenuFormPrice(Number(e.target.value))}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Description</label>
                <textarea 
                  required 
                  placeholder="Describe the wabi-sabi characteristics, flavor profile, ingredients..."
                  value={menuFormDescription}
                  onChange={e => setMenuFormDescription(e.target.value)}
                  rows={3}
                  className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Image URL</label>
                <input 
                  type="text" 
                  placeholder="https://images.unsplash.com/photo-..."
                  value={menuFormImage}
                  onChange={e => setMenuFormImage(e.target.value)}
                  className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Tags (comma-separated)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Fresh, Signature, Gluten-Free"
                    value={menuFormTags}
                    onChange={e => setMenuFormTags(e.target.value)}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Calories (kcal - optional)</label>
                  <input 
                    type="number" 
                    min="0"
                    placeholder="e.g. 350"
                    value={menuFormCalories}
                    onChange={e => setMenuFormCalories(e.target.value)}
                    className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono tracking-widest uppercase text-sand-500 block">Allergens (comma-separated)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Dairy, Nuts, Gluten"
                  value={menuFormAllergens}
                  onChange={e => setMenuFormAllergens(e.target.value)}
                  className="w-full border border-sand-200 rounded p-2.5 text-sm focus:outline-none focus:border-coffee-500"
                />
              </div>

              <div className="flex items-center gap-2 py-2">
                <input 
                  type="checkbox" 
                  id="menuFormSignature"
                  checked={menuFormSignature}
                  onChange={e => setMenuFormSignature(e.target.checked)}
                  className="w-4 h-4 accent-coffee-800 rounded border-sand-300 focus:ring-coffee-500"
                />
                <label htmlFor="menuFormSignature" className="text-xs font-mono tracking-wider uppercase text-sand-700 cursor-pointer select-none">
                  Highlight as Chef's Signature Item
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-sand-100">
                <button 
                  type="button" 
                  onClick={() => setShowMenuModal(false)}
                  className="px-4 py-2 border border-sand-200 text-sand-600 rounded font-mono text-[10px] tracking-widest uppercase hover:bg-sand-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-6 py-2 bg-coffee-800 hover:bg-coffee-900 text-white rounded font-mono text-[10px] tracking-widest uppercase transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

