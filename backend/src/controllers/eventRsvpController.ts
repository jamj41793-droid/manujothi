import { Request, Response } from 'express';
import pool from '../config/database';

/**
 * Event RSVP Controller
 * Handles RSVP submissions, approvals, and management
 */

// ===================================
// USER ENDPOINTS
// ===================================

/**
 * Get all active events
 * GET /api/events
 */
export const getActiveEvents = async (req: Request, res: Response) => {
  try {
    const query = `
      SELECT id, event_name, event_code, event_date, event_location, description,
             registration_start_date, registration_end_date, max_attendees
      FROM events
      WHERE is_active = true
        AND registration_start_date <= CURRENT_TIMESTAMP
        AND registration_end_date >= CURRENT_TIMESTAMP
      ORDER BY event_date ASC
    `;

    const result = await pool.query(query);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching active events:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch events' });
  }
};

/**
 * Submit RSVP
 * POST /api/rsvp
 */
export const submitRsvp = async (req: Request, res: Response) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userId = (req as any).user?.id;
    const {
      full_name,
      contact_number,
      email,
      event_id,
      number_of_members,
      arrival_date,
      arrival_time,
      departure_date,
      notes
    } = req.body;

    // Validation
    if (!full_name || !contact_number || !email || !event_id || !number_of_members || !arrival_date || !arrival_time || !departure_date) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Validate event exists and is active
    const eventCheck = await client.query(
      'SELECT id FROM events WHERE id = $1 AND is_active = true',
      [event_id]
    );

    if (eventCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Event not found or inactive' });
    }

    // Handle file uploads
    const files = (req as any).files as Express.Multer.File[];
    const travelProofUrls: string[] = [];
    const travelProofFilenames: string[] = [];

    if (files && files.length > 0) {
      for (const file of files) {
        const fileUrl = `/public/rsvp-documents/${file.filename}`;
        travelProofUrls.push(fileUrl);
        travelProofFilenames.push(file.originalname);
      }
    }

    // Insert RSVP
    const insertQuery = `
      INSERT INTO event_rsvps (
        user_id, full_name, contact_number, email, event_id,
        number_of_members, arrival_date, arrival_time, departure_date, notes,
        travel_proof_urls, travel_proof_filenames, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'pending')
      RETURNING *
    `;

    const result = await client.query(insertQuery, [
      userId,
      full_name,
      contact_number,
      email,
      event_id,
      number_of_members,
      arrival_date,
      arrival_time,
      departure_date,
      notes || null,
      travelProofUrls,
      travelProofFilenames
    ]);

    const rsvp = result.rows[0];

    // Create audit log entry
    await client.query(
      `INSERT INTO event_rsvp_audit_log (rsvp_id, action, new_status, performed_by, performed_by_name, performed_by_role, comment)
       VALUES ($1, 'submitted', 'pending', $2, $3, 'user', 'RSVP submitted by user')`,
      [rsvp.id, userId, full_name]
    );

    // Create notification
    await client.query(
      `INSERT INTO event_rsvp_notifications (rsvp_id, user_id, notification_type, title, message)
       VALUES ($1, $2, 'submission_confirmation', 'RSVP Submitted Successfully',
               'Your arrival request has been submitted and is awaiting admin approval. Reference: ' || $3)`,
      [rsvp.id, userId, rsvp.reference_number]
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'RSVP submitted successfully',
      data: {
        reference_number: rsvp.reference_number,
        status: rsvp.status,
        rsvp
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error submitting RSVP:', error);
    res.status(500).json({ success: false, message: 'Failed to submit RSVP' });
  } finally {
    client.release();
  }
};

/**
 * Get user's RSVPs
 * GET /api/rsvp/my-rsvps
 */
export const getMyRsvps = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    const query = `
      SELECT
        r.*,
        e.event_name,
        e.event_date,
        e.event_location,
        u.first_name || ' ' || u.last_name as admin_name
      FROM event_rsvps r
      JOIN events e ON r.event_id = e.id
      LEFT JOIN users u ON r.admin_id = u.id
      WHERE r.user_id = $1
      ORDER BY r.submitted_at DESC
    `;

    const result = await pool.query(query, [userId]);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching user RSVPs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch RSVPs' });
  }
};

/**
 * Get specific RSVP details
 * GET /api/rsvp/:id
 */
export const getRsvpById = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const userRole = (req as any).user?.role;
    const { id } = req.params;

    let query = `
      SELECT
        r.*,
        e.event_name,
        e.event_date,
        e.event_location,
        u.first_name || ' ' || u.last_name as admin_name
      FROM event_rsvps r
      JOIN events e ON r.event_id = e.id
      LEFT JOIN users u ON r.admin_id = u.id
      WHERE r.id = $1
    `;

    // Regular users can only see their own RSVPs
    if (userRole !== 'admin') {
      query += ' AND r.user_id = $2';
      const result = await pool.query(query, [id, userId]);

      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'RSVP not found' });
      }

      return res.json({ success: true, data: result.rows[0] });
    }

    // Admins can see all RSVPs
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'RSVP not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error fetching RSVP:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch RSVP' });
  }
};

/**
 * Edit RSVP (only if pending)
 * PUT /api/rsvp/:id
 */
export const editRsvp = async (req: Request, res: Response) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userId = (req as any).user?.id;
    const { id } = req.params;
    const {
      full_name,
      contact_number,
      email,
      number_of_members,
      arrival_date,
      arrival_time,
      departure_date,
      notes
    } = req.body;

    // Check if RSVP exists and belongs to user
    const checkQuery = await client.query(
      'SELECT * FROM event_rsvps WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (checkQuery.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'RSVP not found' });
    }

    const rsvp = checkQuery.rows[0];

    // Can only edit if status is pending
    if (rsvp.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Can only edit RSVP with pending status'
      });
    }

    // Update RSVP
    const updateQuery = `
      UPDATE event_rsvps
      SET full_name = $1, contact_number = $2, email = $3,
          number_of_members = $4, arrival_date = $5, arrival_time = $6,
          departure_date = $7, notes = $8, updated_at = CURRENT_TIMESTAMP
      WHERE id = $9
      RETURNING *
    `;

    const result = await client.query(updateQuery, [
      full_name || rsvp.full_name,
      contact_number || rsvp.contact_number,
      email || rsvp.email,
      number_of_members || rsvp.number_of_members,
      arrival_date || rsvp.arrival_date,
      arrival_time || rsvp.arrival_time,
      departure_date || rsvp.departure_date,
      notes !== undefined ? notes : rsvp.notes,
      id
    ]);

    // Audit log
    await client.query(
      `INSERT INTO event_rsvp_audit_log (rsvp_id, action, old_status, new_status, performed_by, performed_by_name, performed_by_role, comment)
       VALUES ($1, 'edited', 'pending', 'pending', $2, $3, 'user', 'RSVP edited by user')`,
      [id, userId, full_name]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'RSVP updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error editing RSVP:', error);
    res.status(500).json({ success: false, message: 'Failed to edit RSVP' });
  } finally {
    client.release();
  }
};

/**
 * Withdraw RSVP (only if pending)
 * DELETE /api/rsvp/:id/withdraw
 */
export const withdrawRsvp = async (req: Request, res: Response) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userId = (req as any).user?.id;
    const { id } = req.params;

    // Check if RSVP exists
    const checkQuery = await client.query(
      'SELECT * FROM event_rsvps WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (checkQuery.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'RSVP not found' });
    }

    const rsvp = checkQuery.rows[0];

    if (rsvp.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Can only withdraw RSVP with pending status'
      });
    }

    // Update status to withdrawn
    await client.query(
      `UPDATE event_rsvps SET status = 'withdrawn', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [id]
    );

    // Audit log
    await client.query(
      `INSERT INTO event_rsvp_audit_log (rsvp_id, action, old_status, new_status, performed_by, performed_by_role, comment)
       VALUES ($1, 'withdrawn', 'pending', 'withdrawn', $2, 'user', 'RSVP withdrawn by user')`,
      [id, userId]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'RSVP withdrawn successfully'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error withdrawing RSVP:', error);
    res.status(500).json({ success: false, message: 'Failed to withdraw RSVP' });
  } finally {
    client.release();
  }
};

// ===================================
// ADMIN ENDPOINTS
// ===================================

/**
 * Get all RSVPs with filters (Admin only)
 * GET /api/admin/rsvp
 */
export const getAllRsvps = async (req: Request, res: Response) => {
  try {
    const { event_id, status, search, page = 1, limit = 20 } = req.query;

    let query = `
      SELECT
        r.*,
        e.event_name,
        e.event_date,
        COUNT(*) OVER() as total_count
      FROM event_rsvps r
      JOIN events e ON r.event_id = e.id
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramIndex = 1;

    if (event_id) {
      params.push(event_id);
      query += ` AND r.event_id = $${paramIndex++}`;
    }

    if (status) {
      params.push(status);
      query += ` AND r.status = $${paramIndex++}`;
    }

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (r.full_name ILIKE $${paramIndex} OR r.reference_number ILIKE $${paramIndex} OR r.email ILIKE $${paramIndex})`;
      paramIndex++;
    }

    query += ` ORDER BY r.submitted_at DESC`;

    // Pagination
    const offset = (Number(page) - 1) * Number(limit);
    params.push(Number(limit), offset);
    query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex}`;

    const result = await pool.query(query, params);

    const totalCount = result.rows.length > 0 ? parseInt(result.rows[0].total_count) : 0;
    const totalPages = Math.ceil(totalCount / Number(limit));

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalCount,
        totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching all RSVPs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch RSVPs' });
  }
};

/**
 * Approve RSVP (Admin only)
 * POST /api/admin/rsvp/:id/approve
 */
export const approveRsvp = async (req: Request, res: Response) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const adminId = (req as any).user?.id;
    const adminName = (req as any).user?.first_name + ' ' + (req as any).user?.last_name;
    const { id } = req.params;
    const { admin_note } = req.body;

    // Get RSVP
    const rsvpQuery = await client.query('SELECT * FROM event_rsvps WHERE id = $1', [id]);

    if (rsvpQuery.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'RSVP not found' });
    }

    const rsvp = rsvpQuery.rows[0];
    const oldStatus = rsvp.status;

    // Update RSVP
    await client.query(
      `UPDATE event_rsvps
       SET status = 'approved', admin_id = $1, admin_note = $2, reviewed_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [adminId, admin_note || 'Approved', id]
    );

    // Audit log
    await client.query(
      `INSERT INTO event_rsvp_audit_log (rsvp_id, action, old_status, new_status, performed_by, performed_by_name, performed_by_role, comment)
       VALUES ($1, 'approved', $2, 'approved', $3, $4, 'admin', $5)`,
      [id, oldStatus, adminId, adminName, admin_note || 'RSVP approved']
    );

    // Create notification
    await client.query(
      `INSERT INTO event_rsvp_notifications (rsvp_id, user_id, notification_type, title, message)
       VALUES ($1, $2, 'approved', 'RSVP Approved',
               'Your arrival request (Ref: ' || $3 || ') has been approved. We look forward to seeing you!')`,
      [id, rsvp.user_id, rsvp.reference_number]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'RSVP approved successfully'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error approving RSVP:', error);
    res.status(500).json({ success: false, message: 'Failed to approve RSVP' });
  } finally {
    client.release();
  }
};

/**
 * Reject RSVP (Admin only)
 * POST /api/admin/rsvp/:id/reject
 */
export const rejectRsvp = async (req: Request, res: Response) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const adminId = (req as any).user?.id;
    const adminName = (req as any).user?.first_name + ' ' + (req as any).user?.last_name;
    const { id } = req.params;
    const { admin_note } = req.body;

    if (!admin_note) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Rejection reason is required' });
    }

    // Get RSVP
    const rsvpQuery = await client.query('SELECT * FROM event_rsvps WHERE id = $1', [id]);

    if (rsvpQuery.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'RSVP not found' });
    }

    const rsvp = rsvpQuery.rows[0];
    const oldStatus = rsvp.status;

    // Update RSVP
    await client.query(
      `UPDATE event_rsvps
       SET status = 'rejected', admin_id = $1, admin_note = $2, reviewed_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [adminId, admin_note, id]
    );

    // Audit log
    await client.query(
      `INSERT INTO event_rsvp_audit_log (rsvp_id, action, old_status, new_status, performed_by, performed_by_name, performed_by_role, comment)
       VALUES ($1, 'rejected', $2, 'rejected', $3, $4, 'admin', $5)`,
      [id, oldStatus, adminId, adminName, admin_note]
    );

    // Create notification
    await client.query(
      `INSERT INTO event_rsvp_notifications (rsvp_id, user_id, notification_type, title, message)
       VALUES ($1, $2, 'rejected', 'RSVP Rejected',
               'Your arrival request (Ref: ' || $3 || ') has been rejected. Reason: ' || $4)`,
      [id, rsvp.user_id, rsvp.reference_number, admin_note]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'RSVP rejected successfully'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error rejecting RSVP:', error);
    res.status(500).json({ success: false, message: 'Failed to reject RSVP' });
  } finally {
    client.release();
  }
};

/**
 * Request more info (Admin only)
 * POST /api/admin/rsvp/:id/request-info
 */
export const requestMoreInfo = async (req: Request, res: Response) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const adminId = (req as any).user?.id;
    const adminName = (req as any).user?.first_name + ' ' + (req as any).user?.last_name;
    const { id } = req.params;
    const { admin_note } = req.body;

    if (!admin_note) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    // Get RSVP
    const rsvpQuery = await client.query('SELECT * FROM event_rsvps WHERE id = $1', [id]);

    if (rsvpQuery.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'RSVP not found' });
    }

    const rsvp = rsvpQuery.rows[0];
    const oldStatus = rsvp.status;

    // Update RSVP
    await client.query(
      `UPDATE event_rsvps
       SET status = 'info_requested', admin_id = $1, admin_note = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [adminId, admin_note, id]
    );

    // Audit log
    await client.query(
      `INSERT INTO event_rsvp_audit_log (rsvp_id, action, old_status, new_status, performed_by, performed_by_name, performed_by_role, comment)
       VALUES ($1, 'info_requested', $2, 'info_requested', $3, $4, 'admin', $5)`,
      [id, oldStatus, adminId, adminName, admin_note]
    );

    // Create notification
    await client.query(
      `INSERT INTO event_rsvp_notifications (rsvp_id, user_id, notification_type, title, message)
       VALUES ($1, $2, 'info_requested', 'More Information Requested',
               'The admin has requested more information for your RSVP (Ref: ' || $3 || '). Message: ' || $4)`,
      [id, rsvp.user_id, rsvp.reference_number, admin_note]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Information request sent successfully'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error requesting info:', error);
    res.status(500).json({ success: false, message: 'Failed to request info' });
  } finally {
    client.release();
  }
};

/**
 * Get RSVP statistics (Admin only)
 * GET /api/admin/rsvp/statistics
 */
export const getRsvpStatistics = async (req: Request, res: Response) => {
  try {
    const statsQuery = `
      SELECT * FROM admin_rsvp_summary
    `;

    const result = await pool.query(statsQuery);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch statistics' });
  }
};

/**
 * Export RSVPs to CSV (Admin only)
 * GET /api/admin/rsvp/export
 */
export const exportRsvps = async (req: Request, res: Response) => {
  try {
    const { event_id } = req.query;

    let query = `
      SELECT
        r.reference_number,
        r.full_name,
        r.contact_number,
        r.email,
        e.event_name,
        r.number_of_members,
        r.arrival_date,
        r.arrival_time,
        r.departure_date,
        r.status,
        r.submitted_at,
        r.admin_note
      FROM event_rsvps r
      JOIN events e ON r.event_id = e.id
      WHERE 1=1
    `;

    const params: any[] = [];
    if (event_id) {
      params.push(event_id);
      query += ' AND r.event_id = $1';
    }

    query += ' ORDER BY r.submitted_at DESC';

    const result = await pool.query(query, params);

    // Convert to CSV
    const headers = Object.keys(result.rows[0] || {});
    const csv = [
      headers.join(','),
      ...result.rows.map(row =>
        headers.map(header => {
          const value = row[header];
          // Escape commas and quotes
          if (value && typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value || '';
        }).join(',')
      )
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=rsvps-${Date.now()}.csv`);
    res.send(csv);
  } catch (error) {
    console.error('Error exporting RSVPs:', error);
    res.status(500).json({ success: false, message: 'Failed to export RSVPs' });
  }
};

/**
 * Get audit log for RSVP (Admin only)
 * GET /api/admin/rsvp/:id/audit-log
 */
export const getRsvpAuditLog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT
        a.*,
        u.first_name || ' ' || u.last_name as performed_by_full_name
      FROM event_rsvp_audit_log a
      LEFT JOIN users u ON a.performed_by = u.id
      WHERE a.rsvp_id = $1
      ORDER BY a.created_at DESC
    `;

    const result = await pool.query(query, [id]);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching audit log:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch audit log' });
  }
};
