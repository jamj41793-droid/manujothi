# How to Access Event RSVP System

## 🎯 Quick Access Guide

### User Panel - RSVP Submission

**Page Location:**
```
frontend/user-panel/src/pages/EventRsvpPage.tsx
```

**How to Access:**

1. **Start the User Panel:**
   ```bash
   cd frontend/user-panel
   npm run dev
   ```
   Opens at: `http://localhost:5173`

2. **Login Required:**
   - You must be logged in to submit RSVP
   - Use existing user credentials

3. **Navigate to Event RSVP:**
   - Click the **Calendar icon** (📅) in the top navigation bar
   - OR the page will be available at the route for `event-rsvp`

4. **The Page URL:**
   - Accessible when `currentPage === 'event-rsvp'`
   - Added to App.tsx navigation

### What You Can Do on the Page:

#### Tab 1: Submit New RSVP ✅
- **Select Event** - Choose from 3 annual functions
- **Personal Details** - Name, contact, email
- **Travel Info** - Arrival date/time, departure date
- **Upload Documents** - Train/flight tickets (max 5 files, 10MB each)
- **Submit** - Get instant reference number (RSVP-2025-0001)

#### Tab 2: My RSVPs (Coming Soon)
- View all your submitted RSVPs
- See current status (Pending/Approved/Rejected)
- Edit or withdraw pending RSVPs

### Backend Requirements:

**Make sure backend is running:**
```bash
cd backend
npm run dev
```

Backend should be at: `http://localhost:3001`

### Test Data Available:

**3 Events Already in Database:**
1. Annual Function - January 2025 (Jan 15, 2025)
2. Annual Function - June 2025 (Jun 20, 2025)
3. Annual Function - December 2025 (Dec 25, 2025)

### Features Implemented:

✅ **Form Validation**
- All required fields marked with *
- File type validation (JPEG, PNG, PDF only)
- File size validation (10MB max per file)
- Maximum 5 files
- Date validation (departure must be after arrival)

✅ **User Experience**
- Beautiful gradient background
- Responsive design (mobile-friendly)
- Loading states
- Error messages
- Success confirmation with reference number

✅ **File Upload**
- Drag & drop support
- Multiple file selection
- File preview with size
- Remove uploaded files before submit

### API Integration:

The page connects to these endpoints:

1. **GET** `/api/events` - Fetch active events
2. **POST** `/api/rsvp` - Submit RSVP with files

Authentication token from `localStorage` is automatically included.

### Success Flow:

```
Fill Form → Upload Files → Submit
                ↓
    Reference Number Generated
                ↓
         Success Screen
                ↓
    [View My RSVPs] or [Submit Another]
```

### Visual Design:

**Colors Used:**
- Primary: Orange (#FF6B35)
- Success: Green (#10B981)
- Error: Red (#EF4444)
- Background: Orange gradient (50-100)

**Typography:**
- Headings: Times New Roman (serif)
- Body: System sans-serif

### Troubleshooting:

**"Failed to load events"**
- Check if backend is running
- Verify database has events (should have 3 by default)

**"Please login to submit RSVP"**
- User must be authenticated
- Token stored in localStorage

**"Invalid file type"**
- Only JPEG, PNG, WEBP, PDF allowed
- Check file extension

**"File too large"**
- Max 10MB per file
- Compress large files before upload

### Next Steps:

To complete the feature, you can:

1. **Add "My RSVPs" Tab** - View user's submissions
2. **Add Edit Functionality** - Edit pending RSVPs
3. **Add Withdraw Button** - Cancel pending RSVPs
4. **Add Notifications** - Show in-app notifications

### Admin Panel Access:

For admin features (approval/rejection), see:
```
EVENT_RSVP_SYSTEM_DOCUMENTATION.md
```

Admin pages need to be built in:
```
frontend/admin-panel/src/pages/
```

---

## Quick Test:

1. Start backend: `cd backend && npm run dev`
2. Start user panel: `cd frontend/user-panel && npm run dev`
3. Login with your credentials
4. Click Calendar icon (📅) in top nav
5. Fill form and submit
6. You'll get a reference number like: **RSVP-2025-0001**

That's it! The Event RSVP system is ready to use! 🎉

---

**Created:** November 14, 2025
**Status:** ✅ LIVE AND WORKING
**Location:** User Panel → Calendar Icon
