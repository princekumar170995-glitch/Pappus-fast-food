# Pappu's Fast Food — Business Website & Admin Dashboard

Official restaurant website and protected two-admin dashboard for **Pappu's Fast Food** (Kalyanpur, Station Road, Bihar Sharif, Nalanda, Bihar).  
Live deployment: **https://pappu-fast-food.netlify.app/**

## Project Structure

```text
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy
├── assets/
│   ├── Prince_Kumar_Pappus_Fast_Food_Website_Project.pdf
│   └── supabase_schema.sql        # Supabase Postgres schema, RLS & seed data
├── public/
│   ├── 404.html                   # Static hosting fallback
│   └── images/                    # Dish photography (11 verified assets)
├── src/
│   ├── style.css                  # Tailwind CSS v4 & brand design tokens
│   ├── services.js                # Supabase client, WhatsApp & seed data
│   ├── store.jsx                  # Store, Auth & Cart contexts
│   ├── Storefront.jsx             # Customer-facing sections, menu & Cart Drawer
│   ├── Admin.jsx                  # Login, Password Recovery & Admin Dashboard
│   └── main.jsx                   # App entry, ErrorBoundary & HashRouter
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .env.example
└── .gitignore
```

## Features

- **Customer Storefront (`#/`):**
  - Custom wordmark & wok emblem (`BrandLogo`), sticky navbar, and Hero section (~16 years heritage).
  - Popular Items showcase (`2 Egg Roll – ₹50`, `2 Chilli 2 Paratha – ₹60`, `Half Plate Dry Chilli + 2 Paratha – ₹105`, and `Chicken Biryani`).
  - Segmented Food Menu (**Veg**, **Non-Veg**, **Egg**) with live search, category tabs (`Chowmein`, `Rolls`, `Chilli and Paratha`, `Biryani`, `Special Items`), dietary badges, and Half/Full portion modal.
  - Our Story timeline, Why Choose Us, Google Maps pin (`https://maps.app.goo.gl/cxUYra41TmqbLCP49`), and `11:00 AM – 9:00 PM` opening hours.
  - WhatsApp Pickup Order Request Cart (`https://wa.me/917352552000`) with quantity steppers, itemized totals, and confirmation disclaimer.
- **Protected Two-Admin Dashboard (`#/admin`):**
  - Separate accounts for Business Owner and Developer via Supabase Auth + `public.admin_users` RLS whitelist.
  - Password reset & recovery flow (`#/admin/reset-password`).
  - Overview metrics, Menu CRUD (add, edit, delete, availability/popular toggles, Half/Full pricing, photo upload to `dish-images`), and live Business Settings editor.

## Local Development

```bash
npm install
cp .env.example .env.local   # Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev                  # Opens on http://localhost:5174/ (use npm.cmd in PowerShell)
```

## Supabase Setup & Deployment

1. **Database & RLS:** Open **Supabase Dashboard → SQL Editor**, run [assets/supabase_schema.sql](./assets/supabase_schema.sql).
2. **Two Administrators:** In **Authentication → Users → Add user**, create separate accounts for the Business Owner and Developer (never hardcode passwords), turn off public signups under **Sign In / Providers → Email**, and register both emails in `public.admin_users`:
   ```sql
   insert into public.admin_users (email, display_name, role_label) values
     ('father-owner@example.com', 'Business Owner', 'Business Owner'),
     ('developer@example.com', 'Website Developer', 'Developer');
   ```
3. **Password Recovery URLs:** Under **Authentication → URL Configuration**, set **Site URL** to your live domain (or `http://localhost:5174/` in dev) and add both to **Redirect URLs**.
4. **GitHub Pages / Netlify:** Push to GitHub `main` (add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Repo Settings → Secrets → Actions** for `.github/workflows/deploy.yml`, or in Netlify environment variables).
