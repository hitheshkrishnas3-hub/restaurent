# Add Admin Login & Dashboard

A comprehensive authentication system and admin dashboard will be added to the FruitRestaurant app. This allows the admin to log in securely, manage website images, perform CRUD operations on the menu, and modify booking details. Customers will still be able to browse and book without logging in, or we can gate the site behind a login.

---

## User Review Required

> [!IMPORTANT]
> **Customer Login Approach** — Customers can either:
> 1. **(Recommended) Browse freely, login only required to make a booking** — the existing site is visible, a login prompt appears when they click "Reserve A Table"
> 2. **Full gate — site is behind login** — customers must login/register before seeing anything
>
> The plan below implements **option 2 (full gate)** based on the previous context, but Option 1 might be better for SEO and user experience. Let me know if you prefer Option 1.

> [!IMPORTANT]
> **Image Management**
> We will store the URLs of hero and gallery images in the MongoDB database in a new `settings` collection. The frontend will fetch these dynamic images on load instead of using hardcoded assets in `data.ts`.

> [!NOTE]
> **Default Credentials (configured via `backend/.env` when seeding):**
> - Admin: `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`
> - Demo Customer: `SEED_GUEST_EMAIL` / `SEED_GUEST_PASSWORD`

---

## Proposed Changes

### Backend — Auth & Settings Layer

#### [MODIFY] [requirements.txt](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/requirements.txt)
Add packages:
- `python-jose[cryptography]` — JWT generation & validation
- `passlib[bcrypt]` — password hashing
- `python-multipart` — needed for FastAPI form support

#### [MODIFY] [models.py](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/models.py)
Add Auth models and Settings models (for website images).

#### [NEW] `backend/routers/auth.py`
Endpoints for login, register, and `GET /api/auth/me`.

#### [NEW] `backend/routers/settings.py`
Endpoints to get and update website settings (e.g., hero image URL).

#### [NEW] `backend/auth_utils.py`
Shared helpers for JWT and password hashing.

### Backend — Menu & Bookings Layer

#### [MODIFY] [backend/routers/menu.py](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/routers/menu.py)
Add protected endpoints:
- `POST /api/menu` (add item)
- `PUT /api/menu/{id}` (edit item)
- `DELETE /api/menu/{id}` (delete item)

#### [MODIFY] [backend/routers/bookings.py](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/routers/bookings.py)
Add protected endpoints:
- `PUT /api/bookings/{id}` (edit booking details like time, guests, table)

#### [MODIFY] [main.py](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/main.py)
Register new routers and setup CORS.

#### [MODIFY] [seed.py](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/backend/seed.py)
Seed users and default settings.

---

### Frontend — Auth Context & Admin Dashboard

#### [MODIFY] [types.ts](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/src/types.ts)
Add User, AuthState, and AppSettings types.

#### [NEW] `src/context/AuthContext.tsx`
Context for managing login state, roles, and JWT token.

#### [NEW] `src/components/LoginPage.tsx`
Beautiful full-screen login UI with admin and customer tabs.

#### [NEW] `src/components/AdminDashboard.tsx`
A complete admin panel with a sidebar and the following tabs:
- **Bookings**: View all bookings, edit details (date, time, table, guests), cancel bookings.
- **Menu**: View menu, add new menu items (with image URLs, tags, allergens), edit existing items, delete items.
- **Images/Settings**: Form to update the Hero Image URL and other main images shown on the landing page.

#### [MODIFY] [App.tsx](file:///c:/Users/G.L.P.S/OneDrive/Desktop/New%20folder/work/src/App.tsx)
Wrap app in `AuthProvider` and conditionally render `LoginPage`, `AdminDashboard`, or the main site based on the user's role and authentication status. Load settings (hero image) from backend API on mount.

---

## Verification Plan

### Automated Tests
- N/A

### Manual Verification
1. Open `http://localhost:5173` — should show login page.
2. Login as admin → lands on admin dashboard.
3. Add a new menu item and verify it appears in the list.
4. Edit a booking and verify the updated details.
5. Change the Hero Image URL in Settings, then visit the customer site and see the new image.
