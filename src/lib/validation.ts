// Phone numbers, for the admin's WhatsApp links.

// Normalizes common Nigerian number formats to E.164 (+234...).
//  08012345678       -> +2348012345678
//  8012345678        -> +2348012345678
//  2348012345678     -> +2348012345678
//  +2348012345678    -> +2348012345678
// Non-Nigerian / already-plus numbers are kept if they look like phone numbers.
export function normalizeWhatsapp(raw: string): string | null {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d+]/g, "");

  if (/^\+\d{10,15}$/.test(digits)) return digits; // already E.164-ish

  const bare = digits.replace(/\D/g, "");
  if (/^0\d{10}$/.test(bare)) return "+234" + bare.slice(1); // 0801...
  if (/^234\d{10}$/.test(bare)) return "+" + bare; // 234801...
  if (/^\d{10}$/.test(bare)) return "+234" + bare; // 801...

  // Fallback: accept any 10-15 digit international number.
  if (/^\d{10,15}$/.test(bare)) return "+" + bare;

  return null;
}
