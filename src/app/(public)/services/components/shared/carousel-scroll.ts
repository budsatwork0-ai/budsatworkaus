/**
 * Shared scroll-snap math for the services carousels.
 *
 * Programmatic scrollLeft must land on the same point CSS scroll-snap uses
 * (the slide's offsetLeft minus scroll-padding). A mismatch makes the browser
 * snap back after scrollTo, which is the iOS Safari swipe jump.
 */

export function readSnapPad(track: HTMLElement): number {
  const style = getComputedStyle(track);
  const fromScroll = parseFloat(style.scrollPaddingLeft);
  if (Number.isFinite(fromScroll)) return fromScroll;
  const inline = parseFloat(track.style.scrollPaddingLeft || track.style.scrollPaddingInline || '');
  if (Number.isFinite(inline)) return inline;
  const fromPad = parseFloat(style.paddingLeft);
  return Number.isFinite(fromPad) ? fromPad : 0;
}

export function maxScrollLeft(track: HTMLElement): number {
  return Math.max(0, track.scrollWidth - track.clientWidth);
}

/** scrollLeft that lines a snap-start slide up with the track's scroll-padding. */
export function snapScrollLeft(track: HTMLElement, slide: HTMLElement, pad = readSnapPad(track)): number {
  const raw = Math.max(0, slide.offsetLeft - pad);
  const max = maxScrollLeft(track);
  // jsdom often reports 0×0; only clamp when the track can actually scroll.
  return max > 0 ? Math.min(raw, max) : raw;
}

/**
 * Extra trailing space so the last snap-start slide can sit on the same
 * left inset as the others. Without it the track hits max scroll early and
 * the previous card is left clipped (Yard Care after scrolling toward Car Detailing).
 */
export function endSnapPad(track: HTMLElement, lastSlide: HTMLElement, pad = readSnapPad(track)): number {
  return Math.max(0, track.clientWidth - lastSlide.offsetWidth - pad);
}

/** Vertical wheel / trackpad motion should scroll the page, not the card row. */
export function isVerticalWheel(deltaX: number, deltaY: number): boolean {
  return Math.abs(deltaY) > Math.abs(deltaX);
}

export function wheelDeltaPixels(delta: number, deltaMode: number, pageSize: number): number {
  if (deltaMode === 1) return delta * 16;
  if (deltaMode === 2) return delta * pageSize;
  return delta;
}

/** Keep vertical wheel from being remapped onto a horizontal card row. */
export function attachVerticalWheelPassthrough(track: HTMLElement): () => void {
  const onWheel = (e: WheelEvent) => {
    if (!isVerticalWheel(e.deltaX, e.deltaY)) return;
    e.preventDefault();
    const top = wheelDeltaPixels(e.deltaY, e.deltaMode, window.innerHeight);
    window.scrollBy({ top, left: 0, behavior: 'auto' });
  };
  track.addEventListener('wheel', onWheel, { passive: false });
  return () => track.removeEventListener('wheel', onWheel);
}

/**
 * Whether a controlled index change should call scrollTo.
 * User swipes already land on a snap point — scrolling again (even to the
 * same place) makes iOS Safari cancel the snap and jump. Skip while a finger
 * is down, when this slide is the one the user just snapped to, and when the
 * track is already there.
 */
export function shouldAlignTrack(input: {
  targetKey: string | null;
  userSettledKey: string | null;
  pointerDown: boolean;
  distancePx: number;
}): boolean {
  if (input.pointerDown) return false;
  if (input.userSettledKey && input.targetKey && input.userSettledKey === input.targetKey) return false;
  return input.distancePx > 2;
}
