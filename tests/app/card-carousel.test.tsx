/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render } from '@testing-library/react';
import { CardCarousel, CarouselTapTarget } from '@/app/(public)/services/components/shared/CardCarousel';
import { endSnapPad, isVerticalWheel, readSnapPad, shouldAlignTrack, snapScrollLeft } from '@/app/(public)/services/components/shared/carousel-scroll';

function slides() {
  return [
    { key: 'a', label: 'Windows', node: <div>Windows</div> },
    { key: 'b', label: 'Cleaning', node: <div>Cleaning</div> },
    { key: 'c', label: 'Yard', node: <div>Yard</div> },
  ];
}

function layoutTrack(track: HTMLElement) {
  [...track.children].forEach((el, i) => {
    Object.defineProperty(el, 'offsetLeft', { configurable: true, value: 16 + i * 320 });
  });
}

describe('shouldAlignTrack', () => {
  it('does not scroll a slide the user just snapped to, or while a finger is down', () => {
    expect(shouldAlignTrack({ targetKey: 'b', userSettledKey: 'b', pointerDown: false, distancePx: 40 })).toBe(false);
    expect(shouldAlignTrack({ targetKey: 'b', userSettledKey: null, pointerDown: true, distancePx: 40 })).toBe(false);
    expect(shouldAlignTrack({ targetKey: 'b', userSettledKey: null, pointerDown: false, distancePx: 1 })).toBe(false);
  });

  it('scrolls when a tap or dot asks for a different slide', () => {
    expect(shouldAlignTrack({ targetKey: 'c', userSettledKey: 'b', pointerDown: false, distancePx: 300 })).toBe(true);
    expect(shouldAlignTrack({ targetKey: 'c', userSettledKey: null, pointerDown: false, distancePx: 300 })).toBe(true);
  });
});

describe('snapScrollLeft', () => {
  it('lines the slide up with scroll-padding, matching snap-start', () => {
    const track = document.createElement('div');
    track.style.scrollPaddingInline = '16px';
    const slide = document.createElement('div');
    Object.defineProperty(slide, 'offsetLeft', { value: 336 });
    document.body.appendChild(track);
    expect(readSnapPad(track)).toBe(16);
    expect(snapScrollLeft(track, slide)).toBe(320);
    track.remove();
  });

  it('clamps to the track max scroll so a last card cannot overshoot', () => {
    const track = document.createElement('div');
    track.style.scrollPaddingInline = '16px';
    Object.defineProperty(track, 'scrollWidth', { configurable: true, value: 1500 });
    Object.defineProperty(track, 'clientWidth', { configurable: true, value: 1088 });
    const slide = document.createElement('div');
    Object.defineProperty(slide, 'offsetLeft', { value: 1929 });
    document.body.appendChild(track);
    expect(snapScrollLeft(track, slide)).toBe(412);
    track.remove();
  });
});

describe('endSnapPad', () => {
  it('leaves enough trailing space for the last slide to snap-start', () => {
    const track = document.createElement('div');
    track.style.scrollPaddingInline = '16px';
    Object.defineProperty(track, 'clientWidth', { configurable: true, value: 1088 });
    const slide = document.createElement('div');
    Object.defineProperty(slide, 'offsetWidth', { configurable: true, value: 631 });
    document.body.appendChild(track);
    expect(endSnapPad(track, slide)).toBe(441);
    track.remove();
  });
});

describe('isVerticalWheel', () => {
  it('treats dominant vertical deltas as page scroll', () => {
    expect(isVerticalWheel(0, 120)).toBe(true);
    expect(isVerticalWheel(4, 80)).toBe(true);
    expect(isVerticalWheel(180, 8)).toBe(false);
  });
});

describe('CardCarousel swipe', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not scrollTo when alignKey follows a swipe the browser already snapped', () => {
    vi.useFakeTimers();
    const scrollTo = vi.fn();
    Element.prototype.scrollTo = scrollTo as typeof Element.prototype.scrollTo;
    const onSettle = vi.fn();
    const { rerender } = render(
      <CardCarousel ariaLabel="Services" alignKey="a" onSettle={onSettle} slides={slides()} />,
    );
    const track = document.querySelector('[data-carousel-track]') as HTMLElement;
    layoutTrack(track);
    act(() => { vi.runAllTimers(); });
    scrollTo.mockClear();

    track.scrollLeft = 320;
    fireEvent.scroll(track);
    act(() => { vi.advanceTimersByTime(200); });
    expect(onSettle).toHaveBeenCalledWith('b', 1, 'swipe');

    rerender(<CardCarousel ariaLabel="Services" alignKey="b" onSettle={onSettle} slides={slides()} />);
    act(() => { vi.runAllTimers(); });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('scrolls when alignKey changes without a user snap', () => {
    vi.useFakeTimers();
    const scrollTo = vi.fn();
    Element.prototype.scrollTo = scrollTo as typeof Element.prototype.scrollTo;
    const { rerender } = render(
      <CardCarousel ariaLabel="Services" alignKey="a" slides={slides()} />,
    );
    const track = document.querySelector('[data-carousel-track]') as HTMLElement;
    layoutTrack(track);
    act(() => { vi.runAllTimers(); });
    scrollTo.mockClear();

    rerender(<CardCarousel ariaLabel="Services" alignKey="c" slides={slides()} />);
    act(() => { vi.runAllTimers(); });
    expect(scrollTo).toHaveBeenCalled();
    const arg = scrollTo.mock.calls.at(-1)?.[0] as ScrollToOptions;
    expect(arg.left).toBe(640);
  });

  it('re-aligns the same slide when a jump pill bumps alignNonce', () => {
    vi.useFakeTimers();
    const scrollTo = vi.fn();
    Element.prototype.scrollTo = scrollTo as typeof Element.prototype.scrollTo;
    const { rerender } = render(
      <CardCarousel ariaLabel="Services" alignKey="c" alignNonce={0} slides={slides()} />,
    );
    const track = document.querySelector('[data-carousel-track]') as HTMLElement;
    layoutTrack(track);
    act(() => { vi.runAllTimers(); });
    track.scrollLeft = 900;
    fireEvent.scroll(track);
    act(() => { vi.advanceTimersByTime(200); });
    scrollTo.mockClear();

    rerender(<CardCarousel ariaLabel="Services" alignKey="c" alignNonce={1} slides={slides()} />);
    act(() => { vi.runAllTimers(); });
    expect(scrollTo).toHaveBeenCalled();
    const arg = scrollTo.mock.calls.at(-1)?.[0] as ScrollToOptions;
    expect(arg.left).toBe(640);
  });

  it('waits until the finger is up before settling a swipe', () => {
    vi.useFakeTimers();
    Element.prototype.scrollTo = vi.fn() as typeof Element.prototype.scrollTo;
    const onSettle = vi.fn();
    render(<CardCarousel ariaLabel="Services" alignKey="a" onSettle={onSettle} slides={slides()} />);
    const track = document.querySelector('[data-carousel-track]') as HTMLElement;
    layoutTrack(track);
    act(() => { vi.runAllTimers(); });

    fireEvent.pointerDown(track, { pointerId: 1, clientX: 40, clientY: 20 });
    track.scrollLeft = 320;
    fireEvent.scroll(track);
    act(() => { vi.advanceTimersByTime(200); });
    expect(onSettle).not.toHaveBeenCalled();

    fireEvent.pointerUp(window, { pointerId: 1, clientX: 10, clientY: 20 });
    act(() => { vi.advanceTimersByTime(200); });
    expect(onSettle).toHaveBeenCalledWith('b', 1, 'swipe');
  });
});

describe('CarouselTapTarget', () => {
  it('selects a tap and ignores a swipe', () => {
    const onTap = vi.fn();
    const { getByText } = render(
      <CarouselTapTarget enabled onTap={onTap}>
        <span>Yard</span>
      </CarouselTapTarget>,
    );
    const el = getByText('Yard').parentElement as HTMLElement;
    fireEvent.pointerDown(el, { clientX: 10, clientY: 10 });
    fireEvent.pointerUp(el, { clientX: 80, clientY: 12 });
    expect(onTap).not.toHaveBeenCalled();
    fireEvent.pointerDown(el, { clientX: 10, clientY: 10 });
    fireEvent.pointerUp(el, { clientX: 14, clientY: 12 });
    expect(onTap).toHaveBeenCalledTimes(1);
  });
});
