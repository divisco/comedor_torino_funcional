# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Comedor Torino is a full-stack digital restaurant platform for a traditional Argentine restaurant. The application provides a public-facing menu display and an administrative interface for menu management.

**Tech Stack:**
- Backend: FastAPI (Python) with MongoDB
- Frontend: React 19 with TailwindCSS and Shadcn/UI
- Authentication: JWT with bcrypt
- Package Manager: Yarn (frontend), pip (backend)

## Development Commands

### Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn server:app --reload
```

The API runs on `http://localhost:8000/api` with auto-reload enabled.

### Frontend (React)

```bash
cd frontend
yarn install
yarn start      # Development server on http://localhost:3000
yarn build      # Production build
yarn test       # Run test suite
```

### Testing

**Backend API Tests:**
```bash
python backend_test.py
```

Tests all authentication and menu CRUD endpoints. Results saved to `test_reports/`.

**Test Credentials:**
- Email: `admin@comedortorino.com`
- Password: `admin123`

### Data Initialization

```bash
# Seed database with initial data (6 menu items + admin user)
curl -X POST http://localhost:8000/api/seed
```

## Architecture

### Backend Structure (`backend/server.py`)

**Key Components:**
- **Authentication (lines 87-116)**: JWT token management with bcrypt password hashing
- **Models (lines 39-85)**: Pydantic schemas for User and MenuItem validation
- **Auth Routes (lines 120-167)**: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`
- **Menu Routes (lines 169-229)**: Full CRUD operations for menu items
- **Seed Data (lines 233-322)**: Bootstrap function for initial data

**Database Collections:**
- `users`: User accounts with bcrypt hashed passwords
- `menu_items`: Menu items with category, price, availability, and image URLs

### Frontend Structure

```
frontend/src/
├── pages/
│   ├── LandingPage.js      # Marketing page with hero and info cards
│   ├── MenuPage.js          # Public menu display with category filters
│   ├── AdminLogin.js        # Authentication form
│   └── AdminDashboard.js    # Admin CRUD interface
├── components/ui/           # 30+ Shadcn/UI components (Radix primitives)
├── context/
│   └── AuthContext.js       # Global auth state management
├── hooks/                   # Custom React hooks
└── lib/
    └── utils.js             # cn() for Tailwind class merging
```

**State Management:**
- Context API via `AuthContext` for authentication
- Token and user data stored in localStorage
- Protected routes redirect to login if unauthenticated

### API Endpoints

**Authentication:**
- `POST /api/auth/register` - Create new admin user
- `POST /api/auth/login` - Login and receive JWT token
- `GET /api/auth/me` - Get current user (requires JWT)

**Menu Operations:**
- `GET /api/menu` - List all items (optional `?category=` filter)
- `GET /api/menu/{item_id}` - Get single item
- `POST /api/menu` - Create item (requires JWT)
- `PUT /api/menu/{item_id}` - Update item (requires JWT)
- `DELETE /api/menu/{item_id}` - Delete item (requires JWT)
- `PATCH /api/menu/{item_id}/toggle-availability` - Toggle availability (requires JWT)

**Utilities:**
- `GET /api/health` - Health check endpoint
- `POST /api/seed` - Initialize database with seed data

### Configuration Files

**Required Environment Variables:**

Backend (`.env` in root):
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=comedor_torino
JWT_SECRET=your_secret_key
CORS_ORIGINS=http://localhost:3000
```

Frontend (`.env` in frontend/):
```
REACT_APP_BACKEND_URL=http://localhost:8000
```

**Build Configuration:**
- `craco.config.js` - Overrides Create React App defaults
- `tailwind.config.js` - Custom theme (colors, typography, animations)
- `components.json` - Shadcn/UI configuration
- `jsconfig.json` - Path aliases (`@/` points to `src/`)

## Design System

**Typography:**
- Headings: Playfair Display (serif) - weights 600/700/900
- Body: Lato (sans-serif) - weights 400/700
- Accent: Courier Prime (monospace) - for prices and badges

**Color Palette:**
- Primary Background: `#FFFFFF`
- Secondary Background: `#F9F9F7`
- Tertiary Background: `#F2F0E9` (beige)
- Brand Orange: `#D35400` (CTAs, prices)
- Secondary Brand: `#556B2F` (olive green)
- Text: `#1A1A1A` (primary), `#4A4A4A` (secondary), `#71717a` (muted)

**Layout Strategy:**
- Mobile-first responsive design
- Breakpoints: SM (640px), MD (768px), LG (1024px)
- Menu grid: 1 column (mobile), 2 columns (tablet), 3 columns (desktop)

**Component Library:**
All UI components use Shadcn/UI (Radix UI primitives) located in `src/components/ui/`. Components include button, input, dialog, select, table, badge, and more.

## Key Patterns

**Authentication Flow:**
1. User submits credentials to `POST /api/auth/login`
2. Backend verifies with bcrypt, returns JWT token
3. Frontend stores token + user in localStorage
4. AuthContext updates authentication state
5. Protected routes check `isAuthenticated()` before rendering

**Menu Management Flow:**
1. Public users view menu via `GET /api/menu` (no auth required)
2. Admin accesses dashboard (JWT required)
3. Admin performs CRUD operations with JWT in Authorization header
4. Frontend updates UI optimistically with confirmation toasts

**Image Handling:**
- External URLs only (Unsplash)
- Lazy loading with placeholder backgrounds
- No upload functionality currently implemented

## Known Issues

1. **Admin Login Navigation**: Automated testing sometimes fails to navigate after login (works manually)
2. **React Hydration Warnings**: Dashboard table structure triggers hydration warnings
3. **HTTP Status Codes**: Protected endpoints return 403 instead of 401 for unauthorized requests

## Project Status

**Completed (MVP):**
- Landing page with hero section
- Digital menu with category filtering
- Admin authentication and CRUD operations
- Availability toggle functionality
- Mobile responsive design
- 6 seeded menu items

**Backlog Features:**
- Image upload functionality
- WhatsApp integration
- "Plato del Día" (daily special) feature
- Online ordering system
- Customer reviews
- Email notifications

## Additional Resources

- **Design Guidelines**: `design_guidelines.json` - Complete UI/UX specifications
- **Product Requirements**: `memory/PRD.md` - Product requirements document
- **Test Reports**: `test_reports/` - API test results in JSON format
- **Deployment Config**: `.emergent/emergent.yml` - Cloud deployment configuration
