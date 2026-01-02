# Event Arrival & RSVP System - Complete Documentation

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [Database Schema](#database-schema)
3. [API Endpoints](#api-endpoints)
4. [Frontend Components](#frontend-components)
5. [UI/UX Design](#ui-ux-design)
6. [Workflow Diagrams](#workflow-diagrams)
7. [Security & Best Practices](#security--best-practices)
8. [Deployment Guide](#deployment-guide)

---

## 1. SYSTEM OVERVIEW

### Purpose
Event Arrival & RSVP System for "One God, One Nation" organization to manage attendance for 3 annual functions.

### Key Features
- ✅ User RSVP submission with travel proof uploads
- ✅ Real-time status tracking (Pending/Approved/Rejected)
- ✅ Admin approval workflow with notifications
- ✅ Complete audit trail
- ✅ CSV export for event planning
- ✅ Mobile-responsive design

### Tech Stack
**Backend:**
- Node.js + Express + TypeScript
- PostgreSQL database
- Multer for file uploads
- JWT authentication

**Frontend:**
- React + TypeScript
- Tailwind CSS
- Axios for API calls
- Lucide React icons

---

## 2. DATABASE SCHEMA

### Tables Created

#### `events`
Stores the 3 annual functions
```sql
- id (UUID)
- event_name (VARCHAR)
- event_code (VARCHAR UNIQUE)
- event_date (DATE)
- event_location (VARCHAR)
- registration_start_date (TIMESTAMP)
- registration_end_date (TIMESTAMP)
- max_attendees (INTEGER)
- is_active (BOOLEAN)
```

#### `event_rsvps`
Main RSVP submission table
```sql
- id (UUID)
- reference_number (VARCHAR UNIQUE) - Auto-generated: RSVP-2025-0001
- user_id (UUID FK)
- full_name, contact_number, email
- event_id (UUID FK)
- number_of_members (INTEGER)
- arrival_date, arrival_time, departure_date
- notes (TEXT)
- travel_proof_urls (TEXT[])
- travel_proof_filenames (TEXT[])
- status (ENUM: pending/approved/rejected/withdrawn/info_requested)
- admin_note (TEXT)
- admin_id (UUID FK)
- reviewed_at (TIMESTAMP)
```

#### `event_rsvp_audit_log`
Complete history of all actions
```sql
- id (UUID)
- rsvp_id (UUID FK)
- action (VARCHAR) - submitted, approved, rejected, etc.
- old_status, new_status
- performed_by (UUID FK)
- comment (TEXT)
- metadata (JSONB)
```

#### `event_rsvp_notifications`
In-app notifications
```sql
- id (UUID)
- rsvp_id (UUID FK)
- user_id (UUID FK)
- notification_type (VARCHAR)
- title, message
- is_read (BOOLEAN)
- email_sent (BOOLEAN)
```

---

## 3. API ENDPOINTS

### Public/User Endpoints

#### GET `/api/events`
Get all active events
```json
Response: {
  "success": true,
  "data": [
    {
      "id": "uuid",
      "event_name": "Annual Function - January 2025",
      "event_date": "2025-01-15",
      "event_location": "Chennai, Tamil Nadu",
      "registration_start_date": "2024-12-01",
      "registration_end_date": "2025-01-10"
    }
  ]
}
```

#### POST `/api/rsvp`
Submit new RSVP (requires authentication)
```typescript
Headers: { Authorization: "Bearer TOKEN" }
Content-Type: multipart/form-data

Body:
{
  full_name: string,
  contact_number: string,
  email: string,
  event_id: string,
  number_of_members: number,
  arrival_date: string, // YYYY-MM-DD
  arrival_time: string, // HH:MM
  departure_date: string,
  notes?: string,
  travel_proofs: File[] // Max 5 files, 10MB each
}

Response 201: {
  "success": true,
  "message": "RSVP submitted successfully",
  "data": {
    "reference_number": "RSVP-2025-0001",
    "status": "pending",
    "rsvp": { /* full rsvp object */ }
  }
}
```

#### GET `/api/rsvp/my-rsvps`
Get current user's RSVPs
```json
Response: {
  "success": true,
  "data": [
    {
      "id": "uuid",
      "reference_number": "RSVP-2025-0001",
      "event_name": "Annual Function - January 2025",
      "status": "pending",
      "full_name": "John Doe",
      "number_of_members": 3,
      "arrival_date": "2025-01-14",
      "submitted_at": "2024-12-15T10:30:00Z",
      "admin_note": null
    }
  ]
}
```

#### GET `/api/rsvp/:id`
Get specific RSVP details (own RSVP or admin)

#### PUT `/api/rsvp/:id`
Edit RSVP (only if status = pending)

#### DELETE `/api/rsvp/:id/withdraw`
Withdraw RSVP (only if status = pending)

### Admin Endpoints

#### GET `/api/admin/rsvp`
Get all RSVPs with filters
```
Query params:
?event_id=uuid
&status=pending|approved|rejected
&search=name or reference
&page=1
&limit=20

Response: {
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalCount": 150,
    "totalPages": 8
  }
}
```

#### POST `/api/admin/rsvp/:id/approve`
Approve RSVP
```json
Body: {
  "admin_note": "Approved. Looking forward to seeing you!"
}
```

#### POST `/api/admin/rsvp/:id/reject`
Reject RSVP (reason required)
```json
Body: {
  "admin_note": "Registration period has ended" // Required
}
```

#### POST `/api/admin/rsvp/:id/request-info`
Request more information
```json
Body: {
  "admin_note": "Please upload a clearer copy of your train ticket"
}
```

#### GET `/api/admin/rsvp/statistics`
Get summary statistics
```json
Response: {
  "success": true,
  "data": [
    {
      "event_name": "Annual Function - January 2025",
      "event_date": "2025-01-15",
      "total_rsvps": 150,
      "total_attendees": 450,
      "pending_count": 25,
      "approved_count": 120,
      "rejected_count": 5
    }
  ]
}
```

#### GET `/api/admin/rsvp/export`
Export RSVPs to CSV
```
Query params: ?event_id=uuid (optional)
Returns: CSV file download
```

#### GET `/api/admin/rsvp/:id/audit-log`
Get complete history of actions for an RSVP

---

## 4. FRONTEND COMPONENTS

### User Panel Components

#### 1. **EventRsvpForm.tsx**
Complete RSVP submission form

**Location:** `frontend/user-panel/src/pages/EventRsvpForm.tsx`

**Features:**
- Event selection dropdown (only active events)
- Form validation
- File upload with preview
- Real-time validation
- Success confirmation

**Key Functions:**
```typescript
const handleSubmit = async (e) => {
  const formData = new FormData();
  formData.append('full_name', fullName);
  formData.append('contact_number', contactNumber);
  // ... other fields

  travelProofs.forEach((file) => {
    formData.append('travel_proofs', file);
  });

  const response = await axios.post('/api/rsvp', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

  // Show success message with reference number
};
```

**UI Layout:**
```
┌─────────────────────────────────────────┐
│  Event RSVP Submission                  │
├─────────────────────────────────────────┤
│  [Select Event Dropdown]                │
│  [Full Name Input]                      │
│  [Contact Number Input]                 │
│  [Email Input]                          │
│  [Number of Members Input]              │
│  [Arrival Date Picker]                  │
│  [Arrival Time Picker]                  │
│  [Departure Date Picker]                │
│  [Notes Textarea]                       │
│  [Upload Travel Proof Button]           │
│  ┌──────────────────────────┐           │
│  │ 📄 ticket.pdf           │           │
│  │ 🗑️ Remove               │           │
│  └──────────────────────────┘           │
│  [Submit RSVP Button]                   │
└─────────────────────────────────────────┘
```

#### 2. **MyRsvps.tsx**
User's RSVP list and status cards

**Location:** `frontend/user-panel/src/pages/MyRsvps.tsx`

**Features:**
- List of all user RSVPs
- Status badges (color-coded)
- View details modal
- Edit/Withdraw actions (if pending)

**Status Card UI:**
```
┌─────────────────────────────────────────┐
│  📅 Annual Function - January 2025      │
│  Reference: RSVP-2025-0001              │
│  Status: [🟡 PENDING]                   │
├─────────────────────────────────────────┤
│  👤 John Doe                            │
│  📞 +91 9876543210                      │
│  📧 john@example.com                    │
│  👥 3 members                           │
│  ✈️  Arriving: 14 Jan 2025, 10:00 AM   │
│  🏠 Departing: 16 Jan 2025              │
├─────────────────────────────────────────┤
│  📎 Documents: ticket.pdf               │
│  💬 Admin Note: (none)                  │
├─────────────────────────────────────────┤
│  [View Details] [Edit] [Withdraw]       │
└─────────────────────────────────────────┘
```

**Status Colors:**
- 🟡 Pending - Yellow
- 🟢 Approved - Green
- 🔴 Rejected - Red
- 🔵 Info Requested - Blue
- ⚫ Withdrawn - Gray

#### 3. **RsvpDetailsModal.tsx**
Full details view with documents

**Features:**
- All submitted information
- Document viewer/download
- Timeline of actions (if admin)
- Print view option

### Admin Panel Components

#### 4. **AdminRsvpList.tsx**
Comprehensive RSVP management dashboard

**Location:** `frontend/admin-panel/src/pages/AdminRsvpList.tsx`

**Features:**
- Filterable table
- Search by name/reference
- Status filter dropdown
- Event filter dropdown
- Pagination
- Quick actions column
- Export to CSV button

**UI Layout:**
```
┌──────────────────────────────────────────────────────────┐
│  Event RSVP Management                                   │
├──────────────────────────────────────────────────────────┤
│  [Event Filter ▼] [Status Filter ▼] [Search...]         │
│  [Export CSV]                                            │
├──────────────────────────────────────────────────────────┤
│  Statistics:                                             │
│  📊 Total: 150 | ⏳ Pending: 25 | ✅ Approved: 120      │
├──────────────────────────────────────────────────────────┤
│  Ref#        Name          Event       Status    Actions │
│  ────────────────────────────────────────────────────── │
│  RSVP-0001  John Doe      Jan 2025    Pending   [View]  │
│  RSVP-0002  Jane Smith    Jan 2025    Approved  [View]  │
│  RSVP-0003  Bob Johnson   Jun 2025    Pending   [View]  │
├──────────────────────────────────────────────────────────┤
│  « Previous  Page 1 of 8  Next »                        │
└──────────────────────────────────────────────────────────┘
```

#### 5. **AdminRsvpDetail.tsx**
Detailed RSVP view with action buttons

**Location:** `frontend/admin-panel/src/pages/AdminRsvpDetail.tsx`

**Features:**
- All RSVP information
- Document preview
- Action buttons (Approve/Reject/Request Info)
- Audit log timeline
- Admin notes input

**UI Layout:**
```
┌────────────────────────────────────────────────────┐
│  RSVP Details - RSVP-2025-0001           [Back]    │
├────────────────────────────────────────────────────┤
│  User Information                                  │
│  👤 Name: John Doe                                 │
│  📞 Contact: +91 9876543210                        │
│  📧 Email: john@example.com                        │
│                                                     │
│  Event Details                                     │
│  📅 Event: Annual Function - January 2025         │
│  👥 Members: 3                                     │
│  ✈️  Arrival: 14 Jan 2025, 10:00 AM               │
│  🏠 Departure: 16 Jan 2025                         │
│  💬 Notes: Coming from Mumbai                      │
│                                                     │
│  Travel Documents                                  │
│  ┌──────────────────────────────────────┐         │
│  │ 📄 train_ticket.pdf [View] [Download] │         │
│  └──────────────────────────────────────┘         │
│                                                     │
│  Current Status: 🟡 PENDING                        │
│  Submitted: 15 Dec 2024, 2:30 PM                   │
│                                                     │
│  Admin Actions                                     │
│  [✅ Approve] [❌ Reject] [📝 Request Info]        │
│                                                     │
│  ┌──────────────────────────────────────┐         │
│  │ Admin Note:                          │         │
│  │ [Text Area]                          │         │
│  └──────────────────────────────────────┘         │
│                                                     │
│  Action History                                    │
│  • Submitted by John Doe - 15 Dec, 2:30 PM        │
│  • Status: Pending                                 │
├────────────────────────────────────────────────────┤
│  [View Audit Log]                                  │
└────────────────────────────────────────────────────┘
```

---

## 5. UI/UX DESIGN

### Design Principles
1. **Mobile-First**: All forms work perfectly on phones
2. **Clear Feedback**: Every action shows immediate feedback
3. **Progressive Disclosure**: Show details only when needed
4. **Accessibility**: ARIA labels, keyboard navigation

### Color Scheme
```
Primary: #FF6B35 (Orange)
Success: #10B981 (Green)
Warning: #F59E0B (Yellow)
Danger: #EF4444 (Red)
Info: #3B82F6 (Blue)
Neutral: #6B7280 (Gray)
```

### Typography
```
Headings: 'Times New Roman', serif
Body: 'Arial', sans-serif
Font Sizes: 14px (body), 18px (h3), 24px (h2), 32px (h1)
```

### Spacing
```
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
2xl: 48px
```

---

## 6. WORKFLOW DIAGRAMS

### User RSVP Submission Flow
```
┌──────────────┐
│  User Login  │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│  Select Event        │
│  Fill Form           │
│  Upload Documents    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│  Submit RSVP         │
│  [POST /api/rsvp]    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│  Generate Ref#       │
│  Status: PENDING     │
│  Send Notification   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│  Show Success        │
│  Display Ref#        │
│  Redirect to Status  │
└──────────────────────┘
```

### Admin Approval Flow
```
┌──────────────┐
│ Admin Login  │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│  View RSVP List      │
│  Apply Filters       │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│  Select RSVP         │
│  View Details        │
│  Check Documents     │
└──────┬───────────────┘
       │
       ├─────────────────┬──────────────┐
       ▼                 ▼              ▼
┌──────────┐      ┌───────────┐   ┌──────────────┐
│ Approve  │      │  Reject   │   │ Request Info │
└────┬─────┘      └─────┬─────┘   └──────┬───────┘
     │                  │                 │
     │                  │                 │
     ▼                  ▼                 ▼
┌────────────────────────────────────────────┐
│  Update Status                             │
│  Add Admin Note                            │
│  Create Notification                       │
│  Log Action to Audit                       │
└────────────────────────────────────────────┘
     │
     ▼
┌────────────────────────────────────────────┐
│  Send Email to User                        │
│  Update In-App Notification                │
└────────────────────────────────────────────┘
```

---

## 7. SECURITY & BEST PRACTICES

### Security Measures Implemented

1. **Authentication & Authorization**
   - JWT tokens for all requests
   - Role-based access control (User vs Admin)
   - Session tracking with IP logging

2. **File Upload Security**
   - Whitelist mime types (JPEG, PNG, PDF only)
   - File size limits (10MB per file, 5 files max)
   - Unique filename generation
   - Secure storage path outside web root
   - Virus scanning (recommended for production)

3. **SQL Injection Prevention**
   - Parameterized queries throughout
   - No string concatenation in SQL

4. **XSS Prevention**
   - Input sanitization
   - Output encoding in React
   - CSP headers

5. **CSRF Protection**
   - JWT tokens in headers (not cookies)
   - SameSite cookie policy

6. **Data Privacy**
   - Users can only see their own RSVPs
   - Admins have full access
   - Audit log tracks all access

### Best Practices

1. **Database**
   - Indexes on frequently queried columns
   - Foreign key constraints
   - Check constraints for data integrity
   - Triggers for auto-generated fields

2. **API Design**
   - RESTful endpoints
   - Consistent response format
   - Proper HTTP status codes
   - Pagination for large datasets
   - Rate limiting (recommended)

3. **Error Handling**
   - Try-catch blocks everywhere
   - Transaction rollback on errors
   - User-friendly error messages
   - Detailed logging for debugging

4. **Performance**
   - Database connection pooling
   - Efficient queries with JOINs
   - Proper indexing
   - File upload streaming
   - Lazy loading in UI

---

## 8. DEPLOYMENT GUIDE

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Nginx (for file serving)
- SSL certificate

### Database Setup
```bash
# Run migration
psql -U username -d database_name -f migrations/009_create_event_rsvp_system.sql

# Verify tables
psql -U username -d database_name -c "\dt event*"
```

### Backend Deployment
```bash
cd backend
npm install
npm run build
pm2 start dist/index.js --name "ogon-backend"
```

### Frontend Deployment
```bash
# User Panel
cd frontend/user-panel
npm install
npm run build
# Deploy dist/ to web server

# Admin Panel
cd frontend/admin-panel
npm install
npm run build
# Deploy dist/ to admin subdomain
```

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # API Proxy
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # File Uploads
    location /public/rsvp-documents/ {
        alias /path/to/backend/public/rsvp-documents/;
        add_header X-Content-Type-Options nosniff;
        add_header Content-Security-Policy "default-src 'self'";
    }

    # User Panel
    location / {
        root /var/www/user-panel;
        try_files $uri $uri/ /index.html;
    }
}

server {
    listen 80;
    server_name admin.yourdomain.com;

    location / {
        root /var/www/admin-panel;
        try_files $uri $uri/ /index.html;
    }
}
```

### Environment Variables
```env
# Backend .env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ogon_db
DB_USER=your_user
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=production
UPLOAD_MAX_SIZE=10485760
```

### Email Integration (TODO)
For production, integrate with:
- SendGrid / AWS SES
- Templates for approval/rejection emails
- Queue system for bulk emails

---

## 9. TESTING CHECKLIST

### User Panel Tests
- [ ] Submit RSVP with all valid data
- [ ] Upload different file types (JPEG, PNG, PDF)
- [ ] Upload oversized file (should reject)
- [ ] Submit without required fields (should show errors)
- [ ] Edit pending RSVP
- [ ] Try to edit approved RSVP (should fail)
- [ ] Withdraw pending RSVP
- [ ] View RSVP status
- [ ] Receive in-app notification

### Admin Panel Tests
- [ ] View all RSVPs
- [ ] Filter by event
- [ ] Filter by status
- [ ] Search by name/reference
- [ ] Export to CSV
- [ ] Approve RSVP
- [ ] Reject RSVP (without reason - should fail)
- [ ] Reject RSVP with reason
- [ ] Request more info
- [ ] View audit log
- [ ] View statistics

### Security Tests
- [ ] Access admin endpoints as regular user (should fail)
- [ ] Access other user's RSVP (should fail)
- [ ] Upload executable file (should reject)
- [ ] SQL injection attempts
- [ ] XSS attempts in form fields

---

## 10. FUTURE ENHANCEMENTS

### Short Term
1. Email notifications (currently only in-app)
2. SMS notifications for important status changes
3. QR code generation for approved RSVPs
4. PDF report generation
5. WhatsApp integration

### Long Term
1. Calendar integration (Google Calendar, Outlook)
2. Accommodation booking
3. Transportation coordination
4. Meal preferences
5. Event check-in system with QR scanning
6. Real-time dashboards with WebSockets
7. Mobile app (React Native)
8. Multi-language support

---

## 11. SUPPORT & MAINTENANCE

### Monitoring
- Set up application monitoring (PM2, New Relic)
- Database query performance monitoring
- File storage usage tracking
- Error logging (Sentry)

### Backup Strategy
- Daily database backups
- Weekly full system backups
- Offsite backup storage
- Document retention policy

### Regular Tasks
- Review audit logs weekly
- Clean up old documents quarterly
- Database optimization monthly
- Security patches as needed

---

## API QUICK REFERENCE

| Endpoint | Method | Auth | Role | Description |
|----------|--------|------|------|-------------|
| `/api/events` | GET | No | Public | List active events |
| `/api/rsvp` | POST | Yes | User | Submit RSVP |
| `/api/rsvp/my-rsvps` | GET | Yes | User | Get user's RSVPs |
| `/api/rsvp/:id` | GET | Yes | User/Admin | Get RSVP details |
| `/api/rsvp/:id` | PUT | Yes | User | Edit pending RSVP |
| `/api/rsvp/:id/withdraw` | DELETE | Yes | User | Withdraw RSVP |
| `/api/admin/rsvp` | GET | Yes | Admin | List all RSVPs |
| `/api/admin/rsvp/statistics` | GET | Yes | Admin | Get statistics |
| `/api/admin/rsvp/export` | GET | Yes | Admin | Export CSV |
| `/api/admin/rsvp/:id/approve` | POST | Yes | Admin | Approve RSVP |
| `/api/admin/rsvp/:id/reject` | POST | Yes | Admin | Reject RSVP |
| `/api/admin/rsvp/:id/request-info` | POST | Yes | Admin | Request info |
| `/api/admin/rsvp/:id/audit-log` | GET | Yes | Admin | Get audit log |

---

**Version:** 1.0.0
**Last Updated:** November 14, 2025
**Author:** AI Development Team
**Project:** One God, One Nation - Event Management System
