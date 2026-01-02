# RSVP System Manual Test Checklist

## ✅ Bug Fixes Implemented

### Issue: Buttons Not Working on Success Page
**Status:** ✅ FIXED

**Root Cause:**
- Buttons had onClick handlers but weren't properly resetting state
- "My RSVPs" view was just a placeholder without functionality

**Solutions Implemented:**
1. ✅ Fixed "View My RSVPs" button to properly navigate and reset state
2. ✅ Fixed "Submit Another RSVP" button to reset form state
3. ✅ Implemented complete "My RSVPs" view with all features
4. ✅ Added RSVP detail modal
5. ✅ Added withdraw RSVP functionality
6. ✅ Added status badges and formatting

---

## 🧪 Manual Testing Guide

### Prerequisites
- ✅ Backend running: `cd backend && npm run dev`
- ✅ Frontend running: `cd frontend/user-panel && npm run dev`
- ✅ Admin panel running: `cd frontend/admin-panel && npm run dev`
- ✅ User account: admin@ogon.com / admin123

---

## TEST SECTION 1: RSVP Submission (User Panel)

### Test 1.1: Success Page - View My RSVPs Button

**Steps:**
1. Navigate to user panel (http://localhost:5173)
2. Log in as user
3. Go to "Event RSVP" page
4. Fill out RSVP form with valid data:
   - Select an event
   - Fill all required fields
   - Upload a PDF file
5. Click "Submit RSVP"
6. Wait for success page
7. **Click "View My RSVPs" button**

**Expected Result:**
- ✅ Success modal disappears
- ✅ Page switches to "My RSVPs" tab
- ✅ Your submitted RSVP appears in the list
- ✅ Reference number matches success page
- ✅ Status shows "PENDING" (yellow badge)

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 1.2: Success Page - Submit Another RSVP Button

**Steps:**
1. After successful RSVP submission
2. **Click "Submit Another RSVP" button**

**Expected Result:**
- ✅ Success modal disappears
- ✅ Page switches back to "Submit New RSVP" tab
- ✅ Form is completely reset (all fields empty)
- ✅ No uploaded files remain
- ✅ Can submit a new RSVP immediately

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 1.3: My RSVPs - View Details

**Steps:**
1. Click "My RSVPs" tab
2. Find your RSVP in the list
3. **Click "View Details" button**

**Expected Result:**
- ✅ Modal opens with full RSVP details
- ✅ Shows reference number
- ✅ Shows status badge
- ✅ Shows event information
- ✅ Shows personal information
- ✅ Shows travel details
- ✅ Shows uploaded documents (clickable links)
- ✅ Shows your notes
- ✅ Shows admin note (if any)

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 1.4: My RSVPs - Withdraw Pending RSVP

**Steps:**
1. Go to "My RSVPs" tab
2. Find a PENDING RSVP
3. **Click "Withdraw" button**
4. Confirm the withdrawal

**Expected Result:**
- ✅ Confirmation prompt appears
- ✅ After confirming, success message shown
- ✅ RSVP list refreshes
- ✅ Status changes to "WITHDRAWN" (gray badge)
- ✅ "Withdraw" button no longer visible for that RSVP

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 1.5: My RSVPs - Empty State

**Steps:**
1. Log in with a new user (no RSVPs)
2. Click "My RSVPs" tab

**Expected Result:**
- ✅ Shows "No RSVPs found" message
- ✅ Shows user icon
- ✅ Shows "Submit Your First RSVP" button
- ✅ Button navigates to form when clicked

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 1.6: Tab Navigation

**Steps:**
1. Click "Submit New RSVP" tab
2. Click "My RSVPs" tab
3. Click "Submit New RSVP" tab again

**Expected Result:**
- ✅ Tabs switch views correctly
- ✅ Active tab has orange background
- ✅ Inactive tab has white background
- ✅ No page reload
- ✅ Views persist their state

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

## TEST SECTION 2: Admin Approval Workflow

### Test 2.1: Admin Login and View RSVPs

**Steps:**
1. Navigate to admin panel (http://localhost:5174)
2. Log in as admin
3. Go to "Event RSVPs" page

**Expected Result:**
- ✅ Statistics cards show event data
- ✅ RSVP table loads with data
- ✅ All pending RSVPs visible
- ✅ Pagination works (if >10 RSVPs)

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 2.2: Admin - Approve RSVP

**Steps:**
1. Click "View" on a PENDING RSVP
2. Review details
3. Enter admin note: "Approved. Welcome!"
4. **Click "Approve" button**

**Expected Result:**
- ✅ Success alert shown
- ✅ Modal closes
- ✅ RSVP status changes to "APPROVED" (green badge)
- ✅ Statistics update
- ✅ User receives notification (check database)

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 2.3: Admin - Reject RSVP

**Steps:**
1. Click "View" on a PENDING RSVP
2. Enter admin note: "Registration period ended"
3. **Click "Reject" button**

**Expected Result:**
- ✅ Success alert shown
- ✅ Modal closes
- ✅ RSVP status changes to "REJECTED" (red badge)
- ✅ Statistics update
- ✅ User sees rejection reason in "My RSVPs"

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 2.4: Admin - Request More Info

**Steps:**
1. Click "View" on a PENDING RSVP
2. Enter admin note: "Please upload clearer ticket image"
3. **Click "Request Info" button**

**Expected Result:**
- ✅ Success alert shown
- ✅ Modal closes
- ✅ RSVP status changes to "INFO REQUESTED" (blue badge)
- ✅ User sees admin note requesting info

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 2.5: Admin - Filter by Status

**Steps:**
1. Select "Pending" from status dropdown
2. Select "Approved" from status dropdown
3. Select "All Status"

**Expected Result:**
- ✅ Each filter shows only matching RSVPs
- ✅ Table updates without page reload
- ✅ Pagination updates based on filtered count
- ✅ "All Status" shows everything

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 2.6: Admin - Search by Name

**Steps:**
1. Enter a user's name in search box
2. Clear search

**Expected Result:**
- ✅ Real-time filtering as you type
- ✅ Shows only matching RSVPs
- ✅ Case-insensitive search
- ✅ Clearing shows all RSVPs again

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 2.7: Admin - Export CSV

**Steps:**
1. Click "Export CSV" button
2. Open downloaded file

**Expected Result:**
- ✅ CSV file downloads
- ✅ Filename format: rsvps-YYYY-MM-DD.csv
- ✅ Contains all RSVP data
- ✅ Headers correct
- ✅ Data readable in Excel/Sheets

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 2.8: Admin - View Audit Log

**Steps:**
1. Open RSVP detail modal
2. Scroll to "Audit Trail" section

**Expected Result:**
- ✅ Shows timeline of all actions
- ✅ Each entry shows:
  - Action type
  - Performed by (name)
  - Status transition
  - Comment
  - Timestamp
- ✅ Sorted newest first

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

## TEST SECTION 3: End-to-End Workflows

### Test 3.1: Complete Happy Path

**Steps:**
1. **User:** Submit RSVP
2. **User:** Click "View My RSVPs" button
3. **User:** Verify RSVP appears with PENDING status
4. **Admin:** Log in to admin panel
5. **Admin:** Find the RSVP
6. **Admin:** Approve with note
7. **User:** Refresh "My RSVPs" page
8. **User:** Verify status changed to APPROVED
9. **User:** Verify admin note visible

**Expected Result:**
- ✅ Complete workflow works end-to-end
- ✅ Status transitions correctly
- ✅ Notifications created (check database)
- ✅ Audit log complete

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 3.2: Withdrawal After Submission

**Steps:**
1. **User:** Submit RSVP
2. **User:** Immediately go to "My RSVPs"
3. **User:** Click "Withdraw"
4. **Admin:** Check if RSVP shows as WITHDRAWN

**Expected Result:**
- ✅ User can withdraw immediately
- ✅ Status changes to WITHDRAWN
- ✅ Admin sees withdrawn status
- ✅ Cannot be approved after withdrawal

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

## TEST SECTION 4: UI/UX Testing

### Test 4.1: Responsive Design - Mobile

**Steps:**
1. Open browser DevTools
2. Set viewport to iPhone 12 Pro (390 x 844)
3. Test all pages

**Expected Result:**
- ✅ Form fields stack vertically
- ✅ Buttons full width
- ✅ No horizontal scroll
- ✅ Text readable
- ✅ Touch targets adequate (44px min)

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 4.2: Loading States

**Steps:**
1. Submit RSVP and watch loading state
2. Navigate to "My RSVPs" and watch loading
3. Admin actions and watch loading

**Expected Result:**
- ✅ Spinner shows during submission
- ✅ "Submitting..." text appears
- ✅ Buttons disabled during loading
- ✅ Loading spinner in "My RSVPs"

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 4.3: Error Handling

**Steps:**
1. Disconnect internet
2. Try to submit RSVP
3. Reconnect and retry

**Expected Result:**
- ✅ Error message displayed
- ✅ Form data not lost
- ✅ Can retry successfully
- ✅ Error banner shows with AlertCircle icon

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

## TEST SECTION 5: Security Testing

### Test 5.1: File Upload Validation

**Steps:**
1. Try to upload .exe file
2. Try to upload .zip file
3. Try to upload 15MB file
4. Try to upload 6 files (max is 5)

**Expected Result:**
- ✅ .exe rejected: "Only JPEG, PNG, WEBP, and PDF"
- ✅ .zip rejected
- ✅ 15MB rejected: "Some files exceed 10MB limit"
- ✅ 6th file rejected: "Maximum 5 files allowed"

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

### Test 5.2: Authentication Required

**Steps:**
1. Clear localStorage
2. Try to access RSVP page
3. Try to submit RSVP

**Expected Result:**
- ✅ Error: "Please login to submit RSVP"
- ✅ Redirected to login (if implemented)
- ✅ No unauthorized access

**Actual Result:** __________________

**Status:** [ ] PASS [ ] FAIL

---

## TEST SECTION 6: Cross-Browser Testing

### Test 6.1: Chrome
**Status:** [ ] PASS [ ] FAIL
**Issues:** __________________

### Test 6.2: Firefox
**Status:** [ ] PASS [ ] FAIL
**Issues:** __________________

### Test 6.3: Safari
**Status:** [ ] PASS [ ] FAIL
**Issues:** __________________

### Test 6.4: Edge
**Status:** [ ] PASS [ ] FAIL
**Issues:** __________________

---

## 📊 TEST SUMMARY

**Date Tested:** __________________
**Tester Name:** __________________
**Environment:** Local Development

| Category | Total Tests | Passed | Failed |
|----------|-------------|--------|--------|
| RSVP Submission | 6 | ___ | ___ |
| Admin Workflow | 8 | ___ | ___ |
| End-to-End | 2 | ___ | ___ |
| UI/UX | 3 | ___ | ___ |
| Security | 2 | ___ | ___ |
| Cross-Browser | 4 | ___ | ___ |
| **TOTAL** | **25** | ___ | ___ |

**Overall Status:** [ ] ALL PASSED [ ] SOME FAILED

---

## 🐛 BUGS FOUND

### Bug #1
**Description:** __________________
**Severity:** [ ] Critical [ ] High [ ] Medium [ ] Low
**Steps to Reproduce:** __________________
**Expected:** __________________
**Actual:** __________________
**Status:** [ ] Open [ ] Fixed [ ] Won't Fix

### Bug #2
**Description:** __________________
**Severity:** [ ] Critical [ ] High [ ] Medium [ ] Low
**Steps to Reproduce:** __________________
**Expected:** __________________
**Actual:** __________________
**Status:** [ ] Open [ ] Fixed [ ] Won't Fix

*(Add more as needed)*

---

## ✅ SIGN-OFF

**QA Lead:** __________________
**Date:** __________________
**Approved for Production:** [ ] YES [ ] NO

**Notes:** __________________
