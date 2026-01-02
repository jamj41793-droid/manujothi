-- =====================================================
-- Event Arrival & RSVP System - Database Schema
-- =====================================================

-- 1. Events Table (3 annual functions)
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_name VARCHAR(255) NOT NULL,
  event_code VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'ANNUAL_2025_JAN'
  event_date DATE NOT NULL,
  event_location VARCHAR(500),
  description TEXT,
  registration_start_date TIMESTAMP WITH TIME ZONE,
  registration_end_date TIMESTAMP WITH TIME ZONE,
  max_attendees INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_active ON events(is_active);
CREATE INDEX idx_events_date ON events(event_date);

-- 2. RSVP Submissions Table
CREATE TABLE IF NOT EXISTS event_rsvps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference_number VARCHAR(20) UNIQUE NOT NULL, -- e.g., 'RSVP-2025-0001'

  -- User Information
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  contact_number VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,

  -- Event Details
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  number_of_members INTEGER NOT NULL CHECK (number_of_members > 0),

  -- Travel Details
  arrival_date DATE NOT NULL,
  arrival_time TIME NOT NULL,
  departure_date DATE NOT NULL,
  notes TEXT,

  -- Document Uploads
  travel_proof_urls TEXT[], -- Array of file URLs
  travel_proof_filenames TEXT[], -- Original filenames

  -- Status Management
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'withdrawn', 'info_requested')),

  -- Admin Response
  admin_note TEXT,
  admin_id UUID REFERENCES users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,

  -- Timestamps
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

  -- Constraints
  CONSTRAINT check_dates CHECK (departure_date >= arrival_date)
);

-- Indexes for performance
CREATE INDEX idx_rsvp_user_id ON event_rsvps(user_id);
CREATE INDEX idx_rsvp_event_id ON event_rsvps(event_id);
CREATE INDEX idx_rsvp_status ON event_rsvps(status);
CREATE INDEX idx_rsvp_reference ON event_rsvps(reference_number);
CREATE INDEX idx_rsvp_submitted_at ON event_rsvps(submitted_at DESC);
CREATE INDEX idx_rsvp_email ON event_rsvps(email);
CREATE INDEX idx_rsvp_contact ON event_rsvps(contact_number);

-- 3. RSVP Audit Log (Track all status changes)
CREATE TABLE IF NOT EXISTS event_rsvp_audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rsvp_id UUID REFERENCES event_rsvps(id) ON DELETE CASCADE,

  -- Action Details
  action VARCHAR(50) NOT NULL, -- 'submitted', 'approved', 'rejected', 'withdrawn', 'info_requested', 'edited'
  old_status VARCHAR(20),
  new_status VARCHAR(20),

  -- Actor Information
  performed_by UUID REFERENCES users(id),
  performed_by_name VARCHAR(255),
  performed_by_role VARCHAR(50),

  -- Additional Details
  comment TEXT,
  metadata JSONB, -- Store additional context (IP, user agent, etc.)

  -- Timestamp
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_rsvp_id ON event_rsvp_audit_log(rsvp_id);
CREATE INDEX idx_audit_created_at ON event_rsvp_audit_log(created_at DESC);

-- 4. RSVP Notifications Table
CREATE TABLE IF NOT EXISTS event_rsvp_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rsvp_id UUID REFERENCES event_rsvps(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,

  -- Notification Details
  notification_type VARCHAR(50) NOT NULL, -- 'submission_confirmation', 'approved', 'rejected', 'info_requested'
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,

  -- Status
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,

  -- Email Status
  email_sent BOOLEAN DEFAULT false,
  email_sent_at TIMESTAMP WITH TIME ZONE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notification_user_id ON event_rsvp_notifications(user_id);
CREATE INDEX idx_notification_rsvp_id ON event_rsvp_notifications(rsvp_id);
CREATE INDEX idx_notification_read ON event_rsvp_notifications(is_read);

-- 5. Function to generate unique reference number
CREATE OR REPLACE FUNCTION generate_rsvp_reference()
RETURNS VARCHAR(20) AS $$
DECLARE
  new_reference VARCHAR(20);
  counter INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO counter FROM event_rsvps
  WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_TIMESTAMP);

  new_reference := 'RSVP-' || EXTRACT(YEAR FROM CURRENT_TIMESTAMP) || '-' || LPAD(counter::TEXT, 4, '0');

  RETURN new_reference;
END;
$$ LANGUAGE plpgsql;

-- 6. Trigger to auto-generate reference number
CREATE OR REPLACE FUNCTION set_rsvp_reference()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.reference_number IS NULL OR NEW.reference_number = '' THEN
    NEW.reference_number := generate_rsvp_reference();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_rsvp_reference
BEFORE INSERT ON event_rsvps
FOR EACH ROW
EXECUTE FUNCTION set_rsvp_reference();

-- 7. Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_event_rsvps_updated_at
BEFORE UPDATE ON event_rsvps
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at
BEFORE UPDATE ON events
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 8. Insert default events (3 annual functions)
INSERT INTO events (event_name, event_code, event_date, event_location, description, registration_start_date, registration_end_date, max_attendees, is_active)
VALUES
  ('Annual Function - January 2025', 'ANNUAL_2025_JAN', '2025-01-15', 'Chennai, Tamil Nadu', 'Annual gathering and celebration', '2024-12-01 00:00:00+00', '2025-01-10 23:59:59+00', 1000, true),
  ('Annual Function - June 2025', 'ANNUAL_2025_JUN', '2025-06-20', 'Chennai, Tamil Nadu', 'Mid-year spiritual gathering', '2025-05-01 00:00:00+00', '2025-06-15 23:59:59+00', 1000, true),
  ('Annual Function - December 2025', 'ANNUAL_2025_DEC', '2025-12-25', 'Chennai, Tamil Nadu', 'Year-end celebration and thanksgiving', '2025-11-01 00:00:00+00', '2025-12-20 23:59:59+00', 1000, true)
ON CONFLICT (event_code) DO NOTHING;

-- 9. Grant permissions
GRANT SELECT, INSERT, UPDATE ON events TO PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON event_rsvps TO PUBLIC;
GRANT SELECT, INSERT ON event_rsvp_audit_log TO PUBLIC;
GRANT SELECT, INSERT, UPDATE ON event_rsvp_notifications TO PUBLIC;

-- 10. Create views for admin dashboard
CREATE OR REPLACE VIEW admin_rsvp_summary AS
SELECT
  e.event_name,
  e.event_date,
  COUNT(DISTINCT r.id) as total_rsvps,
  SUM(r.number_of_members) as total_attendees,
  COUNT(DISTINCT CASE WHEN r.status = 'pending' THEN r.id END) as pending_count,
  COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) as approved_count,
  COUNT(DISTINCT CASE WHEN r.status = 'rejected' THEN r.id END) as rejected_count
FROM events e
LEFT JOIN event_rsvps r ON e.id = r.event_id
GROUP BY e.id, e.event_name, e.event_date
ORDER BY e.event_date;

COMMENT ON TABLE events IS 'Stores annual function/event details';
COMMENT ON TABLE event_rsvps IS 'User RSVP submissions with travel details and documents';
COMMENT ON TABLE event_rsvp_audit_log IS 'Complete audit trail of all RSVP actions';
COMMENT ON TABLE event_rsvp_notifications IS 'In-app and email notifications for RSVP status changes';
