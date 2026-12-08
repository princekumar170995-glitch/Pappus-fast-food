import { ArrowRight, MapPin, MessageCircle, Store } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { HERO_SPREAD_IMAGE } from '../data/seedData';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../lib/whatsapp';
import DishImage from './DishImage';

export default function HeroSection() {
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
      {/* Subtle warm radial glow */}
      <div
        className="pointer-events-none absolute -top-28 right-0 w-[420px] h-[420px] rounded-full bg-[#FDE68A]/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 w-[320px] h-[320px] rounded-full bg-[#C83226]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Copy */}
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

          {/* CTAs */}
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

          {/* Transparent Pickup / Heritage Strip */}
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

        {/* Right Photography Showcase */}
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

            {/* Floating Heritage Badge */}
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
