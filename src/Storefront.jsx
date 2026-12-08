import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Check,
  Clock,
  Eye,
  Flame,
  HeartHandshake,
  History,
  IndianRupee,
  Info,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Navigation,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Users,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useCart, useStore } from './store';
import {
  HERO_SPREAD_IMAGE,
  MENU_CATEGORIES,
  STORY_KITCHEN_IMAGE,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  isPlaceholderWhatsApp,
} from './services';

// ============================================================================
// SHARED UI PRIMITIVES (BrandLogo, VegBadge, DishImage)
// ============================================================================

export function BrandLogo({ dark = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-[#C83226] text-white flex items-center justify-center shadow-sm shadow-[#C83226]/25 shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" className="w-6 h-6" fill="none">
          <path d="M7 22c0 6.5 5.8 11 13 11s13-4.5 13-11H7z" fill="currentColor" />
          <path d="M32 21l5.5-2" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
          <path
            d="M14 17c0-3 2.5-3.5 2.5-6.5M20 16.5c0-3.5 2.5-4 2.5-7.5M26 17c0-3 2.5-3.5 2.5-6.5"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`font-display font-extrabold tracking-tight block ${titleSize} ${
            dark ? 'text-white' : 'text-[#1C1917]'
          }`}
        >
          Pappu&apos;s <span className="text-[#C83226]">Fast Food</span>
        </span>
        <span
          className={`block text-[11px] font-medium tracking-wide uppercase ${
            dark ? 'text-stone-400' : 'text-[#57534E]'
          }`}
        >
          Station Road • Bihar Sharif
        </span>
      </div>
    </div>
  );
}

export function VegBadge({ dietType = 'veg', showLabel = false }) {
  const config = {
    veg: {
      border: 'border-[#15803D]',
      fill: 'bg-[#15803D]',
      text: 'text-[#15803D]',
      label: 'Veg',
      shape: 'dot',
    },
    'non-veg': {
      border: 'border-[#B91C1C]',
      fill: 'text-[#B91C1C]',
      text: 'text-[#B91C1C]',
      label: 'Non-Veg',
      shape: 'triangle',
    },
    egg: {
      border: 'border-[#B45309]',
      fill: 'bg-[#B45309]',
      text: 'text-[#B45309]',
      label: 'Egg',
      shape: 'dot',
    },
  };

  const style = config[dietType] || config.veg;

  return (
    <span
      className="inline-flex items-center gap-1.5"
      title={style.label}
      aria-label={style.label}
    >
      <span
        className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border-[1.5px] bg-white shrink-0 ${style.border}`}
      >
        {style.shape === 'triangle' ? (
          <svg viewBox="0 0 10 10" className={`w-2.5 h-2.5 fill-current ${style.fill}`}>
            <polygon points="5,1.5 9,8.5 1,8.5" />
          </svg>
        ) : (
          <span className={`w-2 h-2 rounded-full ${style.fill}`} />
        )}
      </span>
      {showLabel && (
        <span className={`text-xs font-semibold ${style.text}`}>{style.label}</span>
      )}
    </span>
  );
}

export function DishImage({ src, alt, className = '', showStockTag = true }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#F5EFE6] to-[#EADBC8] text-[#78716C] ${className}`}
      >
        <Utensils className="w-8 h-8 mb-1.5 text-[#C83226]/60" />
        <span className="text-xs font-medium px-3 text-center">Dish photo pending</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F5EFE6] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {showStockTag && (
        <span
          title="Representative stock photograph — replaceable anytime via Admin Dashboard"
          className="absolute bottom-2 left-2 rounded-md bg-black/60 backdrop-blur-xs px-2 py-0.5 text-[10px] font-medium text-white/90"
        >
          Representative photo
        </span>
      )}
    </div>
  );
}

// ============================================================================
// NAVIGATION BAR
// ============================================================================

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Menu', href: '#menu' },
  { label: 'About Us', href: '#story' },
  { label: 'Contact', href: '#contact' },
];

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, setIsCartOpen, items, customerName, pickupNote } = useCart();
  const { business } = useStore();

  const whatsappHref = buildWhatsAppUrl({
    rawNumber: business.whatsapp_number,
    message: buildWhatsAppOrderMessage({
      businessName: business.business_name,
      items,
      customerName,
      pickupNote,
    }),
  });

  const scrollToSection = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DFD1] bg-[#FFFDF9]/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <a
          href="#home"
          onClick={(e) => scrollToSection(e, '#home')}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C83226] rounded-lg"
        >
          <BrandLogo />
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => scrollToSection(e, link.href)}
              className="text-sm font-semibold text-[#44403C] hover:text-[#C83226] transition-colors py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:border-[#C83226]/40 hover:bg-[#FFF7ED] transition-all cursor-pointer"
            aria-label={`Open order cart (${totalItems} items)`}
          >
            <ShoppingBag className="w-4 h-4 text-[#C83226]" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#C83226] text-white text-xs font-bold tabular-nums">
                {totalItems}
              </span>
            )}
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Order on WhatsApp</span>
          </a>

          <Link
            to="/admin"
            title="Admin Dashboard"
            className="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E8DFD1] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F5EFE6] transition-colors"
            aria-label="Admin Dashboard"
          >
            <ShieldCheck className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E8DFD1] bg-white text-[#1C1917] cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E8DFD1] bg-[#FFFDF9] px-4 py-4 space-y-2 shadow-lg">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => scrollToSection(e, link.href)}
              className="block rounded-xl px-4 py-3 text-base font-semibold text-[#1C1917] hover:bg-[#F5EFE6] transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2 border-t border-[#E8DFD1] flex flex-col gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] text-white px-4 py-3 text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order on WhatsApp</span>
            </a>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DFD1] bg-white text-[#44403C] px-4 py-2.5 text-sm font-semibold"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Owner Admin Dashboard</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

// ============================================================================
// HERO SECTION
// ============================================================================

function HeroSection() {
  const { business } = useStore();
  const { items, customerName, pickupNote } = useCart();

  const whatsappHref = buildWhatsAppUrl({
    rawNumber: business.whatsapp_number,
    message: buildWhatsAppOrderMessage({
      businessName: business.business_name,
      items,
      customerName,
      pickupNote,
    }),
  });

  const scrollToMenu = () => {
    const el = document.querySelector('#menu');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFF8EE] via-[#FFFDF9] to-[#FFFDF9] pt-8 pb-14 sm:pt-12 sm:pb-20"
    >
      <div
        className="pointer-events-none absolute -top-28 right-0 w-[420px] h-[420px] rounded-full bg-[#FDE68A]/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 w-[320px] h-[320px] rounded-full bg-[#C83226]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E8DFD1] bg-white px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#7C2D12] shadow-2xs">
            <span className="inline-block w-2 h-2 rounded-full bg-[#C83226]" />
            <span>{business.years_active} in Bihar Sharif</span>
            <span className="text-[#D6D3D1]">•</span>
            <span className="inline-flex items-center gap-1 text-[#57534E]">
              <MapPin className="w-3.5 h-3.5 text-[#C83226]" />
              Kalyanpur, Station Road
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-[#1C1917] leading-[1.1]">
            {business.hero_headline}
          </h1>

          <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl">
            {business.hero_subtext}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={scrollToMenu}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C83226] hover:bg-[#A5241A] text-white px-6 py-3.5 text-base font-bold shadow-md shadow-[#C83226]/20 transition-all cursor-pointer"
            >
              <span>Explore Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#15803D] bg-white hover:bg-[#F0FDF4] text-[#15803D] px-6 py-3.5 text-base font-bold transition-all"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Order on WhatsApp</span>
            </a>
          </div>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
            <div className="rounded-xl border border-[#E8DFD1] bg-white/80 px-4 py-3 flex items-start gap-3">
              <Store className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#1C1917]">
                  Takeaway &amp; Dine-In
                </p>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Send pickup requests via WhatsApp (no home delivery currently).
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-[#E8DFD1] bg-white/80 px-4 py-3 flex items-start gap-3">
              <span className="text-base font-extrabold text-[#C83226] leading-none mt-0.5">
                ₹50+
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#1C1917]">
                  Student-Friendly Combos
                </p>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Popular picks like 2 Egg Roll (₹50) &amp; 2 Chilli 2 Paratha (₹60).
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative">
          <div className="relative rounded-3xl overflow-hidden border border-[#E8DFD1] shadow-xl bg-white p-2 sm:p-3">
            <div className="group rounded-2xl overflow-hidden aspect-[4/3]">
              <DishImage
                src={HERO_SPREAD_IMAGE}
                alt="Representative Indo-Chinese wok chowmein dish"
                className="w-full h-full"
                showStockTag={true}
              />
            </div>

            <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-6 sm:right-6 rounded-2xl border border-[#E8DFD1] bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center font-display font-extrabold text-sm shrink-0">
                16y
              </div>
              <div>
                <p className="text-xs font-bold text-[#1C1917]">Cart to Restaurant</p>
                <p className="text-[11px] text-[#57534E]">
                  Serving Kalyanpur &amp; Station Road
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// MENU CARD & POPULAR ITEMS
// ============================================================================

function MenuCard({ item, onSelectDish }) {
  const { addItem, updateQuantity, getItemQuantity } = useCart();

  const hasHalfFull = item.price_half != null || item.price_full != null;
  const defaultPortion =
    hasHalfFull && item.price_half != null
      ? 'half'
      : hasHalfFull && item.price_full != null
      ? 'full'
      : 'standard';

  const [selectedPortion, setSelectedPortion] = useState(defaultPortion);

  const activePrice =
    selectedPortion === 'half'
      ? item.price_half
      : selectedPortion === 'full'
      ? item.price_full
      : item.price_standard;

  const isUnpriced = Boolean(item.price_to_be_verified || activePrice == null);
  const qty = getItemQuantity(item.id, selectedPortion);
  const cartKey = `${item.id}__${selectedPortion}`;

  return (
    <article
      className={`group flex flex-col rounded-2xl border border-[#E8DFD1] bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        !item.is_available ? 'opacity-75' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onSelectDish?.(item)}
        className="relative aspect-[4/3] w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C83226]"
      >
        <DishImage src={item.image_url} alt={item.name} className="w-full h-full" />

        {item.is_popular && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E] shadow-2xs">
            <Flame className="w-3 h-3 text-[#D97706]" />
            Popular
          </span>
        )}

        {!item.is_available && (
          <div className="absolute inset-0 bg-stone-900/55 backdrop-blur-[1px] flex items-center justify-center">
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-[#1C1917] shadow">
              Currently Unavailable
            </span>
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <VegBadge dietType={item.diet_type} showLabel={true} />
          <span className="text-[11px] font-semibold text-[#78716C] bg-[#F5EFE6] px-2 py-0.5 rounded-md">
            {item.category}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectDish?.(item)}
          className="text-left focus:outline-none"
        >
          <h3 className="font-display text-lg font-bold text-[#1C1917] group-hover:text-[#C83226] transition-colors leading-snug">
            {item.name}
          </h3>
        </button>

        <p className="mt-1.5 text-sm text-[#57534E] line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        {item.serving_note && (
          <p className="mt-2 text-xs font-medium text-[#78716C]">{item.serving_note}</p>
        )}

        {hasHalfFull && (
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Select portion">
            {item.price_half != null && (
              <button
                type="button"
                onClick={() => setSelectedPortion('half')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedPortion === 'half'
                    ? 'border-[#C83226] bg-[#FEF2F2] text-[#C83226]'
                    : 'border-[#E8DFD1] bg-[#FFFDF9] text-[#57534E] hover:border-[#D6D3D1]'
                }`}
              >
                Half • ₹{item.price_half}
              </button>
            )}
            {item.price_full != null && (
              <button
                type="button"
                onClick={() => setSelectedPortion('full')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedPortion === 'full'
                    ? 'border-[#C83226] bg-[#FEF2F2] text-[#C83226]'
                    : 'border-[#E8DFD1] bg-[#FFFDF9] text-[#57534E] hover:border-[#D6D3D1]'
                }`}
              >
                Full • ₹{item.price_full}
              </button>
            )}
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F5EFE6]">
          <div>
            {isUnpriced ? (
              <span className="inline-block text-xs font-bold text-[#B45309] bg-[#FEF3C7]/70 px-2.5 py-1 rounded-lg">
                Price to be confirmed
              </span>
            ) : (
              <div className="flex items-baseline gap-1">
                <span className="font-display text-xl font-extrabold text-[#1C1917] tabular-nums">
                  ₹{activePrice}
                </span>
                {selectedPortion !== 'standard' && (
                  <span className="text-xs font-medium text-[#78716C] capitalize">
                    ({selectedPortion})
                  </span>
                )}
              </div>
            )}
          </div>

          {!item.is_available ? (
            <span className="text-xs font-semibold text-[#78716C] px-3 py-2 rounded-xl bg-[#F5EFE6]">
              Unavailable
            </span>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => addItem(item, selectedPortion)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#C83226] bg-[#FFF5F5] hover:bg-[#C83226] text-[#C83226] hover:text-white px-4 py-2 text-sm font-bold transition-all cursor-pointer min-h-[40px]"
            >
              <span>ADD</span>
              <Plus className="w-4 h-4" />
            </button>
          ) : (
            <div className="inline-flex items-center rounded-xl bg-[#C83226] text-white shadow-sm min-h-[40px]">
              <button
                type="button"
                onClick={() => updateQuantity(cartKey, -1)}
                className="px-2.5 py-2 hover:bg-[#A5241A] rounded-l-xl transition-colors cursor-pointer"
                aria-label={`Decrease quantity of ${item.name}`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-sm font-bold tabular-nums min-w-[26px] text-center">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(cartKey, 1)}
                className="px-2.5 py-2 hover:bg-[#A5241A] rounded-r-xl transition-colors cursor-pointer"
                aria-label={`Increase quantity of ${item.name}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function PopularSection({ onSelectDish }) {
  const { menuItems, loading } = useStore();
  const popularItems = menuItems.filter((item) => item.is_popular);

  if (!loading && popularItems.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-[#F5EFE6]/60 border-y border-[#E8DFD1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C83226] mb-1.5">
              <Flame className="w-4 h-4" />
              <span>Local Favourites</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
              Popular Items at Pappu&apos;s
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] mt-1">
              Student-favourite rolls, chilli-paratha combos, and kitchen specials — manageable from Admin.
            </p>
          </div>
          <a
            href="#menu"
            onClick={(e) => {
              e.preventDefault();
              document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C83226] hover:text-[#A5241A] shrink-0"
          >
            <span>See full menu</span>
            <ArrowDown className="w-4 h-4" />
          </a>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E8DFD1] bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EADBC8]/60" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-24 bg-[#F5EFE6] rounded" />
                  <div className="h-5 w-3/4 bg-[#F5EFE6] rounded" />
                  <div className="h-4 w-full bg-[#F5EFE6] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularItems.map((item) => (
              <MenuCard key={item.id} item={item} onSelectDish={onSelectDish} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================================
// SEGMENTED FULL FOOD MENU
// ============================================================================

const MENU_SEGMENTS = [
  { id: 'veg', title: 'Veg', subtitle: 'Pure vegetarian noodles, biryani, rolls & manchurian' },
  { id: 'non-veg', title: 'Non-Veg', subtitle: 'Chilli-paratha combos, chicken biryani, chowmein & manchurian' },
  { id: 'egg', title: 'Egg', subtitle: 'Classic egg rolls & wok-tossed egg chowmein' },
];

const DIET_FILTERS = [
  { id: 'all', label: 'All Items' },
  { id: 'veg', label: 'Veg Only', badge: 'veg' },
  { id: 'non-veg', label: 'Non-Veg', badge: 'non-veg' },
  { id: 'egg', label: 'Egg', badge: 'egg' },
];

function MenuSection({ onSelectDish }) {
  const { menuItems, loading, error, refetch } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDiet, setSelectedDiet] = useState('all');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesDiet = selectedDiet === 'all' || item.diet_type === selectedDiet;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesDiet && matchesSearch;
    });
  }, [menuItems, selectedCategory, selectedDiet, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDiet('all');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedDiet !== 'all';

  return (
    <section id="menu" className="py-14 sm:py-20 bg-[#FFFDF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C83226]">
              Explore Our Kitchen
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] mt-1">
              Full Food Menu
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] mt-1.5 max-w-2xl">
              Filter by Veg, Non-Veg, Egg, or dish category. Add items to build your pickup
              request on WhatsApp.
            </p>
          </div>
          <div className="text-xs font-medium text-[#78716C]">
            Showing <span className="font-bold text-[#1C1917]">{filteredItems.length}</span> of{' '}
            <span className="font-bold text-[#1C1917]">{menuItems.length}</span> dishes
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Could not refresh live menu from database.</p>
                <p className="text-xs text-amber-800">{error} Showing starter menu items.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-900 text-white px-3.5 py-2 text-xs font-bold hover:bg-amber-800 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        <div className="sticky top-[73px] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E8DFD1]/70 mb-6 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chowmein, egg roll, paratha, biryani..."
                aria-label="Search food items"
                className="w-full rounded-xl border border-[#E8DFD1] bg-white pl-10 pr-9 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#C83226] focus:outline-none focus:ring-2 focus:ring-[#C83226]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Dietary filter">
              {DIET_FILTERS.map((df) => {
                const active = selectedDiet === df.id;
                return (
                  <button
                    key={df.id}
                    type="button"
                    onClick={() => setSelectedDiet(df.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-[#1C1917] bg-[#1C1917] text-white shadow-xs'
                        : 'border-[#E8DFD1] bg-white text-[#44403C] hover:bg-[#F5EFE6]'
                    }`}
                  >
                    {df.badge && <VegBadge dietType={df.badge} />}
                    <span>{df.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Menu categories"
          >
            {MENU_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C83226] text-white shadow-sm shadow-[#C83226]/20'
                      : 'bg-[#F5EFE6] text-[#57534E] hover:bg-[#EADBC8] hover:text-[#1C1917]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E8DFD1] bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EADBC8]/60" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-28 bg-[#F5EFE6] rounded" />
                  <div className="h-5 w-2/3 bg-[#F5EFE6] rounded" />
                  <div className="h-4 w-full bg-[#F5EFE6] rounded" />
                  <div className="h-9 w-24 bg-[#F5EFE6] rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D6D3D1] bg-[#F5EFE6]/40 py-14 px-6 text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-white border border-[#E8DFD1] flex items-center justify-center mx-auto mb-4 text-[#C83226]">
              <UtensilsCrossed className="w-7 h-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#1C1917]">
              No matching dishes found
            </h3>
            <p className="text-sm text-[#57534E] mt-1.5">
              {searchQuery
                ? `Nothing matched "${searchQuery}" under the active filters.`
                : 'Try switching categories or clearing your dietary filter.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C83226] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#A5241A] cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-12">
            {MENU_SEGMENTS.map((segment) => {
              const segmentItems = filteredItems.filter(
                (item) => item.diet_type === segment.id
              );
              if (segmentItems.length === 0) return null;

              return (
                <div key={segment.id} className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8DFD1]">
                    <div className="flex items-center gap-2.5">
                      <VegBadge dietType={segment.id} />
                      <h3 className="font-display text-2xl font-extrabold text-[#1C1917]">
                        {segment.title}
                      </h3>
                      <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-xs font-bold text-[#57534E] tabular-nums">
                        {segmentItems.length}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#78716C]">{segment.subtitle}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {segmentItems.map((item) => (
                      <MenuCard key={item.id} item={item} onSelectDish={onSelectDish} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================================
// STORY, WHY CHOOSE US, CONTACT & FOOTER
// ============================================================================

const MILESTONES = [
  {
    step: 'Chapter 1 • The Early Days',
    title: 'Started as a Humble Food Cart',
    description:
      'Around 16 years ago, Pappu’s Fast Food began as a modest street-side food cart, serving hot rolls and wok-tossed noodles straight from the tawa and kadhai.',
    icon: Utensils,
  },
  {
    step: 'Chapter 2 • Building Trust',
    title: 'Becoming a Daily Student & Local Hangout',
    description:
      'Consistent flavours, filling portions, and pocket-friendly combos brought students, commuters, and neighbouring families back evening after evening.',
    icon: HeartHandshake,
  },
  {
    step: 'Chapter 3 • Today on Station Road',
    title: 'Grown into a Neighbourhood Restaurant',
    description:
      'From those early cart days, the kitchen has grown into a dedicated small restaurant in Kalyanpur, Station Road, Bihar Sharif—serving chowmein, rolls, chilli-paratha, manchurian, and biryani.',
    icon: Store,
  },
];

function StorySection() {
  return (
    <section id="story" className="py-14 sm:py-20 bg-[#F5EFE6]/70 border-y border-[#E8DFD1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl overflow-hidden border border-[#E8DFD1] bg-white p-2.5 shadow-md">
            <div className="group rounded-2xl overflow-hidden aspect-[4/3]">
              <DishImage
                src={STORY_KITCHEN_IMAGE}
                alt="Representative street-style rolls and fast food preparation"
                className="w-full h-full"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8DFD1] bg-white p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display text-lg font-extrabold text-[#1C1917]">
                Approx. 16 Years of Service
              </p>
              <p className="text-sm text-[#57534E]">
                Rooted in Kalyanpur, Station Road, Bihar Sharif.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C83226]">
              Our Journey
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] mt-1">
              From a Small Food Cart to Your Neighbourhood Kitchen
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] mt-2 leading-relaxed">
              Every plate served at Pappu&apos;s Fast Food carries nearly 16 years of local
              familiarity—built plate by plate with students, families, and Station Road regulars.
            </p>
          </div>

          <div className="space-y-4">
            {MILESTONES.map((milestone) => {
              const Icon = milestone.icon;
              return (
                <div
                  key={milestone.title}
                  className="relative rounded-2xl border border-[#E8DFD1] bg-white p-5 flex gap-4 shadow-2xs"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FEF2F2] text-[#C83226] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                      {milestone.step}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#1C1917] mt-0.5">
                      {milestone.title}
                    </h3>
                    <p className="text-sm text-[#57534E] mt-1 leading-relaxed">
                      {milestone.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

const STRENGTHS = [
  {
    title: '~16 Years of Experience',
    description:
      'Over a decade and a half serving Bihar Sharif—growing steadily from a street food cart into an established restaurant.',
    icon: History,
  },
  {
    title: 'Pocket-Friendly Pricing',
    description:
      'Thoughtful value combos like 2 Egg Roll (₹50) and 2 Chilli 2 Paratha (₹60) made for students and everyday meals.',
    icon: IndianRupee,
  },
  {
    title: 'Wide Fast-Food Variety',
    description:
      'One kitchen for Indo-Chinese chowmein, dry & gravy chilli, manchurian, flaky rolls, parathas, and biryani.',
    icon: Utensils,
  },
  {
    title: 'Easy Station Road Location',
    description:
      'Conveniently situated at Kalyanpur, Station Road in Bihar Sharif for quick takeaway pickups and dine-in visits.',
    icon: MapPin,
  },
  {
    title: 'Long-Standing Local Trust',
    description:
      'Built through familiar faces, regular college students, and local families across Nalanda.',
    icon: Users,
  },
];

function WhyChooseUs() {
  return (
    <section className="py-14 sm:py-20 bg-[#FFFDF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C83226]">
            Why Visit Us
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] mt-1">
            Simple Food, Honest Value, Familiar Faces
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] mt-2">
            No inflated claims—just the real reasons neighbours and students drop by Pappu&apos;s Fast
            Food.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {STRENGTHS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E8DFD1] bg-white p-6 hover:border-[#C83226]/35 hover:shadow-sm transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#1C1917]">{item.title}</h3>
                <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const { business } = useStore();
  const { items, customerName, pickupNote } = useCart();

  const whatsappHref = buildWhatsAppUrl({
    rawNumber: business.whatsapp_number,
    message: buildWhatsAppOrderMessage({
      businessName: business.business_name,
      items,
      customerName,
      pickupNote,
    }),
  });

  const phoneDigits = String(business.phone || '').replace(/[^\d+]/g, '');
  const isPhonePlaceholder =
    !phoneDigits ||
    business.phone.toLowerCase().includes('placeholder') ||
    business.phone.toLowerCase().includes('confirmed') ||
    /^(\+91)?0+$/.test(phoneDigits);

  const formattedWhatsapp = `+${String(business.whatsapp_number || '917352552000').replace(/\D/g, '')}`;

  return (
    <section id="contact" className="py-14 sm:py-20 bg-[#F5EFE6]/70 border-t border-[#E8DFD1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C83226]">
            Visit &amp; Connect
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] mt-1">
            Find Pappu&apos;s Fast Food
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] mt-2">
            Drop in for freshly prepared takeaway or send your pickup request directly on WhatsApp.
            Home delivery is currently not available.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 rounded-3xl border border-[#E8DFD1] bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#C83226] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                    Restaurant Address
                  </h3>
                  <p className="text-base font-semibold text-[#1C1917] mt-0.5">
                    {business.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] text-[#15803D] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                    WhatsApp Ordering &amp; Enquiry
                  </h3>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-bold text-[#15803D] hover:underline mt-0.5 inline-block tabular-nums"
                  >
                    {formattedWhatsapp}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                    Contact Number
                  </h3>
                  {isPhonePlaceholder ? (
                    <p className="text-sm font-medium text-[#57534E] mt-0.5">{business.phone}</p>
                  ) : (
                    <a
                      href={`tel:${phoneDigits}`}
                      className="text-base font-semibold text-[#1C1917] hover:text-[#C83226] mt-0.5 inline-block"
                    >
                      {business.phone}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#57534E] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                    Opening Hours
                  </h3>
                  <p className="text-base font-semibold text-[#1C1917] mt-0.5">
                    {business.opening_hours}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8DFD1] flex flex-col sm:flex-row gap-3">
              <a
                href={business.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DFD1] bg-[#FFFDF9] hover:bg-[#F5EFE6] text-[#1C1917] px-4 py-3 text-sm font-bold transition-colors"
              >
                <Navigation className="w-4 h-4 text-[#C83226]" />
                <span>Get Directions</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white px-4 py-3 text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#E8DFD1] bg-white shadow-xs min-h-[320px] sm:min-h-[380px] flex flex-col">
            <iframe
              title="Pappu's Fast Food Location Map — Kalyanpur, Station Road, Bihar Sharif"
              src={business.maps_embed_url}
              className="w-full h-full min-h-[320px] border-0 flex-1"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { business } = useStore();
  const { items, customerName, pickupNote } = useCart();

  const whatsappHref = buildWhatsAppUrl({
    rawNumber: business.whatsapp_number,
    message: buildWhatsAppOrderMessage({
      businessName: business.business_name,
      items,
      customerName,
      pickupNote,
    }),
  });

  const scrollTo = (e, id) => {
    e.preventDefault();
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#1C1917] text-stone-300 pt-14 pb-24 sm:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-stone-800">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo dark={true} />
            <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
              {business.tagline}. Serving Indo-Chinese fast food, rolls, parathas, manchurian, and
              biryani for takeaway &amp; dine-in.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order on WhatsApp</span>
            </a>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#home" onClick={(e) => scrollTo(e, '#home')} className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#menu" onClick={(e) => scrollTo(e, '#menu')} className="hover:text-white transition-colors">
                  Food Menu
                </a>
              </li>
              <li>
                <a href="#story" onClick={(e) => scrollTo(e, '#story')} className="hover:text-white transition-colors">
                  Our Story
                </a>
              </li>
              <li>
                <a href="#contact" onClick={(e) => scrollTo(e, '#contact')} className="hover:text-white transition-colors">
                  Location &amp; Contact
                </a>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Dashboard</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Location &amp; Hours
            </h3>
            <div className="space-y-2.5 text-sm text-stone-400">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C83226] shrink-0 mt-0.5" />
                <span>{business.address}</span>
              </p>
              <p className="flex items-start gap-2">
                <MessageCircle className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-200 hover:text-white font-semibold tabular-nums"
                >
                  WhatsApp: +{String(business.whatsapp_number || '917352552000').replace(/\D/g, '')}
                </a>
              </p>
              <p className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{business.phone}</span>
              </p>
              <p className="text-xs font-semibold text-stone-300">
                Opening Hours: {business.opening_hours}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            &copy; {new Date().getFullYear()} {business.business_name}. All rights reserved.
          </p>
          <p>
            Note: Dish images shown are representative stock visuals until replaced with kitchen
            photos via the Admin Dashboard.
          </p>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// CART DRAWER & DISH MODAL
// ============================================================================

function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    customerName,
    setCustomerName,
    pickupNote,
    setPickupNote,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    confirmedSubtotal,
    hasUnpricedItems,
  } = useCart();

  const { business } = useStore();
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  const message = buildWhatsAppOrderMessage({
    businessName: business.business_name,
    items,
    customerName,
    pickupNote,
  });

  const whatsappUrl = buildWhatsAppUrl({
    rawNumber: business.whatsapp_number,
    message,
  });

  const isWhatsAppPlaceholder = isPlaceholderWhatsApp(business.whatsapp_number);

  return (
    <>
      {totalItems > 0 && !isCartOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full rounded-2xl bg-[#1C1917] hover:bg-stone-800 text-white px-5 py-3.5 shadow-2xl border border-stone-700 flex items-center justify-between gap-4 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-9 h-9 rounded-xl bg-[#C83226] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold tabular-nums">
                  {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
                  {confirmedSubtotal > 0 && ` • ₹${confirmedSubtotal}`}
                  {hasUnpricedItems && ' (+ unpriced)'}
                </p>
                <p className="text-[11px] text-stone-300">
                  Review pickup cart &amp; send on WhatsApp
                </p>
              </div>
            </div>
            <span className="rounded-xl bg-[#15803D] px-3.5 py-2 text-xs font-bold text-white shrink-0">
              View Cart
            </span>
          </button>
        </div>
      )}

      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setIsCartOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <div
            className="w-full max-w-md bg-[#FFFDF9] h-full shadow-2xl flex flex-col border-l border-[#E8DFD1]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E8DFD1] bg-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#C83226]" />
                <div>
                  <h2
                    id="cart-drawer-title"
                    className="font-display text-lg font-extrabold text-[#1C1917]"
                  >
                    Your Pickup Order Request
                  </h2>
                  <p className="text-xs text-[#78716C]">
                    Takeaway pickup at {business.landmark}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart drawer"
                className="w-9 h-9 rounded-xl border border-[#E8DFD1] flex items-center justify-center text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#F5EFE6] text-[#C83226] flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1C1917]">
                    Your pickup cart is empty
                  </h3>
                  <p className="text-sm text-[#57534E] max-w-xs mx-auto">
                    Browse our chowmein, egg rolls, chilli-paratha combos, and biryani to build
                    your WhatsApp request.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#C83226] text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                      {totalItems} {totalItems === 1 ? 'Item' : 'Items'} Selected
                    </span>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>

                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={item.key}
                        className="rounded-2xl border border-[#E8DFD1] bg-white p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <VegBadge dietType={item.dietType} />
                            <p className="font-display font-bold text-sm text-[#1C1917] truncate">
                              {item.name}
                            </p>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-[#57534E]">
                            {item.portion !== 'standard' && (
                              <span className="capitalize font-semibold bg-[#F5EFE6] px-2 py-0.5 rounded">
                                {item.portion}
                              </span>
                            )}
                            {item.priceToBeVerified || item.price == null ? (
                              <span className="text-[#B45309] font-semibold">
                                Price to be confirmed
                              </span>
                            ) : (
                              <span className="font-bold text-[#1C1917] tabular-nums">
                                ₹{item.price * item.quantity}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="inline-flex items-center rounded-xl border border-[#E8DFD1] bg-[#FFFDF9]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="p-1.5 text-[#57534E] hover:text-[#C83226] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2 text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="p-1.5 text-[#57534E] hover:text-[#C83226] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1.5 text-[#A8A29E] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-3 pt-2 border-t border-[#E8DFD1]">
                    <div>
                      <label
                        htmlFor="cart-customer-name"
                        className="block text-xs font-semibold text-[#44403C] mb-1"
                      >
                        Your Name (optional)
                      </label>
                      <input
                        id="cart-customer-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Rahul Kumar"
                        className="w-full rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2 text-sm focus:border-[#C83226] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cart-pickup-note"
                        className="block text-xs font-semibold text-[#44403C] mb-1"
                      >
                        Spice / Pickup Note (optional)
                      </label>
                      <input
                        id="cart-pickup-note"
                        type="text"
                        value={pickupNote}
                        onChange={(e) => setPickupNote(e.target.value)}
                        placeholder="e.g. Medium spicy, will pick up in 20 mins"
                        className="w-full rounded-xl border border-[#E8DFD1] bg-white px-3.5 py-2 text-sm focus:border-[#C83226] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setShowPreview((p) => !p)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{showPreview ? 'Hide' : 'Preview'} WhatsApp message</span>
                    </button>
                    {showPreview && (
                      <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-[#E8DFD1] bg-[#F5EFE6]/60 p-3 text-xs text-[#1C1917] font-sans leading-relaxed">
                        {message}
                      </pre>
                    )}
                  </div>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-[#E8DFD1] bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#57534E]">Estimated Total</span>
                  <span className="font-display text-xl font-extrabold text-[#1C1917] tabular-nums">
                    {confirmedSubtotal > 0 ? `₹${confirmedSubtotal}` : 'To be confirmed'}
                    {hasUnpricedItems && confirmedSubtotal > 0 && ' + unpriced'}
                  </span>
                </div>

                {isWhatsAppPlaceholder && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
                    WhatsApp number is currently a placeholder. Update it in the Admin Dashboard to
                    route directly to the restaurant&apos;s chat.
                  </div>
                )}

                <div className="rounded-xl bg-[#F5EFE6]/70 px-3 py-2 flex items-start gap-2 text-[11px] text-[#57534E]">
                  <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <span>
                    Opening WhatsApp sends an availability &amp; pickup request only. Your order is
                    confirmed once the restaurant replies.
                  </span>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white px-5 py-3.5 text-sm font-bold shadow-sm transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function DishModal({ dish, onClose }) {
  const { addItem } = useCart();
  const hasHalfFull = dish && (dish.price_half != null || dish.price_full != null);

  const [portion, setPortion] = useState('standard');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!dish) return;
    if (dish.price_half != null) setPortion('half');
    else if (dish.price_full != null) setPortion('full');
    else setPortion('standard');
    setAddedFeedback(false);
  }, [dish]);

  useEffect(() => {
    if (!dish) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dish, onClose]);

  if (!dish) return null;

  const activePrice =
    portion === 'half'
      ? dish.price_half
      : portion === 'full'
      ? dish.price_full
      : dish.price_standard;

  const isUnpriced = Boolean(dish.price_to_be_verified || activePrice == null);

  const handleAdd = () => {
    addItem(dish, portion);
    setAddedFeedback(true);
    setTimeout(() => {
      onClose();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/10] w-full shrink-0">
          <DishImage src={dish.image_url} alt={dish.name} className="w-full h-full" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1C1917] flex items-center justify-center shadow cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between gap-2">
            <VegBadge dietType={dish.diet_type} showLabel={true} />
            <span className="text-xs font-semibold text-[#57534E] bg-[#F5EFE6] px-2.5 py-1 rounded-md">
              {dish.category}
            </span>
          </div>

          <div>
            <h3 id="dish-modal-title" className="font-display text-2xl font-extrabold text-[#1C1917]">
              {dish.name}
            </h3>
            <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{dish.description}</p>
            {dish.serving_note && (
              <p className="mt-2 text-xs font-semibold text-[#78716C]">{dish.serving_note}</p>
            )}
          </div>

          {hasHalfFull && (
            <div className="space-y-2 pt-2 border-t border-[#E8DFD1]">
              <p className="text-xs font-bold uppercase tracking-wide text-[#44403C]">
                Choose Portion
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {dish.price_half != null && (
                  <button
                    type="button"
                    onClick={() => setPortion('half')}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      portion === 'half'
                        ? 'border-[#C83226] bg-[#FEF2F2]'
                        : 'border-[#E8DFD1] bg-white'
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#57534E]">Half Plate</span>
                    <span className="font-display text-lg font-extrabold text-[#1C1917] tabular-nums">
                      ₹{dish.price_half}
                    </span>
                  </button>
                )}
                {dish.price_full != null && (
                  <button
                    type="button"
                    onClick={() => setPortion('full')}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      portion === 'full'
                        ? 'border-[#C83226] bg-[#FEF2F2]'
                        : 'border-[#E8DFD1] bg-white'
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#57534E]">Full Plate</span>
                    <span className="font-display text-lg font-extrabold text-[#1C1917] tabular-nums">
                      ₹{dish.price_full}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 border-t border-[#E8DFD1] bg-white flex items-center justify-between gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#78716C]">
              {isUnpriced ? 'Status' : 'Item Price'}
            </span>
            <span className="font-display text-xl font-extrabold text-[#1C1917] tabular-nums">
              {isUnpriced ? 'To be confirmed' : `₹${activePrice}`}
            </span>
          </div>

          {!dish.is_available ? (
            <button
              type="button"
              disabled
              className="rounded-xl bg-[#E7E5E4] text-[#78716C] px-6 py-3 text-sm font-bold cursor-not-allowed"
            >
              Currently Unavailable
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C83226] hover:bg-[#A5241A] text-white px-6 py-3 text-sm font-bold shadow-sm transition-all cursor-pointer"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add to Pickup Cart</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// HOME PAGE ENTRY
// ============================================================================

export default function HomePage() {
  const [selectedDish, setSelectedDish] = useState(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-[#1C1917]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <PopularSection onSelectDish={setSelectedDish} />
        <MenuSection onSelectDish={setSelectedDish} />
        <StorySection />
        <WhyChooseUs />
        <ContactSection />
      </main>
      <Footer />
      <CartDrawer />
      <DishModal dish={selectedDish} onClose={() => setSelectedDish(null)} />
    </div>
  );
}
