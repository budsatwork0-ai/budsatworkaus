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

/** scrollLeft that lines a snap-start slide up with the track's scroll-padding. */
export function snapScrollLeft(track: HTMLElement, slide: HTMLElement, pad = readSnapPad(track)): number {
  return Math.max(0, slide.offsetLeft - pad);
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
