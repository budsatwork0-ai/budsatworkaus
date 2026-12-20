-- Join quote_funnel_events (_baw_fsid) to analytics_sessions, and record
-- whether service_selected came from a tap or a carousel swipe settle.
-- Nullable additive columns only — existing inserts keep working.

alter table quote_funnel_events
  add column if not exists analytics_session_id text,
  add column if not exists trigger text;

create index if not exists quote_funnel_events_analytics_session_idx
  on quote_funnel_events (analytics_session_id);
