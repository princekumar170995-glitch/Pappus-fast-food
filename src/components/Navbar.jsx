import { useState } from 'react';
import { Menu, X, ShoppingBag, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../lib/whatsapp';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Menu', href: '#menu' },
  { label: 'About Us', href: '#story' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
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

        {/* Desktop Nav */}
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

        {/* Actions */}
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

      {/* Mobile Nav Drawer */}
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
