-- ============================================================================
-- Pappu's Fast Food — Supabase Database Schema, RLS Policies & Seed Data
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ============================================================================

-- 1. Admin Whitelist Table & Security Helper (Supports multiple administrators: Owner & Developer)
create table if not exists public.admin_users (
  email text primary key,
  display_name text not null default '',
  role_label text not null default 'Administrator',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Only authorized admins can view the admin roster (no public exposure)
create policy "Admins can view admin_users"
  on public.admin_users for select
  to authenticated
  using (
    lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or public.is_admin()
  );

-- 2. Business Settings Table (Single Row: id = 1)
create table if not exists public.business_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'Pappu''s Fast Food',
  tagline text not null default 'From a Humble Food Cart to Bihar Sharif''s Trusted Fast-Food Kitchen',
  years_active text not null default 'Approx. 16 Years',
  address text not null default 'Kalyanpur, Station Road, Bihar Sharif, Nalanda, Bihar, India',
  landmark text not null default 'Near Station Road, Kalyanpur, Bihar Sharif',
  phone text not null default 'Call number to be confirmed (WhatsApp: +91 73525 52000)',
  whatsapp_number text not null default '917352552000',
  opening_hours text not null default '11:00 AM – 9:00 PM',
  maps_url text not null default 'https://maps.app.goo.gl/cxUYra41TmqbLCP49',
  maps_embed_url text not null default 'https://www.google.com/maps?q=25.2062507,85.5338655&z=17&output=embed',
  hero_headline text not null default 'Wok-Fired Flavours & Street Rolls, Trusted for ~16 Years',
  hero_subtext text not null default 'Serving Bihar Sharif students, families, and food lovers with freshly tossed chowmein, flaky egg & chicken rolls, dry & gravy chilli, parathas, manchurian, and biryani.',
  updated_at timestamptz not null default now()
);

alter table public.business_settings enable row level security;

create policy "Public can read business_settings"
  on public.business_settings for select
  using (true);

create policy "Only admins can insert business_settings"
  on public.business_settings for insert
  to authenticated
  with check (public.is_admin());

create policy "Only admins can update business_settings"
  on public.business_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Menu Items Table
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (
    category in ('Chowmein', 'Rolls', 'Chilli and Paratha', 'Biryani', 'Special Items')
  ),
  diet_type text not null check (diet_type in ('veg', 'non-veg', 'egg')),
  description text not null default '',
  price_standard integer check (price_standard is null or price_standard >= 0),
  price_half integer check (price_half is null or price_half >= 0),
  price_full integer check (price_full is null or price_full >= 0),
  serving_note text not null default '',
  price_to_be_verified boolean not null default false,
  is_popular boolean not null default false,
  is_available boolean not null default true,
  image_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;

create policy "Public can read menu_items"
  on public.menu_items for select
  using (true);

create policy "Only admins can insert menu_items"
  on public.menu_items for insert
  to authenticated
  with check (public.is_admin());

create policy "Only admins can update menu_items"
  on public.menu_items for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete menu_items"
  on public.menu_items for delete
  to authenticated
  using (public.is_admin());

-- 4. Updated-at Timestamp Trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_business_settings_updated_at on public.business_settings;
create trigger set_business_settings_updated_at
  before update on public.business_settings
  for each row execute function public.handle_updated_at();

drop trigger if exists set_menu_items_updated_at on public.menu_items;
create trigger set_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.handle_updated_at();

-- 5. Storage Bucket for Dish Photography
insert into storage.buckets (id, name, public)
values ('dish-images', 'dish-images', true)
on conflict (id) do nothing;

create policy "Public can view dish images"
  on storage.objects for select
  using (bucket_id = 'dish-images');

create policy "Admins can upload dish images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'dish-images' and public.is_admin());

create policy "Admins can update dish images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'dish-images' and public.is_admin());

create policy "Admins can delete dish images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'dish-images' and public.is_admin());

-- 6. Seed Default Business Row
insert into public.business_settings (id)
values (1)
on conflict (id) do nothing;

-- 7. Seed Initial Menu Items (Arranged by Veg, Non-Veg, and Egg segments)
insert into public.menu_items (
  name, category, diet_type, description,
  price_standard, price_half, price_full,
  serving_note, price_to_be_verified, is_popular, is_available, image_url, sort_order
) values
-- VEG SEGMENT
(
  'Veg Chowmein',
  'Chowmein',
  'veg',
  'Street-style high-flame noodles tossed with shredded cabbage, crunchy carrots, capsicum, and soy-garlic seasoning.',
  null, null, null,
  'Half / Full options — price to be updated in Admin',
  true, false, true,
  './images/veg-chowmein.jpg',
  1
),
(
  'Veg Biryani',
  'Biryani',
  'veg',
  'Aromatic long-grain rice layered with spiced seasonal vegetables and whole spices.',
  null, null, null,
  'Price & serving details to be verified',
  true, false, true,
  './images/veg-biryani.jpg',
  2
),
(
  'Veg Roll',
  'Rolls',
  'veg',
  'Warm flaky paratha rolled around spiced sautéed veggies, crunchy onion rings, and tangy chutney.',
  null, null, null,
  'Price to be updated in Admin',
  true, false, true,
  './images/kathi-rolls.jpg',
  3
),
(
  'Veg Manchurian',
  'Special Items',
  'veg',
  'Golden fried vegetable dumplings tossed in aromatic ginger-garlic and dark soy Manchurian sauce.',
  null, null, null,
  'Half / Full options — price to be updated in Admin',
  true, false, true,
  './images/veg-manchurian.jpg',
  4
),
-- NON-VEG SEGMENT
(
  '2 Chilli 2 Paratha',
  'Chilli and Paratha',
  'non-veg',
  'A student-favourite value combo pairing spicy Indo-Chinese chilli preparation with two hot, flaky tawa parathas.',
  60, null, null,
  '2 Chilli + 2 Parathas',
  false, true, true,
  './images/paratha.jpg',
  5
),
(
  'Half Plate Dry Chilli + 2 Paratha',
  'Chilli and Paratha',
  'non-veg',
  'Half plate wok-tossed dry chilli with crisp capsicum and onions served alongside two warm layered parathas.',
  105, null, null,
  'Half plate Dry Chilli + 2 Parathas',
  false, true, true,
  './images/chilli-paneer.jpg',
  6
),
(
  'Chicken Biryani',
  'Biryani',
  'non-veg',
  'Fragrant spiced basmati biryani cooked with tender chicken pieces. Exact price and plate size to be confirmed.',
  null, null, null,
  'Price & serving details to be verified',
  true, true, true,
  './images/chicken-biryani.jpg',
  7
),
(
  'Chicken Chowmein',
  'Chowmein',
  'non-veg',
  'Wok-tossed noodles with tender chicken strips, crisp vegetables, black pepper, and classic Desi-Chinese sauces.',
  null, null, null,
  'Half / Full options — price to be updated in Admin',
  true, false, true,
  './images/chicken-chowmein.jpg',
  8
),
(
  'Chicken Manchurian',
  'Special Items',
  'non-veg',
  'Tender chicken bites simmered in a rich, savoury Indo-Chinese Manchurian glaze with spring onions.',
  null, null, null,
  'Half / Full options — price to be updated in Admin',
  true, false, true,
  './images/chicken-manchurian.avif',
  9
),
(
  'Dry and Gravy Chilli',
  'Chilli and Paratha',
  'non-veg',
  'Crispy chicken tossed in fiery green chilli, garlic, and soy sauce — available dry or with rich gravy.',
  null, null, null,
  'Half / Full options — price to be updated in Admin',
  true, false, true,
  './images/chilli-chicken.jpg',
  10
),
-- EGG SEGMENT
(
  '2 Egg Roll',
  'Rolls',
  'egg',
  'Two freshly cooked golden parathas layered with spiced beaten egg, crisp sliced onions, and tangy house sauces.',
  50, null, null,
  '2 Egg Rolls per order',
  false, true, true,
  './images/egg-roll.jpg',
  11
),
(
  'Egg Chowmein',
  'Chowmein',
  'egg',
  'Wok-tossed street-style noodles stir-fried with scrambled egg, crisp cabbage, carrots, capsicum, and house sauces.',
  null, null, null,
  'Half / Full options — price to be updated in Admin',
  true, false, true,
  './images/veg-chowmein.jpg',
  12
);

-- ============================================================================
-- IMPORTANT FINAL STEP FOR TWO-ADMIN ACCESS (Business Owner + Developer):
-- Never hardcode passwords in code or SQL files.
-- 1. In Supabase Dashboard -> Authentication -> Users -> Add User:
--      - Create Account #1 for the Business Owner (father) with their email + strong password.
--      - Create Account #2 for the Website Developer (you) with your email + strong password.
--      - Check "Auto Confirm User" for both.
-- 2. In Authentication -> Sign In / Providers -> disable "Allow new users to sign up".
-- 3. Register both emails in public.admin_users (replace with your real emails):
--    insert into public.admin_users (email, display_name, role_label) values
--      ('father-owner@example.com', 'Business Owner', 'Business Owner'),
--      ('developer@example.com', 'Website Developer', 'Developer');
-- ============================================================================
