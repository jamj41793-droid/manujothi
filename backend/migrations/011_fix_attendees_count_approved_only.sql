-- Migration: Fix total_attendees to only count approved RSVPs
-- This ensures that only members from approved RSVPs are counted as attendees
-- Withdrawn, rejected, pending, and info_requested RSVPs should not be counted

DROP VIEW IF EXISTS admin_rsvp_summary;

CREATE OR REPLACE VIEW admin_rsvp_summary AS
SELECT
  e.id as event_id,
  e.event_name,
  e.event_date,
  e.event_location,
  COUNT(DISTINCT r.id) as total_rsvps,
  -- Only count members from approved RSVPs as attendees
  COALESCE(SUM(CASE WHEN r.status = 'approved' THEN r.number_of_members ELSE 0 END), 0) as total_attendees,
  COUNT(DISTINCT CASE WHEN r.status = 'pending' THEN r.id END) as pending_count,
  COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) as approved_count,
  COUNT(DISTINCT CASE WHEN r.status = 'rejected' THEN r.id END) as rejected_count,
  COUNT(DISTINCT CASE WHEN r.status = 'info_requested' THEN r.id END) as info_requested_count,
  COUNT(DISTINCT CASE WHEN r.status = 'withdrawn' THEN r.id END) as withdrawn_count
FROM events e
LEFT JOIN event_rsvps r ON e.id = r.event_id
GROUP BY e.id, e.event_name, e.event_date, e.event_location
ORDER BY e.event_date;

COMMENT ON VIEW admin_rsvp_summary IS 'Admin dashboard statistics with total_attendees counting only approved RSVPs';
