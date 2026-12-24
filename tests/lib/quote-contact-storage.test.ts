import { afterEach, describe, expect, it } from 'vitest';
import {
  QUOTE_CONTACT_STORAGE_KEY,
  prefillEmptyContactFields,
  readQuoteContact,
  writeQuoteContact,
} from '@/app/(public)/services/lib/quote-contact-storage';

const store = new Map<string, string>();

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  },
});

afterEach(() => {
  store.clear();
});

describe('quote contact storage', () => {
  it('round-trips name, phone, email, and address', () => {
    writeQuoteContact({
      name: 'Jane Smith',
      phone: '0412 345 678',
      email: 'jane@example.com',
      address: '12 Example St, Logan',
    });
    expect(readQuoteContact()).toEqual({
      name: 'Jane Smith',
      phone: '0412 345 678',
      email: 'jane@example.com',
      address: '12 Example St, Logan',
    });
    expect(store.get(QUOTE_CONTACT_STORAGE_KEY)).toContain('Jane Smith');
  });

  it('returns null for missing or invalid storage without throwing', () => {
    expect(readQuoteContact()).toBeNull();
    store.set(QUOTE_CONTACT_STORAGE_KEY, '{not-json');
    expect(readQuoteContact()).toBeNull();
  });

  it('prefills only empty fields', () => {
    expect(
      prefillEmptyContactFields(
        { fullName: 'Typed Name', phone: '', email: 'kept@example.com', address: '' },
        {
          name: 'Saved Name',
          phone: '0400 000 000',
          email: 'saved@example.com',
          address: '1 Saved St',
        },
      ),
    ).toEqual({
      phone: '0400 000 000',
      address: '1 Saved St',
    });
  });
});
