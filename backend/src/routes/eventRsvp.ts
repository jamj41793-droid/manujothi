import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  getActiveEvents,
  submitRsvp,
  getMyRsvps,
  getRsvpById,
  editRsvp,
  withdrawRsvp,
  getAllRsvps,
  approveRsvp,
  rejectRsvp,
  requestMoreInfo,
  getRsvpStatistics,
  exportRsvps,
  getRsvpAuditLog
} from '../controllers/eventRsvpController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), 'public', 'rsvp-documents');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'rsvp-doc-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept images and PDFs only
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WEBP, and PDF are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

/**
 * ====================================
 * PUBLIC & USER ROUTES
 * ====================================
 */

// Get all active events (public)
router.get('/events', getActiveEvents);

// Submit RSVP (requires authentication)
router.post('/rsvp', authenticate, upload.array('travel_proofs', 5), submitRsvp);

// Get user's RSVPs
router.get('/rsvp/my-rsvps', authenticate, getMyRsvps);

// Get specific RSVP
router.get('/rsvp/:id', authenticate, getRsvpById);

// Edit RSVP (only if pending)
router.put('/rsvp/:id', authenticate, editRsvp);

// Withdraw RSVP (only if pending)
router.delete('/rsvp/:id/withdraw', authenticate, withdrawRsvp);

/**
 * ====================================
 * ADMIN ROUTES
 * ====================================
 */

// Get all RSVPs with filters
router.get('/admin/rsvp', authenticate, requireAdmin, getAllRsvps);

// Get RSVP statistics
router.get('/admin/rsvp/statistics', authenticate, requireAdmin, getRsvpStatistics);

// Export RSVPs to CSV
router.get('/admin/rsvp/export', authenticate, requireAdmin, exportRsvps);

// Get audit log for specific RSVP
router.get('/admin/rsvp/:id/audit-log', authenticate, requireAdmin, getRsvpAuditLog);

// Approve RSVP
router.post('/admin/rsvp/:id/approve', authenticate, requireAdmin, approveRsvp);

// Reject RSVP
router.post('/admin/rsvp/:id/reject', authenticate, requireAdmin, rejectRsvp);

// Request more info
router.post('/admin/rsvp/:id/request-info', authenticate, requireAdmin, requestMoreInfo);

export default router;
