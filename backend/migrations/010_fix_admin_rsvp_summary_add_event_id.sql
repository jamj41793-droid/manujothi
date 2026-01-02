-- Migration: Add event_id to admin_rsvp_summary view
-- This makes the admin panel completely dynamic by providing event IDs for filtering

DROP VIEW IF EXISTS admin_rsvp_summary;

CREATE OR REPLACE VIEW admin_rsvp_summary AS
SELECT
  e.id as event_id,
  e.event_name,
  e.event_date,
  e.event_location,
  COUNT(DISTINCT r.id) as total_rsvps,
  SUM(r.number_of_members) as total_attendees,
  COUNT(DISTINCT CASE WHEN r.status = 'pending' THEN r.id END) as pending_count,
  COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) as approved_count,
  COUNT(DISTINCT CASE WHEN r.status = 'rejected' THEN r.id END) as rejected_count,
  COUNT(DISTINCT CASE WHEN r.status = 'info_requested' THEN r.id END) as info_requested_count,
  COUNT(DISTINCT CASE WHEN r.status = 'withdrawn' THEN r.id END) as withdrawn_count
FROM events e
LEFT JOIN event_rsvps r ON e.id = r.event_id
GROUP BY e.id, e.event_name, e.event_date, e.event_location
ORDER BY e.event_date;

COMMENT ON VIEW admin_rsvp_summary IS 'Admin dashboard statistics with event_id for dynamic filtering';
