import { MapPin, Phone, Clock, MessageCircle, Navigation } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../lib/whatsapp';

export default function ContactSection() {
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
          {/* Contact Details */}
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
                    <p className="text-sm font-medium text-[#57534E] mt-0.5">
                      {business.phone}
                    </p>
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

          {/* Embedded Google Map */}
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
