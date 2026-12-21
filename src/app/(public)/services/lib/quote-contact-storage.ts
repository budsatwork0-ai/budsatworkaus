/** Returning-visitor contact prefill for the quote form. Stores only contact fields. */

export const QUOTE_CONTACT_STORAGE_KEY = 'baw_quote_contact_v1';

export type QuoteContact = {
  name: string;
  phone: string;
  email: string;
  address: string;
};

export type QuoteContactFields = {
  fullName: string;
  phone: string;
  email: string;
  address: string;
};

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

export function readQuoteContact(): QuoteContact | null {
  try {
    const raw = localStorage.getItem(QUOTE_CONTACT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuoteContact>;
    const contact = {
      name: asString(parsed.name).trim(),
      phone: asString(parsed.phone).trim(),
      email: asString(parsed.email).trim(),
      address: asString(parsed.address).trim(),
    };
    if (!contact.name && !contact.phone && !contact.email && !contact.address) return null;
    return contact;
  } catch {
    return null;
  }
}

export function writeQuoteContact(contact: QuoteContact): void {
  try {
    localStorage.setItem(
      QUOTE_CONTACT_STORAGE_KEY,
      JSON.stringify({
        name: contact.name.trim(),
        phone: contact.phone.trim(),
        email: contact.email.trim(),
        address: contact.address.trim(),
      }),
    );
  } catch {
    // Private browsing and blocked storage should never interrupt quoting.
  }
}

/** Fill only empty fields so typed or account-prefilled values stay intact. */
export function prefillEmptyContactFields(
  current: QuoteContactFields,
  saved: QuoteContact | null,
): Partial<QuoteContactFields> {
  if (!saved) return {};
  const next: Partial<QuoteContactFields> = {};
  if (!current.fullName.trim() && saved.name) next.fullName = saved.name;
  if (!current.phone.trim() && saved.phone) next.phone = saved.phone;
  if (!current.email.trim() && saved.email) next.email = saved.email;
  if (!current.address.trim() && saved.address) next.address = saved.address;
  return next;
}
