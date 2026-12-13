// Engagement (time on page + scroll depth) helpers for VisitorTracker.

export type EngagementClock = {
  /** ms timestamp the current page was entered. */
  enteredAt: number;
  /** whole seconds already credited to the session for this page. */
  reportedSeconds: number;
};

export type EngagementSnapshot = {
  /** whole seconds on the current page so far. */
  elapsedSeconds: number;
  /** seconds not yet credited to the session total (never negative). */
  deltaSeconds: number;
};

export const MAX_PAGE_SECONDS = 3600;

/**
 * Work out elapsed time and the not-yet-reported delta, and mark the delta
 * as reported. Repeated calls (pagehide + visibilitychange + heartbeat) never
 * double-count time on the session.
 */
export function takeEngagementSnapshot(clock: EngagementClock, now: number): EngagementSnapshot {
  const elapsedSeconds = Math.min(
    MAX_PAGE_SECONDS,
    Math.max(0, Math.floor((now - clock.enteredAt) / 1000)),
  );
  const deltaSeconds = Math.max(0, elapsedSeconds - clock.reportedSeconds);
  clock.reportedSeconds = Math.max(clock.reportedSeconds, elapsedSeconds);
  return { elapsedSeconds, deltaSeconds };
}

export function clampScrollDepth(depth: number): number {
  if (!Number.isFinite(depth)) return 0;
  return Math.min(100, Math.max(0, Math.round(depth)));
}

export type EngagementPayloadInput = {
  sessionId: string;
  page: string;
  pageTitle: string;
  eventType: 'engagement' | 'heartbeat';
  snapshot: EngagementSnapshot;
  scrollDepth: number;
};

export function buildEngagementPayload(input: EngagementPayloadInput): Record<string, unknown> {
  return {
    session_id: input.sessionId,
    page: input.page,
    page_title: input.pageTitle,
    event_type: input.eventType,
    time_on_page: input.snapshot.elapsedSeconds,
    scroll_depth: clampScrollDepth(input.scrollDepth),
    session_seconds_delta: input.snapshot.deltaSeconds,
    // Sub-2s visits are kept (not dropped) and labelled so reports can split them out.
    short_visit: input.snapshot.elapsedSeconds < 2,
  };
}

/**
 * Send JSON that survives page unload. Uses sendBeacon with an
 * application/json Blob, falling back to fetch keepalive.
 */
export function sendJsonBeacon(url: string, payload: Record<string, unknown>): void {
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const queued = navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
      if (queued) return;
    }
  } catch {
    // fall through to fetch
  }
  try {
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Tracking must never affect the user flow.
  }
}
