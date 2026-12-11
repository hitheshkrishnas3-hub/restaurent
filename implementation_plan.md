# Add Online Ordering, Interactive Map Tracking, and Distance-Based Delivery Fee

Introduce a complete online food ordering system to the FruitRestaurant application. Customers will be able to select menu items, view their cart, choose **Delivery/Pickup/Dining**, and place orders. For delivery orders, we will integrate a Leaflet.js interactive map allowing users to pinpoint their location, compute distance-based delivery fees, and watch a real-time delivery tracking animation.

---

## User Review Required

> [!IMPORTANT]
> **React 19 Compatibility & Map Solution**
> Since the project uses React 19, standard wrappers like `react-leaflet` can cause dependency conflicts. To ensure stability, we will initialize **Leaflet.js** directly inside a standard React `ref` container. We'll load the Leaflet CSS and JS via CDN or bundle it securely.
>
> **Delivery Fee Formula**:
> - Base delivery fee: ₹30 ($1.50)
> - Per-kilometer fee: ₹15 ($0.75) / km
>
> **Live Tracking Simulation**:
> When an admin marks an order as "Dispatched", the customer will see a real-time tracking interface on their voucher, simulating a delivery scooter traveling from the restaurant's fixed coordinates to the customer's coordinates.

---

## Proposed Changes

### Backend — Database & API Layer

#### [MODIFY] [models.py](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/models.py)
Add/update order models to store coordinates and distance data:
- `OrderItem`: `menuItemId` (str), `name` (str), `price` (float), `quantity` (int)
- `OrderCreate`:
  - `items` (list[OrderItem])
  - `type` (str: delivery/pickup/dining)
  - `customerName` (str), `customerEmail` (str), `customerPhone` (str)
  - `address` (optional str)
  - `tableId` (optional str)
  - `deliveryLat` (optional float), `deliveryLng` (optional float)
  - `deliveryDistance` (optional float)
  - `deliveryFee` (optional float)
- `OrderOut`: Inherits fields, adds `id` (str), `status` (str: pending/preparing/dispatched/completed/cancelled), `totalPrice` (float), `createdAt` (str)

#### [NEW] `backend/routers/orders.py`
Create router endpoints:
- `POST /api/orders` — Create new order (validates delivery fee calculations, sets status to "pending")
- `GET /api/orders` — List orders (optionally filter by email, or list all for Admin)
- `PUT /api/orders/{id}/status` — Update order status (Admin only)
- `DELETE /api/orders/{id}` — Cancel order

#### [MODIFY] [main.py](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/main.py)
- Register `orders.router`.

#### [MODIFY] [seed.py](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/seed.py)
- Drop and recreate `orders` collection, seeding mock orders with coordinates.

---

### Frontend — Map & Delivery Ordering System

#### [MODIFY] [index.html](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/index.html)
- Include Leaflet CDN stylesheet and JS in the `<head>` to support the map.

#### [MODIFY] [types.ts](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/src/types.ts)
- Add types for `OrderItem`, `FoodOrder`, `OrderStatus`, and coordinates.

#### [NEW] `src/context/CartContext.tsx`
Create Cart Context managing cart items, counts, subtotals, and drawer visibility state.

#### [NEW] `src/components/DeliveryMap.tsx`
An interactive Leaflet map component:
- **Pinpoint Mode**: Displays a fixed marker for the restaurant (e.g., beautiful garden cafe coordinates). Allows the user to click to place their delivery location marker.
- **Distance Calculation**: Computes direct distance between coordinates, displays it dynamically, and communicates the delivery fee to the checkout form.
- **Tracking Mode**: Shows a static map with the restaurant and customer pins, along with a moving delivery scooter marker representing real-time dispatch progress.

#### [NEW] `src/components/CartDrawer.tsx`
Cart slide-out panel:
- Lists items with +/- controls.
- Integrated **DeliveryMap** for selecting address/pin.
- Displays delivery fees dynamically.
- Form inputs for name, email, phone, and options for Pickup or Table Dining.

#### [MODIFY] [MenuSection.tsx](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/src/components/MenuSection.tsx)
- Integrate Cart context so items can be added directly from cards and detail modal.

#### [MODIFY] [Header.tsx](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/src/components/Header.tsx)
- Add a cart status badge, drawer toggle.
- Add an "Orders History" button opening the list of orders.

#### [MODIFY] [AdminDashboard.tsx](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/src/components/AdminDashboard.tsx)
- Add an **Orders** management tab.
- Let the Admin click to update order states. When setting to "Dispatched", the client-side scooter animation is triggered.

#### [MODIFY] [App.tsx](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/src/App.tsx)
- Wrap components in `CartProvider`.
- Fetch client orders.
- Implement an **Orders History** drawer with active tracking details using `DeliveryMap` in tracking mode.

---

## Verification Plan

### Automated Tests
- Build and run TypeScript check (`npm run lint`).

### Manual Verification
1. Add items to cart, open checkout.
2. Select **Delivery**, click on the interactive map to place a pin.
3. Verify that the distance and delivery fee are computed (e.g., 2.5 km -> ₹67.5).
4. Place order, check success screen.
5. In the User Orders drawer, select the placed order.
6. Login as Admin, navigate to **Orders** tab, find the order, and set status to "Dispatched".
7. Return to the User Orders drawer, verify the order status is "Dispatched", click "Track Order", and verify the delivery scooter animation on the map.
