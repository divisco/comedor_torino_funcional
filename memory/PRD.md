# Comedor Torino - Product Requirements Document

## Original Problem Statement
Build a responsive web application for "Comedor Torino," a traditional restaurant with over 60 years of history specializing in homemade food (comidas caseras) and grill (parrilla) in Villa María, Córdoba, Argentina.

## User Choices
- Authentication: Basic JWT (email/password)
- Images: Stock images from Unsplash
- Theme: Light mode only
- Initial dishes: Rabas con papas y mayonesa, Costeleta completa
- Phone: 353-4521525
- Address: La Rioja 1266, Villa María

## Architecture
- **Frontend**: React with TailwindCSS, Shadcn/UI components
- **Backend**: FastAPI with JWT authentication
- **Database**: MongoDB
- **Styling**: Playfair Display (headings), Lato (body), Rust Orange (#D35400) accent

## User Personas
1. **Restaurant Customers**: Browse digital menu, view prices and availability
2. **Restaurant Owner/Admin**: Manage menu items via mobile-friendly dashboard

## Core Requirements
- [x] Landing page with hero section, info cards, location
- [x] Digital menu with category filters (Parrilla, Comidas Caseras, Postres, Bebidas)
- [x] Admin dashboard with CRUD operations
- [x] Toggle availability for menu items
- [x] JWT authentication for admin access
- [x] Mobile-responsive design
- [x] Phone number prominently displayed

## What's Been Implemented (Feb 16, 2026)
### Backend (FastAPI)
- Auth endpoints: /api/auth/login, /api/auth/register, /api/auth/me
- Menu CRUD: GET/POST/PUT/DELETE /api/menu, PATCH toggle-availability
- Seed endpoint with initial data
- JWT token-based authentication

### Frontend (React)
- LandingPage: Hero with grill background, info cards (viandas, parrilla), location section
- MenuPage: Filterable grid of dishes with prices and availability badges
- AdminLogin: Email/password form
- AdminDashboard: Table view (desktop), card view (mobile) with full CRUD
- AuthContext for state management
- Toast notifications via Sonner

### Data Seeded
1. Rabas con Papas y Mayonesa - $8,500
2. Costeleta Completa - $9,200
3. Asado de Tira - $11,500
4. Milanesa Napolitana - $7,800
5. Flan Casero con Dulce de Leche - $3,500
6. Gaseosa 500ml - $1,800

### Admin Credentials
- Email: admin@comedortorino.com
- Password: admin123

## Prioritized Backlog
### P0 (Completed)
- ✅ Core menu display and filtering
- ✅ Admin authentication and CRUD

### P1 (Future)
- Image upload functionality (currently URL-based)
- WhatsApp integration for orders
- Special promotions/offers section

### P2 (Future)
- Online ordering system
- Customer reviews
- Table reservation
- Email notifications

## Next Action Items
1. Add image upload functionality to replace URL-based images
2. Integrate WhatsApp button for direct orders
3. Add "Plato del Día" feature for daily specials
