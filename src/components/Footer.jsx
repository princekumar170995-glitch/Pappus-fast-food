import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../lib/whatsapp';

export default function Footer() {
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
          {/* Brand */}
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

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="#home"
                  onClick={(e) => scrollTo(e, '#home')}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#menu"
                  onClick={(e) => scrollTo(e, '#menu')}
                  className="hover:text-white transition-colors"
                >
                  Food Menu
                </a>
              </li>
              <li>
                <a
                  href="#story"
                  onClick={(e) => scrollTo(e, '#story')}
                  className="hover:text-white transition-colors"
                >
                  Our Story
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => scrollTo(e, '#contact')}
                  className="hover:text-white transition-colors"
                >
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

          {/* Location & Contact */}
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
