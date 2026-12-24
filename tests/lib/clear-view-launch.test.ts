import { describe, expect, it } from 'vitest';
import { DEFAULT_WINDOW_PRICES, windowQuoteTotal } from '@/lib/pricing/window-price-book';
import { CLEAR_VIEW_LAUNCH, CLEAR_VIEW_ROWS, clearViewQuoteTotal } from '@/lib/offers/clear-view-launch';

const packageRows = CLEAR_VIEW_ROWS.map((row) => ({ ...row }));

describe('Clear View Launch Package', () => {
  it('prices the package at $180 only when it is explicitly selected', () => {
    expect(clearViewQuoteTotal({
      offerId: CLEAR_VIEW_LAUNCH.id,
      context: 'home',
      service: 'windows',
      winRows: packageRows,
    })).toBe(180);
  });

  it('leaves the same window counts on the price list when the package is not selected', () => {
    expect(clearViewQuoteTotal({
      offerId: null,
      context: 'home',
      service: 'windows',
      winRows: packageRows,
    })).toBeNull();
  });

  it('drops the package price if the scope, service, or context changes', () => {
    const selected = {
      offerId: CLEAR_VIEW_LAUNCH.id,
      context: 'home' as const,
      service: 'windows' as const,
      winRows: packageRows,
    };
    expect(clearViewQuoteTotal({ ...selected, context: 'commercial' })).toBeNull();
    expect(clearViewQuoteTotal({ ...selected, context: 'ndis' })).toBeNull();
    expect(clearViewQuoteTotal({ ...selected, service: 'cleaning' })).toBeNull();
    expect(clearViewQuoteTotal({
      ...selected,
      winRows: [{ int: 11, ext: 12, tracks: 12, screens: 12 }],
    })).toBeNull();
  });

  it('does not change the per-pane window price list', () => {
    const list = windowQuoteTotal(
      { interior: 12, exterior: 12, tracks: 12, screens: 12 },
      DEFAULT_WINDOW_PRICES,
    );
    expect(list.total).toBe(252);
    expect(list.total).not.toBe(CLEAR_VIEW_LAUNCH.price);
  });
});
