/**
 * Builds a clean, pre-filled WhatsApp enquiry/order-request URL.
 * Note: Opening WhatsApp initiates a pickup enquiry only — never claims confirmation.
 */
export function sanitizeWhatsAppNumber(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return '';
  // If 10-digit Indian mobile number provided without country code, prepend 91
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
