# Pappu's Fast Food — Restaurant Website & Admin Dashboard

Official web storefront and owner management dashboard for **Pappu's Fast Food** (Kalyanpur, Station Road, Bihar Sharif, Nalanda, Bihar).

## Features

- **Customer Storefront (`#/`):**
  - Custom text-based wordmark logo and wok emblem (`BrandLogo`).
  - Hero section highlighting ~16 years of local presence, Station Road location, Explore Menu, and Order on WhatsApp CTAs.
  - Popular Items showcase (`2 Egg Roll – ₹50`, `2 Chilli 2 Paratha – ₹60`, `Half Plate Dry Chilli + 2 Paratha – ₹105`, and Biryani with placeholder notice until verified).
  - Interactive Menu with real-time search, category tabs (`Chowmein`, `Rolls`, `Chilli and Paratha`, `Biryani`, `Special Items`), and Veg / Non-Veg / Egg dietary filters with Indian square-dot/triangle badges.
  - Half / Full portion selector support and dish quick-view modal.
  - Our Story timeline (from food cart to neighbourhood restaurant) & Why Choose Us section.
  - Location & Contact section with embedded Google Maps, Get Directions button, and placeholder labels for pending phone/opening hours.
  - WhatsApp Pickup Enquiry Cart Drawer with quantity steppers, item removal, optional pickup note, message preview, and clear confirmation disclaimer (no home delivery).
- **Protected Owner Admin Dashboard (`#/admin`):**
  - Supabase Email/Password authentication backed by `public.admin_users` RLS whitelist.
  - Dashboard overview (total items, available/unavailable counts, category breakdown).
  - Full menu CRUD (add, edit, delete, toggle availability/popular, Half/Full pricing, and Supabase Storage photo upload).
  - Live business settings editor (address, phone, WhatsApp number, opening hours, Google Maps URL, hero copy).

## Local Development

```bash
npm install
cp .env.example .env   # Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

Without `.env` configured, the customer storefront runs smoothly using verified starter seed data (`src/data/seedData.js`), while the Admin Dashboard prompts for Supabase configuration rather than simulating fake persistence.

## Backend & Deployment

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for:
1. Running `supabase/schema.sql` (tables, RLS policies, `dish-images` storage bucket, seed rows)
2. Creating the owner admin account in Supabase Auth + `public.admin_users`
3. Deploying to GitHub Pages via `.github/workflows/deploy.yml`
