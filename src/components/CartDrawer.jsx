import { useEffect, useState } from 'react';
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  Info,
  Eye,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import VegBadge from './VegBadge';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  isPlaceholderWhatsApp,
} from '../lib/whatsapp';

export default function CartDrawer() {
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
      {/* Persistent Sticky Bottom Cart Bar (when items exist & drawer is closed) */}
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

      {/* Slide-Over Cart Drawer */}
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
            {/* Header */}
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

            {/* Body */}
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
                  {/* Clear Cart */}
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

                  {/* Items List */}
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

                  {/* Optional Pickup Details */}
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

                  {/* Message Preview Toggle */}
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

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-5 border-t border-[#E8DFD1] bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#57534E]">
                    Estimated Total
                  </span>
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
