/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MenuCategory = 
  | 'breakfast'
  | 'starters'
  | 'mains'
  | 'juices'
  | 'beverages'
  | 'desserts';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  tags: string[];
  image: string;
  signature?: boolean;
  calories?: number;
  allergens?: string[];
}

export type TableLocation = 'window' | 'garden' | 'bar' | 'lounge';

export interface TableSpot {
  id: string;
  name: string;
  capacity: number;
  location: TableLocation;
  x: number; // percentage position from left (0-100) for interactive seating map
  y: number; // percentage position from top (0-100) for interactive seating map
  description: string;
}

export interface TableBooking {
  id: string;
  tableId: string;
  tableName: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  date: string; // YYYY-MM-DD
  time: string; // "14:00"
  guestsCount: number;
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  guestName: string;
  rating: number;
  comment: string;
  date: string;
}

export type UserRole = 'admin' | 'customer';

export interface AuthUser {
  username: string;
  email?: string;
  role: UserRole;
  token: string;
}

export interface AppSettings {
  id: string;
  heroImageUrl: string;
}

// ─── Online Ordering ─────────────────────────────

export type OrderStatus = 'pending' | 'preparing' | 'dispatched' | 'completed' | 'cancelled';

export interface CartItem {
  id: string;          // menuItemId
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface FoodOrder {
  id: string;
  items: CartItem[];
  type: 'delivery' | 'pickup' | 'dining';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address?: string;
  tableId?: string;
  deliveryLat?: number;
  deliveryLng?: number;
  deliveryDistance?: number;
  deliveryFee?: number;
  status: OrderStatus;
  totalPrice: number;
  createdAt: string;
}
