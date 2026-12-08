# Supabase Setup & GitHub Pages Deployment Guide

## 1. Create Your Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor → New Query**, paste the full contents of `supabase/schema.sql`, and click **Run**.
   This creates:
   - `business_settings` (storefront info, WhatsApp number, phone, hours, address)
   - `menu_items` (full menu with Veg/Non-Veg/Egg badges, Half/Full pricing, availability, and starter seed dishes)
   - `admin_users` whitelist + `is_admin()` helper for strict Row Level Security (RLS)
   - `dish-images` public storage bucket with admin-only upload/delete policies

## 2. Create Both Administrator Accounts (Owner & Developer)
Two separate administrators—the **Business Owner (father)** and the **Website Developer**—each get their own email and password via Supabase Auth (never hardcoded in code):

1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Create **Account 1 (Business Owner)** with their email and a strong private password (check **Auto Confirm User**).
3. Repeat **Add user** to create **Account 2 (Website Developer)** with your email and a strong private password.
4. Recommended security hardening: go to **Authentication → Sign In / Providers → Email** and turn **OFF** public signups (*"Allow new users to sign up"*) so only these created accounts can sign in.
5. Configure **Authentication → URL Configuration** in Supabase Dashboard so password recovery links never redirect to `http://localhost:3000/`:
   - **Site URL:** `http://localhost:5174/` (or your live GitHub Pages URL when deployed)
   - **Redirect URLs:** Add `http://localhost:5174/` and `http://localhost:5174/**` (plus your GitHub Pages URL when deployed)
6. Register both emails in `public.admin_users` via SQL Editor so Row Level Security grants both full menu and business management permissions:
   ```sql
   insert into public.admin_users (email, display_name, role_label) values
     ('father-owner@example.com', 'Business Owner', 'Business Owner'),
     ('developer@example.com', 'Website Developer', 'Developer');
   ```

> **Note:** If you already ran an earlier version of `schema.sql`, also run this SQL to update your live `business_settings` row with the verified details:
> ```sql
> update public.business_settings
> set whatsapp_number = '917352552000',
>     opening_hours = '11:00 AM – 9:00 PM',
>     maps_url = 'https://maps.app.goo.gl/cxUYra41TmqbLCP49',
>     maps_embed_url = 'https://www.google.com/maps?q=25.2062507,85.5338655&z=17&output=embed',
>     phone = 'Call number to be confirmed (WhatsApp: +91 73525 52000)'
> where id = 1;
> ```

## 3. Configure Environment Variables
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. From **Supabase Dashboard → Project Settings → API**, copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon / public key** → `VITE_SUPABASE_ANON_KEY`
3. **Never** put your `service_role` key in `.env` or any frontend file, and never commit `.env` to GitHub.

## 4. Deploy to GitHub Pages
This repository includes a ready-to-use GitHub Actions workflow at `.github/workflows/deploy.yml` and uses `HashRouter` + `base: './'` so direct links and refreshes on `#/admin` and `#/` never 404 on static hosting.

1. Push this repository to GitHub (`main` branch).
2. In your GitHub repo, go to **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Push a commit to `main` (or run the workflow manually from **Actions**). Your live site will publish automatically!
