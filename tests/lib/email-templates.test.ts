import { describe, expect, it } from 'vitest';
import { adminNewQuoteEmail, formatEmailName, quoteFinalizedEmail } from '@/lib/email/templates';

describe('email templates', () => {
  it('capitalizes first and last names for email greetings', () => {
    expect(formatEmailName('jackson taylor')).toBe('Jackson Taylor');
    expect(formatEmailName('  MARY-jane   oCONNOR  ')).toBe('Mary-Jane Oconnor');
    expect(formatEmailName('there')).toBe('there');
  });

  it('uses formatted customer names in quote finalized emails', () => {
    const email = quoteFinalizedEmail({
      customerName: 'jackson taylor',
      serviceLabel: 'Window Cleaning',
      total: 288,
      quoteId: '80a3f7a6-e27f-4ced-8f7e-0e7615729387',
      paymentUrl: 'https://checkout.stripe.test/cs_test_123',
    });

    expect(email.html).toContain('Your quote is ready, Jackson Taylor!');
    expect(email.html).not.toContain('jackson taylor');
  });

  it('omits blank email and address from the admin new-quote email', () => {
    const email = adminNewQuoteEmail({
      customerName: 'Sarah Thompson',
      customerEmail: null,
      customerPhone: '0412 345 678',
      serviceLabel: 'Home/Commercial Cleaning',
      total: 220,
      quoteId: '80a3f7a6-e27f-4ced-8f7e-0e7615729387',
      serviceAddress: null,
      dashboardUrl: 'https://budsatwork.com/dashboard/quotes',
    });

    expect(email.html).toContain('0412 345 678');
    expect(email.html).not.toContain('undefined');
    expect(email.html).not.toContain('null');
  });

  it('includes the drawn yard outline and satellite link on admin quote emails', () => {
    const email = adminNewQuoteEmail({
      customerName: 'Sarah Thompson',
      customerEmail: 'sarah@example.com',
      customerPhone: '0412 345 678',
      serviceLabel: 'Yard Care',
      total: 118,
      quoteId: '80a3f7a6-e27f-4ced-8f7e-0e7615729387',
      serviceAddress: '1 Example St, Logan',
      dashboardUrl: 'https://budsatwork.com/dashboard/quotes',
      yardOutline: {
        areaM2: 420,
        perimeterM: 86,
        mapsUrl: 'https://www.google.com/maps/@-27.64,153.1,20z/data=!3m1!1e3',
        zoneCount: 1,
      },
    });

    expect(email.html).toContain('420 m²');
    expect(email.html).toContain('Open satellite view');
    expect(email.html).toContain('https://www.google.com/maps/@-27.64,153.1,20z/data=!3m1!1e3');
  });
});
