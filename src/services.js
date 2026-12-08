import { createClient } from '@supabase/supabase-js';

// ============================================================================
// 1. SUPABASE CLIENT & PASSWORD RECOVERY HELPERS
// ============================================================================

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY?.trim() || '';

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    isValidHttpUrl(supabaseUrl) &&
    !supabaseUrl.includes('your-project') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

/**
 * Returns the exact password recovery redirect URL.
 * Uses http://localhost:5174/ for local Vite development instead of Supabase's legacy :3000 default.
 */
export function getPasswordRecoveryRedirectUrl() {
  const configuredRedirect = import.meta.env?.VITE_AUTH_REDIRECT_URL?.trim();
  if (configuredRedirect && isValidHttpUrl(configuredRedirect)) {
    return configuredRedirect;
  }

  if (typeof window !== 'undefined') {
    if (
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    ) {
      return 'http://localhost:5174/';
    }
    return `${window.location.origin}${window.location.pathname}`;
  }

  return 'http://localhost:5174/';
}

/**
 * Captures whether the current page load contains a Supabase auth/recovery callback
 * before HashRouter modifies window.location.hash.
 */
export function inspectAuthCallbackInUrl() {
  if (typeof window === 'undefined') {
    return { isRecovery: false, hasAuthCode: false, errorDescription: '' };
  }

  const hash = window.location.hash || '';
  const searchParams = new URLSearchParams(window.location.search || '');
  const rawHashQuery = hash.includes('#') ? hash.replace(/^#/, '') : '';
  const hashParams = new URLSearchParams(rawHashQuery.includes('=') ? rawHashQuery : '');

  const type = hashParams.get('type') || searchParams.get('type') || '';
  const errorDescription =
    hashParams.get('error_description') ||
    searchParams.get('error_description') ||
    hashParams.get('error') ||
    searchParams.get('error') ||
    '';

  const hasAccessToken = Boolean(hashParams.get('access_token'));
  const hasAuthCode = Boolean(searchParams.get('code'));
  const isRecovery =
    type === 'recovery' ||
    searchParams.get('recovery') === '1' ||
    Boolean(errorDescription);

  return {
    isRecovery,
    hasAuthCode,
    hasAccessToken,
    errorDescription,
  };
}

let client = null;
if (isSupabaseConfigured) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    client = null;
  }
}

export const supabase = client;

// ============================================================================
// 2. WHATSAPP ORDERING HELPERS
// ============================================================================

export function sanitizeWhatsAppNumber(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function isPlaceholderWhatsApp(rawNumber) {
  const digits = sanitizeWhatsAppNumber(rawNumber);
  return !digits || /^91?0+$/.test(digits);
}

export function buildWhatsAppOrderMessage({
  businessName = "Pappu's Fast Food",
  items = [],
  customerName = '',
  pickupNote = '',
}) {
  const lines = [`Hello ${businessName}!`, ''];

  if (items.length === 0) {
    lines.push('I would like to enquire about your menu and pickup timings.');
  } else {
    lines.push('I would like to place a pickup order request:');
    lines.push('');

    let confirmedSubtotal = 0;
    let hasUnverifiedPrice = false;

    items.forEach((item, index) => {
      const portionText =
        item.portion && item.portion !== 'standard'
          ? ` (${item.portion === 'half' ? 'Half' : 'Full'})`
          : '';
      const qtyPrefix = item.quantity > 1 ? `${item.quantity}x ` : '';

      if (item.price == null || item.priceToBeVerified) {
        hasUnverifiedPrice = true;
        lines.push(`${index + 1}. ${qtyPrefix}${item.name}${portionText} – Price to be confirmed`);
      } else {
        const lineTotal = item.price * item.quantity;
        confirmedSubtotal += lineTotal;
        lines.push(`${index + 1}. ${qtyPrefix}${item.name}${portionText} – ₹${lineTotal}`);
      }
    });

    lines.push('');
    if (confirmedSubtotal > 0 && !hasUnverifiedPrice) {
      lines.push(`Total: ₹${confirmedSubtotal}`);
    } else if (confirmedSubtotal > 0 && hasUnverifiedPrice) {
      lines.push(`Total (confirmed items): ₹${confirmedSubtotal} + unpriced item(s)`);
    } else {
      lines.push('Total: Please confirm item prices');
    }
  }

  if (customerName.trim()) {
    lines.push(`Name: ${customerName.trim()}`);
  }
  if (pickupNote.trim()) {
    lines.push(`Note: ${pickupNote.trim()}`);
  }

  lines.push('');
  lines.push('Please confirm availability and pickup details.');

  return lines.join('\n');
}

export function buildWhatsAppUrl({ rawNumber, message }) {
  const cleanNumber = sanitizeWhatsAppNumber(rawNumber);
  const encoded = encodeURIComponent(message);
  if (!cleanNumber || isPlaceholderWhatsApp(cleanNumber)) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}

// ============================================================================
// 3. SEED DATA & BUSINESS DEFAULTS
// ============================================================================

export const MENU_CATEGORIES = [
  'All',
  'Chowmein',
  'Rolls',
  'Chilli and Paratha',
  'Biryani',
  'Special Items',
];

export const ADMIN_CATEGORIES = [
  'Chowmein',
  'Rolls',
  'Chilli and Paratha',
  'Biryani',
  'Special Items',
];

export const DEFAULT_BUSINESS_SETTINGS = {
  id: 1,
  business_name: "Pappu's Fast Food",
  tagline: "From a Humble Food Cart to Bihar Sharif's Trusted Fast-Food Kitchen",
  years_active: 'Approx. 16 Years',
  address: 'Kalyanpur, Station Road, Bihar Sharif, Nalanda, Bihar, India',
  landmark: 'Kalyanpur, Station Road, Bihar Sharif',
  phone: 'Call number to be confirmed (WhatsApp: +91 73525 52000)',
  whatsapp_number: '917352552000',
  opening_hours: '11:00 AM – 9:00 PM',
  maps_url: 'https://maps.app.goo.gl/cxUYra41TmqbLCP49',
  maps_embed_url:
    'https://www.google.com/maps?q=25.2062507,85.5338655&z=17&output=embed',
  hero_headline: 'Wok-Fired Flavours & Street Rolls, Trusted for ~16 Years',
  hero_subtext:
    'Born as a street food cart in Kalyanpur and grown into a welcoming neighbourhood restaurant on Station Road, serving fresh Indo-Chinese, rolls, parathas, manchurian, and biryani.',
};

export const HERO_SPREAD_IMAGE = './images/veg-chowmein.jpg';

export const STORY_KITCHEN_IMAGE = './images/kathi-rolls.jpg';

export const DEFAULT_MENU_ITEMS = [
  // --- VEG SEGMENT ---
  {
    id: 'seed-veg-chowmein',
    name: 'Veg Chowmein',
    category: 'Chowmein',
    diet_type: 'veg',
    description:
      'High-flame street-style noodles tossed with shredded cabbage, carrots, capsicum, and savoury soy-chilli seasoning.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Half / Full options — price to be updated in Admin',
    price_to_be_verified: true,
    is_popular: false,
    is_available: true,
    image_url: './images/veg-chowmein.jpg',
    sort_order: 1,
  },
  {
    id: 'seed-veg-biryani',
    name: 'Veg Biryani',
    category: 'Biryani',
    diet_type: 'veg',
    description:
      'Fragrant spiced basmati rice layered with seasonal vegetables and herbs. Exact price and plate size to be confirmed.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Price & serving details to be verified',
    price_to_be_verified: true,
    is_popular: false,
    is_available: true,
    image_url: './images/veg-biryani.jpg',
    sort_order: 2,
  },
  {
    id: 'seed-veg-roll',
    name: 'Veg Roll',
    category: 'Rolls',
    diet_type: 'veg',
    description:
      'Crisp layered paratha rolled with spiced mixed vegetables, sliced onions, and tangy chutney.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Price to be updated in Admin',
    price_to_be_verified: true,
    is_popular: false,
    is_available: true,
    image_url: './images/kathi-rolls.jpg',
    sort_order: 3,
  },
  {
    id: 'seed-veg-manchurian',
    name: 'Veg Manchurian',
    category: 'Special Items',
    diet_type: 'veg',
    description:
      'Crispy vegetable dumplings tossed in aromatic ginger-garlic, spring onions, and dark soy Manchurian sauce.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Half / Full options — price to be updated in Admin',
    price_to_be_verified: true,
    is_popular: false,
    is_available: true,
    image_url: './images/veg-manchurian.jpg',
    sort_order: 4,
  },

  // --- NON-VEG SEGMENT ---
  {
    id: 'seed-2-chilli-2-paratha',
    name: '2 Chilli 2 Paratha',
    category: 'Chilli and Paratha',
    diet_type: 'non-veg',
    description:
      'A popular student-friendly combo pairing spicy wok-tossed chilli preparation with two warm, flaky parathas.',
    price_standard: 60,
    price_half: null,
    price_full: null,
    serving_note: '2 Chilli + 2 Parathas',
    price_to_be_verified: false,
    is_popular: true,
    is_available: true,
    image_url: './images/paratha.jpg',
    sort_order: 5,
  },
  {
    id: 'seed-half-dry-chilli-2-paratha',
    name: 'Half Plate Dry Chilli + 2 Paratha',
    category: 'Chilli and Paratha',
    diet_type: 'non-veg',
    description:
      'Half plate crispy dry chilli tossed with capsicum, green chillies, and garlic soy glaze alongside two golden parathas.',
    price_standard: 105,
    price_half: null,
    price_full: null,
    serving_note: 'Half plate Dry Chilli + 2 Parathas',
    price_to_be_verified: false,
    is_popular: true,
    is_available: true,
    image_url: './images/chilli-paneer.jpg',
    sort_order: 6,
  },
  {
    id: 'seed-chicken-biryani',
    name: 'Chicken Biryani',
    category: 'Biryani',
    diet_type: 'non-veg',
    description:
      'Aromatic long-grain biryani cooked with warm whole spices and tender chicken pieces. Exact price and plate size to be confirmed.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Price & serving details to be verified',
    price_to_be_verified: true,
    is_popular: true,
    is_available: true,
    image_url: './images/chicken-biryani.jpg',
    sort_order: 7,
  },
  {
    id: 'seed-chicken-chowmein',
    name: 'Chicken Chowmein',
    category: 'Chowmein',
    diet_type: 'non-veg',
    description:
      'Smoky wok-tossed noodles loaded with tender chicken strips, crisp veggies, black pepper, and Desi-Chinese sauces.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Half / Full options — price to be updated in Admin',
    price_to_be_verified: true,
    is_popular: false,
    is_available: true,
    image_url: './images/chicken-chowmein.jpg',
    sort_order: 8,
  },
  {
    id: 'seed-chicken-manchurian',
    name: 'Chicken Manchurian',
    category: 'Special Items',
    diet_type: 'non-veg',
    description:
      'Juicy chicken bites simmered in rich Indo-Chinese garlic-soy Manchurian glaze with fresh coriander and spring onions.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Half / Full options — price to be updated in Admin',
    price_to_be_verified: true,
    is_popular: false,
    is_available: true,
    image_url: './images/chicken-manchurian.avif',
    sort_order: 9,
  },
  {
    id: 'seed-chilli-chicken',
    name: 'Dry and Gravy Chilli',
    category: 'Chilli and Paratha',
    diet_type: 'non-veg',
    description:
      'Crispy tossed chicken with capsicum, onions, green chillies, and garlic-soy sauce — available dry or with gravy.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Half / Full options — price to be updated in Admin',
    price_to_be_verified: true,
    is_popular: false,
    is_available: true,
    image_url: './images/chilli-chicken.jpg',
    sort_order: 10,
  },

  // --- EGG SEGMENT ---
  {
    id: 'seed-2-egg-roll',
    name: '2 Egg Roll',
    category: 'Rolls',
    diet_type: 'egg',
    description:
      'Two freshly cooked flaky tawa parathas layered with spiced beaten egg, crunchy onions, and house sauces.',
    price_standard: 50,
    price_half: null,
    price_full: null,
    serving_note: '2 Egg Rolls per order',
    price_to_be_verified: false,
    is_popular: true,
    is_available: true,
    image_url: './images/egg-roll.jpg',
    sort_order: 11,
  },
  {
    id: 'seed-egg-chowmein',
    name: 'Egg Chowmein',
    category: 'Chowmein',
    diet_type: 'egg',
    description:
      'Wok-tossed street-style noodles stir-fried with scrambled egg, crisp cabbage, carrots, capsicum, and house sauces.',
    price_standard: null,
    price_half: null,
    price_full: null,
    serving_note: 'Half / Full options — price to be updated in Admin',
    price_to_be_verified: true,
    is_popular: false,
    is_available: true,
    image_url: './images/veg-chowmein.jpg',
    sort_order: 12,
  },
];
