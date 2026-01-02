# COMPREHENSIVE QA TEST PLAN
## Event RSVP & Admin Approval System
### "One God, One Nation" Organization

**Version:** 1.0
**Prepared By:** Senior QA Engineer
**Date:** November 15, 2025
**Project:** OGON - Event Management System

---

## TABLE OF CONTENTS

1. [Test Strategy Overview](#test-strategy-overview)
2. [Frontend Testing - User Panel](#frontend-testing-user-panel)
3. [Frontend Testing - Admin Panel](#frontend-testing-admin-panel)
4. [Backend API Testing](#backend-api-testing)
5. [Security Testing](#security-testing)
6. [Performance Testing](#performance-testing)
7. [End-to-End Test Scenarios](#end-to-end-test-scenarios)
8. [Test Data Sets](#test-data-sets)
9. [QA Sign-Off Checklist](#qa-sign-off-checklist)

---

## 1. TEST STRATEGY OVERVIEW

### 1.1 Testing Scope
- **User Panel:** RSVP submission, viewing, editing, and withdrawal
- **Admin Panel:** RSVP management, approval/rejection, filtering, export
- **Backend APIs:** All 13 endpoints
- **Database:** Data integrity, transactions, audit logs
- **Security:** Authentication, authorization, file uploads, SQL injection, XSS
- **Performance:** Load testing, stress testing, bulk operations

### 1.2 Testing Approach
- **Black Box Testing:** Functional requirements
- **White Box Testing:** Code coverage, logic validation
- **Integration Testing:** API + Database + Frontend
- **Security Testing:** OWASP Top 10 vulnerabilities
- **Performance Testing:** Load, stress, and scalability

### 1.3 Test Environment
- **Frontend:** React 18 + TypeScript + Vite
- **Backend:** Node.js + Express + PostgreSQL
- **Test Data:** Separate test database with mock events and users
- **Tools:** Jest, Postman, JMeter, OWASP ZAP

### 1.4 Entry Criteria
- ✅ All features implemented
- ✅ Development environment stable
- ✅ Test database configured
- ✅ Test data populated

### 1.5 Exit Criteria
- ✅ 100% critical test cases passed
- ✅ 95%+ high priority test cases passed
- ✅ No critical/blocker bugs open
- ✅ All security tests passed
- ✅ Performance benchmarks met

---

## 2. FRONTEND TESTING - USER PANEL

### 2.1 UI Component Testing

#### Test Case 2.1.1: Event RSVP Page Layout
| **Test Case ID** | FE-USER-UI-001 |
|------------------|----------------|
| **Priority** | High |
| **Component** | EventRsvpPage.tsx |
| **Objective** | Verify proper rendering of RSVP form |

**Test Steps:**
1. Navigate to Event RSVP page as logged-in user
2. Verify page title "Event Arrival & RSVP" is displayed
3. Verify tab navigation buttons are present (Submit New RSVP, My RSVPs)
4. Verify form fields are visible and properly labeled

**Expected Results:**
- ✅ Page loads without errors
- ✅ All form elements render correctly
- ✅ Orange theme (bg-orange-50 to bg-orange-100) applied
- ✅ Times New Roman font for headings
- ✅ No console errors

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.1.2: Form Field Labels and Required Indicators
| **Test Case ID** | FE-USER-UI-002 |
|------------------|----------------|
| **Priority** | High |

**Test Steps:**
1. Open RSVP submission form
2. Verify all required fields have red asterisk (*)
3. Check field labels match requirements

**Expected Results:**
- ✅ Event Selection: Required (*)
- ✅ Full Name: Required (*)
- ✅ Contact Number: Required (*)
- ✅ Email: Required (*)
- ✅ Number of Members: Required (*)
- ✅ Arrival Date: Required (*)
- ✅ Arrival Time: Required (*)
- ✅ Departure Date: Required (*)
- ✅ Travel Proof Upload: Required (*)
- ✅ Notes: Optional (no asterisk)

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.1.3: Responsive Design - Mobile View
| **Test Case ID** | FE-USER-UI-003 |
|------------------|----------------|
| **Priority** | High |

**Test Steps:**
1. Open RSVP form on mobile device (375px width)
2. Test on iPhone 12 Pro viewport
3. Test on Samsung Galaxy S21 viewport
4. Verify form fields stack vertically
5. Check button sizes for touch targets

**Expected Results:**
- ✅ Form is fully accessible on mobile
- ✅ No horizontal scroll
- ✅ Touch targets minimum 44x44px
- ✅ Grid switches from 2 columns to 1 column
- ✅ File upload area remains usable

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.1.4: Tab Navigation Functionality
| **Test Case ID** | FE-USER-UI-004 |
|------------------|----------------|
| **Priority** | Medium |

**Test Steps:**
1. Click "Submit New RSVP" tab
2. Verify form is displayed
3. Click "My RSVPs" tab
4. Verify "My RSVPs" view is displayed
5. Check active tab highlighting

**Expected Results:**
- ✅ Tabs switch views correctly
- ✅ Active tab has bg-orange-500 and text-white
- ✅ Inactive tab has bg-white and text-gray-700
- ✅ View changes without page reload

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 2.2 Form Validation Testing

#### Test Case 2.2.1: Required Field Validation
| **Test Case ID** | FE-USER-VAL-001 |
|------------------|-----------------|
| **Priority** | Critical |

**Test Steps:**
1. Leave all fields empty
2. Click "Submit RSVP" button
3. Observe validation messages

**Expected Results:**
- ✅ Error message: "Please fill in all required fields"
- ✅ Form submission blocked
- ✅ Red error banner with AlertCircle icon displayed
- ✅ Browser default required field validation triggers

**Test Data:** All fields empty
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.2.2: Email Format Validation
| **Test Case ID** | FE-USER-VAL-002 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. Fill all required fields
2. Enter invalid email formats:
   - `invalidemail`
   - `test@`
   - `@example.com`
   - `test..test@example.com`
3. Attempt submission

**Expected Results:**
- ✅ Browser validates email format
- ✅ Submission blocked for invalid emails
- ✅ Proper email formats accepted: `test@example.com`

**Test Data:**
```
Invalid: "invalidemail", "test@", "@example.com"
Valid: "user@ogon.com"
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.2.3: Phone Number Validation
| **Test Case ID** | FE-USER-VAL-003 |
|------------------|-----------------|
| **Priority** | Medium |

**Test Steps:**
1. Enter various phone number formats
2. Check if submission succeeds

**Test Data:**
```
Test inputs:
- "+91 9876543210" (Valid)
- "9876543210" (Valid)
- "123" (Invalid - too short)
- "abcdefghij" (Invalid - letters)
```

**Expected Results:**
- ✅ Field accepts tel input type
- ✅ Validates phone number format (if implemented)
- ✅ International formats accepted

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.2.4: Number of Members Validation
| **Test Case ID** | FE-USER-VAL-004 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. Try entering negative numbers: -5
2. Try entering zero: 0
3. Try entering decimal: 2.5
4. Try entering very large number: 99999

**Expected Results:**
- ✅ Minimum value enforced: min="1"
- ✅ Negative numbers rejected
- ✅ Decimals not allowed (integer only)
- ✅ Zero rejected

**Test Data:** -5, 0, 2.5, 99999
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.2.5: Date Validation - Arrival Before Departure
| **Test Case ID** | FE-USER-VAL-005 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. Set arrival date: 2025-01-20
2. Set departure date: 2025-01-15 (before arrival)
3. Attempt submission

**Expected Results:**
- ✅ Validation error: "Departure date must be after arrival date"
- ✅ Submission blocked
- ⚠️ **Note:** Check if this validation exists

**Test Data:**
```
Arrival: 2025-01-20
Departure: 2025-01-15
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.2.6: Past Date Validation
| **Test Case ID** | FE-USER-VAL-006 |
|------------------|-----------------|
| **Priority** | Medium |

**Test Steps:**
1. Try selecting past arrival date
2. Attempt submission

**Expected Results:**
- ✅ Warning or error for past dates
- ⚠️ **Note:** Check if min date constraint exists

**Test Data:** Arrival date: 2020-01-01
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 2.3 File Upload Testing

#### Test Case 2.3.1: Valid File Upload - Single File
| **Test Case ID** | FE-USER-FILE-001 |
|------------------|-------------------|
| **Priority** | Critical |

**Test Steps:**
1. Click file upload area
2. Select 1 PDF file (2MB)
3. Verify file appears in uploaded files list
4. Check file name and size display
5. Submit form

**Expected Results:**
- ✅ File preview shown with name and size
- ✅ FileText icon displayed
- ✅ File size in MB format: "2.00 MB"
- ✅ Remove button (X) available
- ✅ Form submits successfully

**Test Data:**
```
File: sample_ticket.pdf (2MB)
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.3.2: Valid File Upload - Multiple Files
| **Test Case ID** | FE-USER-FILE-002 |
|------------------|-------------------|
| **Priority** | High |

**Test Steps:**
1. Upload 3 files simultaneously
2. Verify all 3 files appear
3. Submit form

**Expected Results:**
- ✅ All 3 files listed
- ✅ Each file shows name and size
- ✅ Each has individual remove button
- ✅ Form submits with all files

**Test Data:**
```
Files:
- train_ticket.pdf (1.5MB)
- flight_ticket.jpg (0.8MB)
- hotel_booking.png (1.2MB)
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.3.3: File Upload - Maximum Files Limit
| **Test Case ID** | FE-USER-FILE-003 |
|------------------|-------------------|
| **Priority** | High |

**Test Steps:**
1. Upload 5 files (maximum allowed)
2. Try to upload a 6th file
3. Observe behavior

**Expected Results:**
- ✅ First 5 files upload successfully
- ✅ Error message: "Maximum 5 files allowed"
- ✅ 6th file rejected
- ✅ Error banner displayed

**Test Data:** 6 PDF files, each 1MB
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.3.4: File Upload - Size Limit Validation
| **Test Case ID** | FE-USER-FILE-004 |
|------------------|-------------------|
| **Priority** | Critical |

**Test Steps:**
1. Upload file larger than 10MB
2. Observe error message

**Expected Results:**
- ✅ Error: "Some files exceed 10MB limit"
- ✅ File rejected
- ✅ Upload does not proceed

**Test Data:**
```
File: large_document.pdf (15MB)
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.3.5: File Upload - Invalid File Type
| **Test Case ID** | FE-USER-FILE-005 |
|------------------|-------------------|
| **Priority** | Critical |

**Test Steps:**
1. Try uploading invalid file types:
   - .exe file
   - .zip file
   - .docx file
   - .txt file
2. Observe error

**Expected Results:**
- ✅ Error: "Only JPEG, PNG, WEBP, and PDF files are allowed"
- ✅ Files rejected
- ✅ Upload blocked

**Test Data:**
```
Files:
- virus.exe
- archive.zip
- document.docx
- notes.txt
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.3.6: File Upload - Valid Image Formats
| **Test Case ID** | FE-USER-FILE-006 |
|------------------|-------------------|
| **Priority** | High |

**Test Steps:**
1. Upload JPEG image
2. Upload PNG image
3. Upload WEBP image
4. Verify all accepted

**Expected Results:**
- ✅ All image formats accepted
- ✅ Preview shown for each
- ✅ Submission successful

**Test Data:**
```
Files:
- ticket.jpeg (2MB)
- boarding_pass.png (1.5MB)
- confirmation.webp (0.9MB)
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.3.7: File Upload - Remove File
| **Test Case ID** | FE-USER-FILE-007 |
|------------------|-------------------|
| **Priority** | Medium |

**Test Steps:**
1. Upload 3 files
2. Click remove (X) button on 2nd file
3. Verify file removed from list
4. Submit form with remaining files

**Expected Results:**
- ✅ File removed from list
- ✅ Remaining files intact
- ✅ Form submits with 2 files only

**Test Data:** 3 PDF files
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.3.8: File Upload - No Files Uploaded
| **Test Case ID** | FE-USER-FILE-008 |
|------------------|-------------------|
| **Priority** | Critical |

**Test Steps:**
1. Fill all fields except file upload
2. Submit form without uploading files

**Expected Results:**
- ✅ Error: "Please upload at least one travel proof document"
- ✅ Submission blocked

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 2.4 Form Submission Testing

#### Test Case 2.4.1: Successful RSVP Submission
| **Test Case ID** | FE-USER-SUB-001 |
|------------------|-----------------|
| **Priority** | Critical |

**Test Steps:**
1. Fill all required fields with valid data
2. Upload 1 PDF file (train ticket)
3. Click "Submit RSVP" button
4. Wait for response

**Expected Results:**
- ✅ Loading spinner appears during submission
- ✅ "Submitting..." text shown
- ✅ Success page displayed
- ✅ Green checkmark icon (Check) shown
- ✅ Success message: "RSVP Submitted Successfully!"
- ✅ Reference number displayed (format: RSVP-2025-XXXX)
- ✅ "View My RSVPs" and "Submit Another RSVP" buttons available

**Test Data:**
```json
{
  "full_name": "John Doe",
  "contact_number": "+91 9876543210",
  "email": "john.doe@example.com",
  "event_id": "<valid-event-id>",
  "number_of_members": 3,
  "arrival_date": "2025-01-14",
  "arrival_time": "10:00",
  "departure_date": "2025-01-16",
  "notes": "Arriving from Mumbai",
  "file": "train_ticket.pdf"
}
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.4.2: Form Submission - Authentication Required
| **Test Case ID** | FE-USER-SUB-002 |
|------------------|-----------------|
| **Priority** | Critical |

**Test Steps:**
1. Clear localStorage (remove token)
2. Fill form with valid data
3. Submit form

**Expected Results:**
- ✅ Error: "Please login to submit RSVP"
- ✅ Submission blocked
- ✅ User redirected to login (optional)

**Test Data:** Valid form data, no auth token
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.4.3: Form Submission - Network Error Handling
| **Test Case ID** | FE-USER-SUB-003 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. Disconnect internet
2. Fill and submit form
3. Observe error handling

**Expected Results:**
- ✅ Error message displayed
- ✅ Loading state cleared
- ✅ Form data preserved (not lost)
- ✅ User can retry submission

**Test Data:** Valid form data
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.4.4: Form Submission - Backend Validation Error
| **Test Case ID** | FE-USER-SUB-004 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. Submit RSVP with invalid event_id
2. Observe error handling

**Expected Results:**
- ✅ Backend error message displayed
- ✅ Error: "Event not found or inactive"
- ✅ Form not reset (user can correct)

**Test Data:** Invalid event_id
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.4.5: Form Reset After Successful Submission
| **Test Case ID** | FE-USER-SUB-005 |
|------------------|-----------------|
| **Priority** | Medium |

**Test Steps:**
1. Submit RSVP successfully
2. Click "Submit Another RSVP"
3. Verify form state

**Expected Results:**
- ✅ Form completely reset
- ✅ All fields empty
- ✅ Uploaded files cleared
- ✅ No error messages
- ✅ Success modal closed

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 2.5 Success Page Testing

#### Test Case 2.5.1: Success Page Display
| **Test Case ID** | FE-USER-SUCCESS-001 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Submit RSVP successfully
2. Verify success page elements

**Expected Results:**
- ✅ Green checkmark icon (w-20 h-20)
- ✅ Heading: "RSVP Submitted Successfully!"
- ✅ Message: "Your arrival request has been submitted..."
- ✅ Reference number in orange box
- ✅ Reference format: RSVP-2025-XXXX
- ✅ Save reminder text

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.5.2: View My RSVPs Button
| **Test Case ID** | FE-USER-SUCCESS-002 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. On success page, click "View My RSVPs"
2. Verify navigation

**Expected Results:**
- ✅ Switches to "My RSVPs" tab
- ✅ Success page hidden
- ✅ "My RSVPs" placeholder shown

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 2.6 My RSVPs View Testing

#### Test Case 2.6.1: My RSVPs Placeholder
| **Test Case ID** | FE-USER-MYRSVP-001 |
|------------------|---------------------|
| **Priority** | Low |

**Test Steps:**
1. Click "My RSVPs" tab
2. Verify placeholder content

**Expected Results:**
- ✅ Users icon displayed
- ✅ Heading: "My RSVPs"
- ✅ Description text shown
- ✅ Placeholder: "This page will show all your submitted RSVPs..."

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 2.7 Error Handling Testing

#### Test Case 2.7.1: Error Banner Display
| **Test Case ID** | FE-USER-ERR-001 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. Trigger validation error
2. Verify error banner

**Expected Results:**
- ✅ Red background (bg-red-50)
- ✅ Red left border (border-red-500)
- ✅ AlertCircle icon
- ✅ "Error" heading
- ✅ Error message text

**Test Data:** Any validation error
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.7.2: Error Message Clearing
| **Test Case ID** | FE-USER-ERR-002 |
|------------------|-----------------|
| **Priority** | Medium |

**Test Steps:**
1. Trigger file upload error
2. Upload valid file
3. Verify error cleared

**Expected Results:**
- ✅ Error banner disappears
- ✅ Error state reset

**Test Data:** Invalid then valid file
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 2.8 Cross-Browser Testing

#### Test Case 2.8.1: Chrome Browser Compatibility
| **Test Case ID** | FE-USER-BROWSER-001 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Test on Chrome (latest version)
2. Submit complete RSVP workflow

**Expected Results:**
- ✅ All features work correctly
- ✅ UI renders properly
- ✅ No console errors

**Test Data:** Standard test data
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.8.2: Firefox Browser Compatibility
| **Test Case ID** | FE-USER-BROWSER-002 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Test on Firefox (latest version)
2. Submit complete RSVP workflow

**Expected Results:**
- ✅ All features work correctly
- ✅ UI renders properly
- ✅ File upload works

**Test Data:** Standard test data
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.8.3: Safari Browser Compatibility
| **Test Case ID** | FE-USER-BROWSER-003 |
|------------------|---------------------|
| **Priority** | Medium |

**Test Steps:**
1. Test on Safari (latest version)
2. Submit complete RSVP workflow

**Expected Results:**
- ✅ All features work correctly
- ✅ Date/time pickers work
- ✅ File upload works

**Test Data:** Standard test data
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 2.8.4: Edge Browser Compatibility
| **Test Case ID** | FE-USER-BROWSER-004 |
|------------------|---------------------|
| **Priority** | Medium |

**Test Steps:**
1. Test on Edge (latest version)
2. Submit complete RSVP workflow

**Expected Results:**
- ✅ All features work correctly
- ✅ No rendering issues

**Test Data:** Standard test data
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

## 3. FRONTEND TESTING - ADMIN PANEL

### 3.1 Admin Dashboard UI Testing

#### Test Case 3.1.1: Admin RSVP List Page Layout
| **Test Case ID** | FE-ADMIN-UI-001 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. Login as admin
2. Navigate to Event RSVPs page
3. Verify all UI elements

**Expected Results:**
- ✅ Page title: "Event RSVP Management"
- ✅ Statistics cards displayed (3 events)
- ✅ Filter section visible
- ✅ Table with RSVPs shown
- ✅ Pagination controls visible

**Test Data:** Admin credentials
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.1.2: Statistics Cards Display
| **Test Case ID** | FE-ADMIN-UI-002 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. View statistics cards
2. Verify data displayed for each event

**Expected Results:**
- ✅ Event name shown
- ✅ Event date formatted correctly
- ✅ Total RSVPs count
- ✅ Total attendees count
- ✅ Pending count (yellow)
- ✅ Approved count (green)
- ✅ Calendar icon displayed

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.1.3: RSVP Table Columns
| **Test Case ID** | FE-ADMIN-UI-003 |
|------------------|-----------------|
| **Priority** | High |

**Test Steps:**
1. View RSVP table
2. Verify column headers

**Expected Results:**
- ✅ Reference column
- ✅ Name column
- ✅ Event column
- ✅ Members column
- ✅ Status column
- ✅ Submitted column
- ✅ Actions column
- ✅ Headers in uppercase gray text

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 3.2 Filter and Search Testing

#### Test Case 3.2.1: Search by Name
| **Test Case ID** | FE-ADMIN-FILTER-001 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Enter "John" in search box
2. Verify filtered results

**Expected Results:**
- ✅ Only RSVPs with "John" in name displayed
- ✅ Real-time filtering (no submit button)
- ✅ Case-insensitive search
- ✅ Other RSVPs hidden

**Test Data:**
```
Search: "John"
Expected: John Doe, John Smith
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.2.2: Search by Reference Number
| **Test Case ID** | FE-ADMIN-FILTER-002 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Enter "RSVP-2025-0001" in search
2. Verify results

**Expected Results:**
- ✅ Only matching reference shown
- ✅ Partial match works (e.g., "0001")

**Test Data:**
```
Search: "RSVP-2025-0001"
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.2.3: Search by Email
| **Test Case ID** | FE-ADMIN-FILTER-003 |
|------------------|---------------------|
| **Priority** | Medium |

**Test Steps:**
1. Enter email in search
2. Verify results

**Expected Results:**
- ✅ RSVPs with matching email shown
- ✅ Partial email match works

**Test Data:**
```
Search: "john.doe@example.com"
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.2.4: Filter by Status - Pending
| **Test Case ID** | FE-ADMIN-FILTER-004 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Select "Pending" from status filter dropdown
2. Verify results

**Expected Results:**
- ✅ Only pending RSVPs shown
- ✅ API called with status=pending
- ✅ Table updates
- ✅ Pagination recalculated

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.2.5: Filter by Status - Approved
| **Test Case ID** | FE-ADMIN-FILTER-005 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Select "Approved" from status dropdown
2. Verify results

**Expected Results:**
- ✅ Only approved RSVPs shown
- ✅ Green status badges visible

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.2.6: Filter by Status - Rejected
| **Test Case ID** | FE-ADMIN-FILTER-006 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Select "Rejected" from status dropdown
2. Verify results

**Expected Results:**
- ✅ Only rejected RSVPs shown
- ✅ Red status badges visible

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.2.7: Filter by Event
| **Test Case ID** | FE-ADMIN-FILTER-007 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Select specific event from event filter
2. Verify results

**Expected Results:**
- ✅ Only RSVPs for selected event shown
- ✅ Statistics update accordingly
- ✅ API called with event_id parameter

**Test Data:** Event: "Annual Function - January 2025"
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.2.8: Combined Filters
| **Test Case ID** | FE-ADMIN-FILTER-008 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Set status filter: "Pending"
2. Set event filter: "January 2025"
3. Enter search: "John"
4. Verify results

**Expected Results:**
- ✅ All filters applied together (AND logic)
- ✅ Only RSVPs matching all criteria shown
- ✅ API called with multiple parameters

**Test Data:**
```
Status: pending
Event: January 2025
Search: John
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.2.9: Clear Filters
| **Test Case ID** | FE-ADMIN-FILTER-009 |
|------------------|---------------------|
| **Priority** | Medium |

**Test Steps:**
1. Apply filters
2. Change all dropdowns to "All"
3. Clear search box
4. Verify all RSVPs shown

**Expected Results:**
- ✅ All RSVPs displayed
- ✅ Table shows full dataset

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 3.3 Pagination Testing

#### Test Case 3.3.1: Pagination Controls Display
| **Test Case ID** | FE-ADMIN-PAGE-001 |
|------------------|-------------------|
| **Priority** | High |

**Test Steps:**
1. View RSVP list with >10 RSVPs
2. Check pagination controls

**Expected Results:**
- ✅ "Previous" button visible
- ✅ "Next" button visible
- ✅ Page indicator: "Page X of Y"
- ✅ First page: Previous disabled
- ✅ Last page: Next disabled

**Test Data:** 25 RSVPs (3 pages)
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.3.2: Next Page Navigation
| **Test Case ID** | FE-ADMIN-PAGE-002 |
|------------------|-------------------|
| **Priority** | High |

**Test Steps:**
1. On page 1, click "Next"
2. Verify page 2 loads
3. Check data changes

**Expected Results:**
- ✅ Page number updates to 2
- ✅ Different RSVPs displayed
- ✅ API called with page=2
- ✅ Previous button enabled

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.3.3: Previous Page Navigation
| **Test Case ID** | FE-ADMIN-PAGE-003 |
|------------------|-------------------|
| **Priority** | High |

**Test Steps:**
1. Navigate to page 2
2. Click "Previous"
3. Verify page 1 loads

**Expected Results:**
- ✅ Page number updates to 1
- ✅ Original RSVPs shown
- ✅ Previous button disabled on page 1

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.3.4: Pagination with Filters
| **Test Case ID** | FE-ADMIN-PAGE-004 |
|------------------|-------------------|
| **Priority** | High |

**Test Steps:**
1. Apply status filter: "Pending"
2. Navigate through pages
3. Verify filter maintained

**Expected Results:**
- ✅ Filter preserved across pages
- ✅ Only pending RSVPs on all pages
- ✅ Total pages recalculated based on filtered count

**Test Data:** Status: pending
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 3.4 RSVP Detail Modal Testing

#### Test Case 3.4.1: Open Detail Modal
| **Test Case ID** | FE-ADMIN-DETAIL-001 |
|------------------|---------------------|
| **Priority** | Critical |

**Test Steps:**
1. Click "View" button on any RSVP
2. Verify modal opens

**Expected Results:**
- ✅ Modal overlay appears (bg-black bg-opacity-50)
- ✅ Modal centered on screen
- ✅ Modal scrollable (max-h-90vh)
- ✅ Close button (×) visible
- ✅ Modal header shows reference number

**Test Data:** Any RSVP
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.2: Detail Modal - Personal Information Section
| **Test Case ID** | FE-ADMIN-DETAIL-002 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Open RSVP detail modal
2. Verify personal information section

**Expected Results:**
- ✅ Section heading: "Personal Information"
- ✅ Full Name displayed
- ✅ Contact Number displayed
- ✅ Email displayed
- ✅ Number of Members displayed
- ✅ Grid layout (2 columns)

**Test Data:** John Doe RSVP
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.3: Detail Modal - Event Information Section
| **Test Case ID** | FE-ADMIN-DETAIL-003 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Verify event information section in modal

**Expected Results:**
- ✅ Section heading: "Event Information"
- ✅ Event Name displayed
- ✅ Event Date formatted
- ✅ Location displayed

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.4: Detail Modal - Travel Information Section
| **Test Case ID** | FE-ADMIN-DETAIL-004 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Verify travel information section

**Expected Results:**
- ✅ Section heading: "Travel Information"
- ✅ Arrival Date & Time displayed
- ✅ Departure Date displayed
- ✅ Date formatting correct

**Test Data:**
```
Arrival: 14 Jan 2025 at 10:00
Departure: 16 Jan 2025
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.5: Detail Modal - Travel Documents Section
| **Test Case ID** | FE-ADMIN-DETAIL-005 |
|------------------|---------------------|
| **Priority** | Critical |

**Test Steps:**
1. Open RSVP with uploaded documents
2. Verify documents section

**Expected Results:**
- ✅ Section heading: "Travel Documents"
- ✅ Each document listed as link
- ✅ FileText icon shown
- ✅ Filename displayed
- ✅ Links open in new tab (target="_blank")
- ✅ Correct URL: http://localhost:3001/public/rsvp-documents/...

**Test Data:** RSVP with 2 PDF files
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.6: Detail Modal - Status Badge
| **Test Case ID** | FE-ADMIN-DETAIL-006 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Open RSVPs with different statuses
2. Verify status badge colors

**Expected Results:**
| Status | Color | Icon |
|--------|-------|------|
| Pending | Yellow (bg-yellow-100) | Clock |
| Approved | Green (bg-green-100) | CheckCircle |
| Rejected | Red (bg-red-100) | XCircle |
| Info Requested | Blue (bg-blue-100) | AlertCircle |

**Test Data:** RSVPs with all statuses
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.7: Detail Modal - Admin Note Input
| **Test Case ID** | FE-ADMIN-DETAIL-007 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Open pending RSVP detail
2. Verify admin note textarea

**Expected Results:**
- ✅ Label: "Admin Note"
- ✅ Textarea with 4 rows
- ✅ Placeholder text shown
- ✅ Editable
- ✅ If RSVP has existing admin note, pre-filled

**Test Data:** Pending RSVP
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.8: Detail Modal - Action Buttons for Pending RSVP
| **Test Case ID** | FE-ADMIN-DETAIL-008 |
|------------------|---------------------|
| **Priority** | Critical |

**Test Steps:**
1. Open pending RSVP
2. Verify action buttons

**Expected Results:**
- ✅ Three buttons displayed:
  - "Approve" (green, CheckCircle icon)
  - "Reject" (red, XCircle icon)
  - "Request Info" (blue, Mail icon)
- ✅ All buttons enabled
- ✅ Equal width (flex-1)

**Test Data:** Pending RSVP
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.9: Detail Modal - No Actions for Approved RSVP
| **Test Case ID** | FE-ADMIN-DETAIL-009 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Open approved RSVP
2. Verify no action buttons

**Expected Results:**
- ✅ No action buttons shown
- ✅ Gray box displayed
- ✅ Message: "This RSVP has been approved and cannot be modified"
- ✅ Admin note displayed if exists

**Test Data:** Approved RSVP
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.10: Detail Modal - Audit Trail Section
| **Test Case ID** | FE-ADMIN-DETAIL-010 |
|------------------|---------------------|
| **Priority** | Medium |

**Test Steps:**
1. Open RSVP with history
2. Verify audit trail

**Expected Results:**
- ✅ Section heading: "Audit Trail"
- ✅ Timeline view with orange dots
- ✅ Each entry shows:
  - Action name
  - Performed by (name)
  - Status transition
  - Comment (if any)
  - Timestamp
- ✅ Entries sorted by date (newest first)

**Test Data:** RSVP with multiple actions
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.4.11: Detail Modal - Close Modal
| **Test Case ID** | FE-ADMIN-DETAIL-011 |
|------------------|---------------------|
| **Priority** | Medium |

**Test Steps:**
1. Open modal
2. Click × button
3. Verify modal closes

**Expected Results:**
- ✅ Modal closes
- ✅ Overlay removed
- ✅ Background page interactive

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 3.5 Admin Actions Testing

#### Test Case 3.5.1: Approve RSVP - With Admin Note
| **Test Case ID** | FE-ADMIN-ACTION-001 |
|------------------|---------------------|
| **Priority** | Critical |

**Test Steps:**
1. Open pending RSVP
2. Enter admin note: "Approved. Welcome!"
3. Click "Approve" button
4. Verify success

**Expected Results:**
- ✅ Action loading state shown
- ✅ Alert: "RSVP approved successfully!"
- ✅ Modal closes
- ✅ RSVP list refreshed
- ✅ Status changed to "Approved" (green badge)
- ✅ Statistics updated

**Test Data:**
```
Admin Note: "Approved. Welcome!"
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.5.2: Approve RSVP - Without Admin Note
| **Test Case ID** | FE-ADMIN-ACTION-002 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Open pending RSVP
2. Leave admin note empty
3. Click "Approve"

**Expected Results:**
- ✅ Approval succeeds
- ✅ Default note used: "Approved"

**Test Data:** Empty admin note
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.5.3: Reject RSVP - With Reason
| **Test Case ID** | FE-ADMIN-ACTION-003 |
|------------------|---------------------|
| **Priority** | Critical |

**Test Steps:**
1. Open pending RSVP
2. Enter admin note: "Registration period ended"
3. Click "Reject"
4. Verify success

**Expected Results:**
- ✅ Alert: "RSVP rejected successfully!"
- ✅ Modal closes
- ✅ RSVP list refreshed
- ✅ Status changed to "Rejected" (red badge)
- ✅ Statistics updated

**Test Data:**
```
Admin Note: "Registration period ended"
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.5.4: Reject RSVP - Without Reason (Validation)
| **Test Case ID** | FE-ADMIN-ACTION-004 |
|------------------|---------------------|
| **Priority** | Critical |

**Test Steps:**
1. Open pending RSVP
2. Leave admin note empty
3. Click "Reject"

**Expected Results:**
- ✅ Alert: "Please provide a reason for rejection"
- ✅ Action blocked
- ✅ Modal remains open
- ✅ RSVP status unchanged

**Test Data:** Empty admin note
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.5.5: Request Info - With Message
| **Test Case ID** | FE-ADMIN-ACTION-005 |
|------------------|---------------------|
| **Priority** | Critical |

**Test Steps:**
1. Open pending RSVP
2. Enter admin note: "Please upload clearer train ticket"
3. Click "Request Info"
4. Verify success

**Expected Results:**
- ✅ Alert: "Information request sent successfully!"
- ✅ Modal closes
- ✅ Status changed to "Info Requested" (blue badge)
- ✅ Statistics updated

**Test Data:**
```
Admin Note: "Please upload clearer train ticket"
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.5.6: Request Info - Without Message (Validation)
| **Test Case ID** | FE-ADMIN-ACTION-006 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Open pending RSVP
2. Leave admin note empty
3. Click "Request Info"

**Expected Results:**
- ✅ Alert: "Please provide details about what information is needed"
- ✅ Action blocked

**Test Data:** Empty admin note
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.5.7: Action on Info Requested RSVP
| **Test Case ID** | FE-ADMIN-ACTION-007 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Open RSVP with status "Info Requested"
2. Verify action buttons available

**Expected Results:**
- ✅ All 3 action buttons shown
- ✅ Can approve, reject, or request more info
- ✅ Actions work correctly

**Test Data:** Info Requested RSVP
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.5.8: Action Error Handling
| **Test Case ID** | FE-ADMIN-ACTION-008 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Disconnect internet
2. Try to approve RSVP
3. Observe error handling

**Expected Results:**
- ✅ Error alert shown
- ✅ Loading state cleared
- ✅ Modal remains open
- ✅ Can retry action

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 3.6 Export CSV Testing

#### Test Case 3.6.1: Export All RSVPs
| **Test Case ID** | FE-ADMIN-EXPORT-001 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Click "Export CSV" button
2. Wait for download
3. Open CSV file

**Expected Results:**
- ✅ File downloads successfully
- ✅ Filename format: rsvps-YYYY-MM-DD.csv
- ✅ All RSVPs included
- ✅ CSV has headers:
  - reference_number, full_name, contact_number, email, event_name, number_of_members, arrival_date, arrival_time, departure_date, status, submitted_at, admin_note
- ✅ Data formatted correctly

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.6.2: Export Filtered RSVPs
| **Test Case ID** | FE-ADMIN-EXPORT-002 |
|------------------|---------------------|
| **Priority** | High |

**Test Steps:**
1. Apply filter: Status = "Approved"
2. Click "Export CSV"
3. Verify CSV content

**Expected Results:**
- ✅ Only approved RSVPs in CSV
- ✅ Filter reflected in export

**Test Data:** Status: approved
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.6.3: Export Empty Result
| **Test Case ID** | FE-ADMIN-EXPORT-003 |
|------------------|---------------------|
| **Priority** | Medium |

**Test Steps:**
1. Apply filter with no matching RSVPs
2. Click "Export CSV"
3. Observe behavior

**Expected Results:**
- ✅ Empty CSV or error message
- ✅ Headers still present

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 3.7 Admin Panel - Loading States

#### Test Case 3.7.1: Initial Page Load
| **Test Case ID** | FE-ADMIN-LOAD-001 |
|------------------|-------------------|
| **Priority** | Medium |

**Test Steps:**
1. Navigate to admin RSVP page
2. Observe loading state

**Expected Results:**
- ✅ Loading spinner displayed
- ✅ Spinner centered (h-12 w-12)
- ✅ Orange spinner (border-orange-500)
- ✅ Data loads after API response

**Test Data:** N/A
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 3.7.2: Empty State
| **Test Case ID** | FE-ADMIN-LOAD-002 |
|------------------|-------------------|
| **Priority** | Medium |

**Test Steps:**
1. View page with no RSVPs
2. Verify empty state

**Expected Results:**
- ✅ Users icon (w-16 h-16 gray)
- ✅ Message: "No RSVPs found"

**Test Data:** Empty database
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

## 4. BACKEND API TESTING

### 4.1 Event Endpoints

#### Test Case 4.1.1: GET /api/events - Get Active Events
| **Test Case ID** | BE-API-EVENT-001 |
|------------------|------------------|
| **Priority** | Critical |
| **Endpoint** | `GET /api/events` |
| **Authentication** | Not required |

**Request:**
```http
GET /api/events HTTP/1.1
Host: localhost:3001
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "event_name": "Annual Function - January 2025",
      "event_code": "AF-JAN-2025",
      "event_date": "2025-01-15",
      "event_location": "Chennai, Tamil Nadu",
      "description": "...",
      "registration_start_date": "2024-12-01T00:00:00.000Z",
      "registration_end_date": "2025-01-10T23:59:59.000Z",
      "max_attendees": 500
    }
  ]
}
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Only active events returned (is_active = true)
- ✅ Only events within registration period
- ✅ Sorted by event_date ASC
- ✅ No authentication required

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.1.2: GET /api/events - No Active Events
| **Test Case ID** | BE-API-EVENT-002 |
|------------------|------------------|
| **Priority** | Medium |

**Pre-condition:** All events inactive or registration closed

**Expected Response:**
```json
{
  "success": true,
  "data": []
}
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Empty array returned
- ✅ No errors

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 4.2 RSVP Submission Endpoints

#### Test Case 4.2.1: POST /api/rsvp - Successful Submission
| **Test Case ID** | BE-API-RSVP-001 |
|------------------|-----------------|
| **Priority** | Critical |
| **Endpoint** | `POST /api/rsvp` |
| **Authentication** | Required (User) |

**Request:**
```http
POST /api/rsvp HTTP/1.1
Host: localhost:3001
Authorization: Bearer <valid-token>
Content-Type: multipart/form-data

{
  "full_name": "John Doe",
  "contact_number": "+91 9876543210",
  "email": "john.doe@example.com",
  "event_id": "valid-event-uuid",
  "number_of_members": 3,
  "arrival_date": "2025-01-14",
  "arrival_time": "10:00",
  "departure_date": "2025-01-16",
  "notes": "Arriving from Mumbai",
  "travel_proofs": [<file1>, <file2>]
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "RSVP submitted successfully",
  "data": {
    "reference_number": "RSVP-2025-0001",
    "status": "pending",
    "rsvp": {
      "id": "uuid",
      "user_id": "uuid",
      "full_name": "John Doe",
      ...
    }
  }
}
```

**Database Validations:**
- ✅ New record in `event_rsvps` table
- ✅ Status = 'pending'
- ✅ Reference number generated (format: RSVP-YYYY-XXXX)
- ✅ Files saved in `/public/rsvp-documents/`
- ✅ Audit log entry created (action: 'submitted')
- ✅ Notification created for user

**Acceptance Criteria:**
- ✅ Status Code: 201
- ✅ Transaction committed successfully
- ✅ Files uploaded to correct directory
- ✅ Unique reference number generated

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.2.2: POST /api/rsvp - Missing Required Fields
| **Test Case ID** | BE-API-RSVP-002 |
|------------------|-----------------|
| **Priority** | High |

**Request:**
```http
POST /api/rsvp
Authorization: Bearer <valid-token>
Content-Type: application/json

{
  "full_name": "John Doe",
  "email": "john.doe@example.com"
  // Missing other required fields
}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Missing required fields"
}
```

**Acceptance Criteria:**
- ✅ Status Code: 400
- ✅ Transaction rolled back
- ✅ No database entry created
- ✅ Error message clear

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.2.3: POST /api/rsvp - Invalid Event ID
| **Test Case ID** | BE-API-RSVP-003 |
|------------------|-----------------|
| **Priority** | High |

**Request:**
```json
{
  "event_id": "non-existent-uuid",
  // ... other valid fields
}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Event not found or inactive"
}
```

**Acceptance Criteria:**
- ✅ Status Code: 404
- ✅ Transaction rolled back
- ✅ No RSVP created

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.2.4: POST /api/rsvp - Unauthenticated Request
| **Test Case ID** | BE-API-RSVP-004 |
|------------------|-----------------|
| **Priority** | Critical |

**Request:**
```http
POST /api/rsvp
Content-Type: multipart/form-data
// No Authorization header
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Unauthorized" // or similar
}
```

**Acceptance Criteria:**
- ✅ Status Code: 401
- ✅ No database access
- ✅ Request rejected by middleware

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.2.5: POST /api/rsvp - File Upload Validation
| **Test Case ID** | BE-API-RSVP-005 |
|------------------|-----------------|
| **Priority** | Critical |

**Test Scenarios:**

**A. Invalid File Type (.exe)**
```
File: malware.exe
Expected: 400 Bad Request
Error: "Invalid file type. Only JPEG, PNG, WEBP, and PDF are allowed."
```

**B. File Too Large (15MB)**
```
File: large.pdf (15MB)
Expected: 400 Bad Request
Error: File size exceeds limit
```

**C. More than 5 Files**
```
Files: 6 PDFs
Expected: 400 Bad Request or first 5 accepted
```

**D. Valid Files**
```
Files: ticket.pdf (2MB), booking.jpg (1MB)
Expected: 201 Created
```

**Acceptance Criteria:**
- ✅ Only allowed MIME types accepted
- ✅ File size limit enforced (10MB)
- ✅ Maximum 5 files enforced
- ✅ Files saved with unique names
- ✅ Original filenames stored

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.2.6: POST /api/rsvp - SQL Injection Attempt
| **Test Case ID** | BE-API-RSVP-006 |
|------------------|-----------------|
| **Priority** | Critical |
| **Type** | Security Test |

**Request:**
```json
{
  "full_name": "'; DROP TABLE event_rsvps; --",
  "contact_number": "+91 9876543210",
  "email": "test@example.com",
  ...
}
```

**Expected Behavior:**
- ✅ Input sanitized
- ✅ Parameterized query used
- ✅ No SQL injection executed
- ✅ RSVP created with literal string as name

**Acceptance Criteria:**
- ✅ Database tables intact
- ✅ No error from malicious input
- ✅ Input stored safely

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 4.3 User RSVP Management Endpoints

#### Test Case 4.3.1: GET /api/rsvp/my-rsvps - Get User's RSVPs
| **Test Case ID** | BE-API-MYRSVP-001 |
|------------------|-------------------|
| **Priority** | High |
| **Endpoint** | `GET /api/rsvp/my-rsvps` |
| **Authentication** | Required (User) |

**Request:**
```http
GET /api/rsvp/my-rsvps HTTP/1.1
Authorization: Bearer <valid-user-token>
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "reference_number": "RSVP-2025-0001",
      "event_name": "Annual Function - January 2025",
      "event_date": "2025-01-15",
      "status": "pending",
      "full_name": "John Doe",
      "submitted_at": "2024-12-15T10:30:00.000Z",
      ...
    }
  ]
}
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Only current user's RSVPs returned
- ✅ Joined with events table
- ✅ Sorted by submitted_at DESC
- ✅ All RSVP statuses included

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.3.2: GET /api/rsvp/my-rsvps - User with No RSVPs
| **Test Case ID** | BE-API-MYRSVP-002 |
|------------------|-------------------|
| **Priority** | Medium |

**Expected Response:**
```json
{
  "success": true,
  "data": []
}
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Empty array
- ✅ No errors

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.3.3: GET /api/rsvp/:id - Get RSVP by ID (Own RSVP)
| **Test Case ID** | BE-API-GETRSVP-001 |
|------------------|---------------------|
| **Priority** | High |

**Request:**
```http
GET /api/rsvp/<own-rsvp-id>
Authorization: Bearer <user-token>
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "reference_number": "RSVP-2025-0001",
    "full_name": "John Doe",
    "event_name": "Annual Function - January 2025",
    "travel_proof_urls": ["/public/rsvp-documents/file1.pdf"],
    ...
  }
}
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Complete RSVP details returned
- ✅ Includes event information

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.3.4: GET /api/rsvp/:id - Unauthorized Access (Other User's RSVP)
| **Test Case ID** | BE-API-GETRSVP-002 |
|------------------|---------------------|
| **Priority** | Critical |
| **Type** | Security Test |

**Request:**
```http
GET /api/rsvp/<another-user-rsvp-id>
Authorization: Bearer <user-token>
```

**Expected Response:**
```json
{
  "success": false,
  "message": "RSVP not found"
}
```

**Acceptance Criteria:**
- ✅ Status Code: 404
- ✅ Access denied
- ✅ No data leaked
- ✅ Authorization check performed

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.3.5: PUT /api/rsvp/:id - Edit Pending RSVP
| **Test Case ID** | BE-API-EDIT-001 |
|------------------|-----------------|
| **Priority** | High |

**Request:**
```http
PUT /api/rsvp/<rsvp-id>
Authorization: Bearer <user-token>
Content-Type: application/json

{
  "full_name": "John Updated Doe",
  "number_of_members": 4,
  "notes": "Updated notes"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "RSVP updated successfully",
  "data": { /* updated RSVP */ }
}
```

**Database Validations:**
- ✅ RSVP record updated
- ✅ updated_at timestamp changed
- ✅ Audit log entry created (action: 'edited')

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Only specified fields updated
- ✅ Other fields unchanged

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.3.6: PUT /api/rsvp/:id - Edit Approved RSVP (Should Fail)
| **Test Case ID** | BE-API-EDIT-002 |
|------------------|-----------------|
| **Priority** | High |

**Pre-condition:** RSVP status = 'approved'

**Expected Response:**
```json
{
  "success": false,
  "message": "Can only edit RSVP with pending status"
}
```

**Acceptance Criteria:**
- ✅ Status Code: 400
- ✅ Edit rejected
- ✅ No database changes

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.3.7: DELETE /api/rsvp/:id/withdraw - Withdraw Pending RSVP
| **Test Case ID** | BE-API-WITHDRAW-001 |
|------------------|---------------------|
| **Priority** | High |

**Request:**
```http
DELETE /api/rsvp/<rsvp-id>/withdraw
Authorization: Bearer <user-token>
```

**Expected Response:**
```json
{
  "success": true,
  "message": "RSVP withdrawn successfully"
}
```

**Database Validations:**
- ✅ Status changed to 'withdrawn'
- ✅ updated_at timestamp changed
- ✅ Audit log entry created
- ✅ RSVP record NOT deleted (soft withdraw)

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Status = 'withdrawn'

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.3.8: DELETE /api/rsvp/:id/withdraw - Withdraw Approved RSVP (Should Fail)
| **Test Case ID** | BE-API-WITHDRAW-002 |
|------------------|---------------------|
| **Priority** | High |

**Pre-condition:** RSVP status = 'approved'

**Expected Response:**
```json
{
  "success": false,
  "message": "Can only withdraw RSVP with pending status"
}
```

**Acceptance Criteria:**
- ✅ Status Code: 400
- ✅ Withdrawal rejected

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 4.4 Admin Endpoints

#### Test Case 4.4.1: GET /api/admin/rsvp - Get All RSVPs (Admin)
| **Test Case ID** | BE-API-ADMIN-001 |
|------------------|------------------|
| **Priority** | Critical |
| **Endpoint** | `GET /api/admin/rsvp` |
| **Authentication** | Required (Admin) |

**Request:**
```http
GET /api/admin/rsvp?page=1&limit=20
Authorization: Bearer <admin-token>
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "reference_number": "RSVP-2025-0001",
      "full_name": "John Doe",
      "event_name": "Annual Function - January 2025",
      ...
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalCount": 150,
    "totalPages": 8
  }
}
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ All RSVPs returned (not just own)
- ✅ Pagination working
- ✅ Includes total count

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.2: GET /api/admin/rsvp - Filter by Status
| **Test Case ID** | BE-API-ADMIN-002 |
|------------------|------------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp?status=pending
Authorization: Bearer <admin-token>
```

**Expected Response:**
- ✅ Only RSVPs with status='pending'
- ✅ Other statuses excluded

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.3: GET /api/admin/rsvp - Filter by Event
| **Test Case ID** | BE-API-ADMIN-003 |
|------------------|------------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp?event_id=<event-uuid>
```

**Expected Response:**
- ✅ Only RSVPs for specified event
- ✅ Correct filtering applied

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.4: GET /api/admin/rsvp - Search by Name
| **Test Case ID** | BE-API-ADMIN-004 |
|------------------|------------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp?search=John
```

**Expected Response:**
- ✅ RSVPs with "John" in full_name
- ✅ Case-insensitive search (ILIKE)
- ✅ Partial match works

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.5: GET /api/admin/rsvp - Search by Reference Number
| **Test Case ID** | BE-API-ADMIN-005 |
|------------------|------------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp?search=RSVP-2025-0001
```

**Expected Response:**
- ✅ Exact match returned
- ✅ Partial reference search works

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.6: GET /api/admin/rsvp - Combined Filters
| **Test Case ID** | BE-API-ADMIN-006 |
|------------------|------------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp?status=pending&event_id=<uuid>&search=John&page=1&limit=10
```

**Expected Response:**
- ✅ All filters applied (AND logic)
- ✅ Correct results returned
- ✅ Pagination works with filters

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.7: GET /api/admin/rsvp - Non-Admin Access (Should Fail)
| **Test Case ID** | BE-API-ADMIN-007 |
|------------------|------------------|
| **Priority** | Critical |
| **Type** | Security Test |

**Request:**
```http
GET /api/admin/rsvp
Authorization: Bearer <regular-user-token>
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Forbidden" // or "Admin access required"
}
```

**Acceptance Criteria:**
- ✅ Status Code: 403
- ✅ Access denied
- ✅ No data returned
- ✅ Middleware blocks request

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.8: POST /api/admin/rsvp/:id/approve - Approve RSVP
| **Test Case ID** | BE-API-APPROVE-001 |
|------------------|---------------------|
| **Priority** | Critical |

**Request:**
```http
POST /api/admin/rsvp/<rsvp-id>/approve
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "admin_note": "Approved. Looking forward to seeing you!"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "RSVP approved successfully"
}
```

**Database Validations:**
- ✅ Status changed to 'approved'
- ✅ admin_id set to current admin
- ✅ admin_note saved
- ✅ reviewed_at timestamp set
- ✅ Audit log entry created (action: 'approved')
- ✅ Notification created for user

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Transaction committed
- ✅ User notified

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.9: POST /api/admin/rsvp/:id/reject - Reject RSVP with Reason
| **Test Case ID** | BE-API-REJECT-001 |
|------------------|-------------------|
| **Priority** | Critical |

**Request:**
```http
POST /api/admin/rsvp/<rsvp-id>/reject
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "admin_note": "Registration period has ended"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "RSVP rejected successfully"
}
```

**Database Validations:**
- ✅ Status changed to 'rejected'
- ✅ admin_note saved (reason)
- ✅ reviewed_at timestamp set
- ✅ Audit log entry created
- ✅ Notification created for user

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Rejection reason required

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.10: POST /api/admin/rsvp/:id/reject - Without Reason (Should Fail)
| **Test Case ID** | BE-API-REJECT-002 |
|------------------|-------------------|
| **Priority** | High |

**Request:**
```json
{
  // No admin_note
}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Rejection reason is required"
}
```

**Acceptance Criteria:**
- ✅ Status Code: 400
- ✅ Rejection blocked
- ✅ admin_note validation enforced

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.11: POST /api/admin/rsvp/:id/request-info - Request More Info
| **Test Case ID** | BE-API-REQINFO-001 |
|------------------|---------------------|
| **Priority** | High |

**Request:**
```http
POST /api/admin/rsvp/<rsvp-id>/request-info
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "admin_note": "Please upload a clearer copy of your train ticket"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Information request sent successfully"
}
```

**Database Validations:**
- ✅ Status changed to 'info_requested'
- ✅ admin_note saved
- ✅ updated_at timestamp changed
- ✅ Audit log entry created
- ✅ Notification created

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Message required

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.12: GET /api/admin/rsvp/statistics - Get Statistics
| **Test Case ID** | BE-API-STATS-001 |
|------------------|------------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp/statistics
Authorization: Bearer <admin-token>
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "event_name": "Annual Function - January 2025",
      "event_date": "2025-01-15",
      "total_rsvps": "150",
      "total_attendees": "450",
      "pending_count": "25",
      "approved_count": "120",
      "rejected_count": "5"
    }
  ]
}
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Uses `admin_rsvp_summary` view
- ✅ Counts accurate
- ✅ All events included

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.13: GET /api/admin/rsvp/export - Export to CSV
| **Test Case ID** | BE-API-EXPORT-001 |
|------------------|-------------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp/export
Authorization: Bearer <admin-token>
```

**Expected Response:**
- ✅ Content-Type: text/csv
- ✅ Content-Disposition: attachment; filename=rsvps-<timestamp>.csv
- ✅ CSV with headers
- ✅ All RSVPs included
- ✅ Commas and quotes escaped properly

**CSV Format:**
```csv
reference_number,full_name,contact_number,email,event_name,number_of_members,arrival_date,arrival_time,departure_date,status,submitted_at,admin_note
RSVP-2025-0001,John Doe,+91 9876543210,john@example.com,Annual Function - January 2025,3,2025-01-14,10:00,2025-01-16,pending,2024-12-15,
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ CSV format correct
- ✅ Special characters escaped

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.14: GET /api/admin/rsvp/export - Export Filtered RSVPs
| **Test Case ID** | BE-API-EXPORT-002 |
|------------------|-------------------|
| **Priority** | Medium |

**Request:**
```http
GET /api/admin/rsvp/export?event_id=<event-uuid>
```

**Expected Response:**
- ✅ Only RSVPs for specified event in CSV

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.4.15: GET /api/admin/rsvp/:id/audit-log - Get Audit Log
| **Test Case ID** | BE-API-AUDIT-001 |
|------------------|------------------|
| **Priority** | Medium |

**Request:**
```http
GET /api/admin/rsvp/<rsvp-id>/audit-log
Authorization: Bearer <admin-token>
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "rsvp_id": "uuid",
      "action": "approved",
      "old_status": "pending",
      "new_status": "approved",
      "performed_by": "admin-uuid",
      "performed_by_full_name": "Admin User",
      "comment": "RSVP approved",
      "created_at": "2024-12-16T14:30:00.000Z"
    },
    {
      "action": "submitted",
      ...
    }
  ]
}
```

**Acceptance Criteria:**
- ✅ Status Code: 200
- ✅ Sorted by created_at DESC
- ✅ Includes performer name
- ✅ Complete action history

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 4.5 Database Integrity Testing

#### Test Case 4.5.1: Transaction Rollback on Error
| **Test Case ID** | BE-DB-TRANS-001 |
|------------------|-----------------|
| **Priority** | Critical |

**Test Steps:**
1. Submit RSVP with valid data
2. Simulate database error during audit log creation
3. Verify transaction rollback

**Expected Results:**
- ✅ No RSVP record created
- ✅ No audit log entry
- ✅ No notification created
- ✅ Database state unchanged
- ✅ Error response returned

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.5.2: Reference Number Uniqueness
| **Test Case ID** | BE-DB-REF-001 |
|------------------|---------------|
| **Priority** | Critical |

**Test Steps:**
1. Submit 100 RSVPs
2. Check reference numbers

**Expected Results:**
- ✅ All reference numbers unique
- ✅ Format: RSVP-YYYY-XXXX
- ✅ Sequential numbering

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.5.3: Foreign Key Constraints
| **Test Case ID** | BE-DB-FK-001 |
|------------------|--------------|
| **Priority** | High |

**Test Steps:**
1. Try to insert RSVP with non-existent user_id
2. Try to insert RSVP with non-existent event_id
3. Verify foreign key constraints enforced

**Expected Results:**
- ✅ Database rejects invalid foreign keys
- ✅ Error returned to API
- ✅ No orphan records

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.5.4: Cascade Delete Protection
| **Test Case ID** | BE-DB-CASCADE-001 |
|------------------|-------------------|
| **Priority** | Medium |

**Test Steps:**
1. Create RSVP linked to event
2. Attempt to delete event
3. Verify behavior

**Expected Results:**
- ✅ Event deletion blocked OR
- ✅ RSVP cascade deleted (based on design)
- ✅ Referential integrity maintained

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 4.5.5: Timestamp Auto-Update
| **Test Case ID** | BE-DB-TIME-001 |
|------------------|----------------|
| **Priority** | Low |

**Test Steps:**
1. Create RSVP
2. Note submitted_at timestamp
3. Edit RSVP
4. Check updated_at timestamp

**Expected Results:**
- ✅ submitted_at set on creation
- ✅ updated_at auto-updates on edit
- ✅ Timestamps accurate

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

## 5. SECURITY TESTING

### 5.1 Authentication & Authorization

#### Test Case 5.1.1: Access Protected Endpoint Without Token
| **Test Case ID** | SEC-AUTH-001 |
|------------------|--------------|
| **Priority** | Critical |
| **Type** | Security Test |

**Test Steps:**
1. Call `POST /api/rsvp` without Authorization header
2. Verify rejection

**Expected Results:**
- ✅ Status Code: 401 Unauthorized
- ✅ Error message: "Unauthorized" or "Token required"
- ✅ No data access
- ✅ Request not processed

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.1.2: Access with Invalid Token
| **Test Case ID** | SEC-AUTH-002 |
|------------------|--------------|
| **Priority** | Critical |

**Test Steps:**
1. Use invalid/expired JWT token
2. Call protected endpoint

**Expected Results:**
- ✅ Status Code: 401
- ✅ Token validation fails
- ✅ Request rejected

**Test Data:**
```
Token: "invalid.jwt.token"
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.1.3: Admin Endpoint Access by Regular User
| **Test Case ID** | SEC-AUTH-003 |
|------------------|--------------|
| **Priority** | Critical |

**Test Steps:**
1. Get valid user token (role: user)
2. Call `GET /api/admin/rsvp`
3. Verify access denied

**Expected Results:**
- ✅ Status Code: 403 Forbidden
- ✅ Error: "Admin access required"
- ✅ No data returned

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.1.4: Token Hijacking Prevention
| **Test Case ID** | SEC-AUTH-004 |
|------------------|--------------|
| **Priority** | High |

**Test Steps:**
1. Get user A's token
2. Use it to access user B's RSVP
3. Verify access denied

**Expected Results:**
- ✅ Authorization check enforces user ownership
- ✅ Access denied
- ✅ No data leakage

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.1.5: JWT Token Expiration
| **Test Case ID** | SEC-AUTH-005 |
|------------------|--------------|
| **Priority** | High |

**Test Steps:**
1. Use expired JWT token
2. Call protected endpoint

**Expected Results:**
- ✅ Status Code: 401
- ✅ Error: "Token expired"
- ✅ User must re-authenticate

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 5.2 File Upload Security

#### Test Case 5.2.1: Malicious File Upload - Executable
| **Test Case ID** | SEC-FILE-001 |
|------------------|--------------|
| **Priority** | Critical |
| **Type** | Security Test |

**Test Steps:**
1. Attempt to upload .exe file
2. Verify rejection

**Expected Results:**
- ✅ Status Code: 400
- ✅ Error: "Invalid file type"
- ✅ File not saved to server
- ✅ MIME type validation enforced

**Test Data:**
```
File: malware.exe (disguised as PDF)
MIME: application/x-msdownload
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.2.2: Malicious File Upload - Shell Script
| **Test Case ID** | SEC-FILE-002 |
|------------------|--------------|
| **Priority** | Critical |

**Test Steps:**
1. Upload .sh, .bat, .cmd files
2. Verify rejection

**Expected Results:**
- ✅ Files rejected
- ✅ No script execution possible

**Test Data:**
```
Files: script.sh, hack.bat, exploit.cmd
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.2.3: File Upload - Path Traversal Attack
| **Test Case ID** | SEC-FILE-003 |
|------------------|--------------|
| **Priority** | Critical |

**Test Steps:**
1. Upload file with name: `../../etc/passwd.pdf`
2. Verify path sanitization

**Expected Results:**
- ✅ Filename sanitized
- ✅ File saved in designated directory only
- ✅ No directory traversal
- ✅ Unique filename generated

**Test Data:**
```
Filename: "../../etc/passwd.pdf"
Expected: "rsvp-doc-<timestamp>.pdf"
```
**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.2.4: File Upload - Null Byte Injection
| **Test Case ID** | SEC-FILE-004 |
|------------------|--------------|
| **Priority** | High |

**Test Steps:**
1. Upload file: `malicious.exe%00.pdf`
2. Verify handling

**Expected Results:**
- ✅ Null bytes stripped
- ✅ File rejected if malicious

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.2.5: File Storage - Direct Access Protection
| **Test Case ID** | SEC-FILE-005 |
|------------------|--------------|
| **Priority** | High |

**Test Steps:**
1. Get file URL from RSVP
2. Try to access without authentication
3. Verify protection

**Expected Results:**
- ✅ Files not publicly accessible OR
- ✅ Authorization required to download
- ⚠️ **Note:** Check current implementation

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.2.6: File Upload - Zip Bomb Protection
| **Test Case ID** | SEC-FILE-006 |
|------------------|--------------|
| **Priority** | Medium |

**Test Steps:**
1. Upload zip bomb file (small but expands hugely)
2. Verify file size limit enforced

**Expected Results:**
- ✅ File rejected if exceeds 10MB
- ✅ No server resource exhaustion

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 5.3 SQL Injection Testing

#### Test Case 5.3.1: SQL Injection - RSVP Submission
| **Test Case ID** | SEC-SQL-001 |
|------------------|-------------|
| **Priority** | Critical |
| **Type** | Security Test |

**Test Data:**
```json
{
  "full_name": "'; DROP TABLE event_rsvps; --",
  "email": "test@example.com' OR '1'='1",
  "contact_number": "1234567890'; DELETE FROM users; --",
  "notes": "'; UPDATE event_rsvps SET status='approved'; --"
}
```

**Expected Results:**
- ✅ Parameterized queries used
- ✅ Input stored as literal strings
- ✅ No SQL injection executed
- ✅ Database intact

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.3.2: SQL Injection - Search Functionality
| **Test Case ID** | SEC-SQL-002 |
|------------------|-------------|
| **Priority** | Critical |

**Request:**
```http
GET /api/admin/rsvp?search=' OR '1'='1
```

**Expected Results:**
- ✅ Search sanitized
- ✅ No data leakage
- ✅ No SQL error

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.3.3: SQL Injection - Filter Parameters
| **Test Case ID** | SEC-SQL-003 |
|------------------|-------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp?status=pending' OR status='approved
```

**Expected Results:**
- ✅ Input validated
- ✅ Only valid status values accepted

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 5.4 XSS (Cross-Site Scripting) Testing

#### Test Case 5.4.1: Stored XSS - RSVP Form Fields
| **Test Case ID** | SEC-XSS-001 |
|------------------|-------------|
| **Priority** | Critical |

**Test Data:**
```json
{
  "full_name": "<script>alert('XSS')</script>",
  "notes": "<img src=x onerror=alert('XSS')>",
  "email": "test@example.com<script>alert(1)</script>"
}
```

**Expected Results:**
- ✅ Input sanitized before storage
- ✅ Output encoded when displayed
- ✅ No script execution in frontend
- ✅ React's default XSS protection works

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.4.2: Reflected XSS - Search Query
| **Test Case ID** | SEC-XSS-002 |
|------------------|-------------|
| **Priority** | High |

**Request:**
```http
GET /api/admin/rsvp?search=<script>alert('XSS')</script>
```

**Expected Results:**
- ✅ Search query sanitized
- ✅ No script in response

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.4.3: DOM-Based XSS - Admin Note
| **Test Case ID** | SEC-XSS-003 |
|------------------|-------------|
| **Priority** | High |

**Test Steps:**
1. Admin enters note: `<img src=x onerror=alert(document.cookie)>`
2. User views admin note
3. Verify no script execution

**Expected Results:**
- ✅ Admin note escaped
- ✅ Displayed as text, not HTML

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 5.5 IDOR (Insecure Direct Object Reference)

#### Test Case 5.5.1: IDOR - Access Other User's RSVP
| **Test Case ID** | SEC-IDOR-001 |
|------------------|--------------|
| **Priority** | Critical |

**Test Steps:**
1. User A gets their RSVP ID: `abc-123`
2. User B tries to access: `GET /api/rsvp/abc-123`
3. Verify access denied

**Expected Results:**
- ✅ Status Code: 404
- ✅ Authorization check enforced
- ✅ No data leaked

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.5.2: IDOR - Edit Other User's RSVP
| **Test Case ID** | SEC-IDOR-002 |
|------------------|--------------|
| **Priority** | Critical |

**Test Steps:**
1. User B tries: `PUT /api/rsvp/<user-a-rsvp-id>`
2. Verify rejection

**Expected Results:**
- ✅ Edit blocked
- ✅ Only owner can edit own RSVP

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.5.3: IDOR - Sequential ID Enumeration
| **Test Case ID** | SEC-IDOR-003 |
|------------------|--------------|
| **Priority** | High |

**Test Steps:**
1. Try accessing RSVPs with sequential IDs
2. Verify no data leakage

**Expected Results:**
- ✅ UUIDs used (not sequential integers)
- ✅ Authorization required for each access
- ✅ Enumeration difficult

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 5.6 CSRF (Cross-Site Request Forgery)

#### Test Case 5.6.1: CSRF - State-Changing Request
| **Test Case ID** | SEC-CSRF-001 |
|------------------|--------------|
| **Priority** | High |

**Test Steps:**
1. Create malicious HTML page with form
2. Auto-submit to approve RSVP endpoint
3. Verify CSRF protection

**Expected Results:**
- ✅ JWT in Authorization header (not cookie)
- ✅ Request rejected without proper token
- ✅ CSRF protection inherent to JWT

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 5.7 Broken Access Control

#### Test Case 5.7.1: Regular User Approves RSVP
| **Test Case ID** | SEC-BAC-001 |
|------------------|-------------|
| **Priority** | Critical |

**Test Steps:**
1. Get regular user token
2. Try: `POST /api/admin/rsvp/:id/approve`
3. Verify rejection

**Expected Results:**
- ✅ Status Code: 403
- ✅ requireAdmin middleware blocks request
- ✅ No action performed

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.7.2: Privilege Escalation Attempt
| **Test Case ID** | SEC-BAC-002 |
|------------------|-------------|
| **Priority** | Critical |

**Test Steps:**
1. User modifies JWT payload to set role='admin'
2. Use modified token
3. Verify rejection

**Expected Results:**
- ✅ JWT signature verification fails
- ✅ Token rejected
- ✅ No elevated access

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 5.8 Data Leakage Prevention

#### Test Case 5.8.1: Sensitive Data in Error Messages
| **Test Case ID** | SEC-LEAK-001 |
|------------------|--------------|
| **Priority** | Medium |

**Test Steps:**
1. Trigger various errors
2. Check error messages

**Expected Results:**
- ✅ No database query details in errors
- ✅ No stack traces in production
- ✅ Generic error messages to users

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 5.8.2: Password/Token in API Responses
| **Test Case ID** | SEC-LEAK-002 |
|------------------|--------------|
| **Priority** | Critical |

**Test Steps:**
1. Check all API responses
2. Verify no sensitive data

**Expected Results:**
- ✅ No password fields returned
- ✅ No tokens in response (except login)
- ✅ Sensitive fields filtered

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

## 6. PERFORMANCE TESTING

### 6.1 Load Testing

#### Test Case 6.1.1: Concurrent RSVP Submissions
| **Test Case ID** | PERF-LOAD-001 |
|------------------|---------------|
| **Priority** | High |
| **Tool** | JMeter / Artillery |

**Test Scenario:**
- 100 concurrent users
- Each submits 1 RSVP
- Duration: 5 minutes

**Acceptance Criteria:**
- ✅ Response time: <2 seconds (95th percentile)
- ✅ Success rate: >99%
- ✅ No database deadlocks
- ✅ No file upload failures
- ✅ Server CPU: <70%
- ✅ Database connections managed properly

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 6.1.2: Admin Dashboard Load
| **Test Case ID** | PERF-LOAD-002 |
|------------------|---------------|
| **Priority** | High |

**Test Scenario:**
- 50 admins viewing RSVP list simultaneously
- Pagination, filtering, searching

**Acceptance Criteria:**
- ✅ Response time: <1 second
- ✅ No timeout errors
- ✅ Pagination performs well

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 6.2 Stress Testing

#### Test Case 6.2.1: Bulk RSVP Creation
| **Test Case ID** | PERF-STRESS-001 |
|------------------|-----------------|
| **Priority** | Medium |

**Test Scenario:**
- Create 1000 RSVPs via API
- Measure performance degradation

**Acceptance Criteria:**
- ✅ System remains stable
- ✅ Response time increases linearly (not exponentially)
- ✅ Database handles load

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 6.2.2: File Upload Stress Test
| **Test Case ID** | PERF-STRESS-002 |
|------------------|-----------------|
| **Priority** | Medium |

**Test Scenario:**
- 100 users upload 5 files each (10MB each)
- Total: 5GB upload

**Acceptance Criteria:**
- ✅ Server disk space managed
- ✅ Upload streaming works
- ✅ No memory leaks
- ✅ All files saved correctly

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 6.3 Database Performance

#### Test Case 6.3.1: Query Performance - Large Dataset
| **Test Case ID** | PERF-DB-001 |
|------------------|-------------|
| **Priority** | High |

**Test Scenario:**
- Database with 10,000 RSVPs
- Search query execution time

**Acceptance Criteria:**
- ✅ Search query: <500ms
- ✅ Filtered query: <300ms
- ✅ Statistics query: <1 second
- ✅ Indexes utilized

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

#### Test Case 6.3.2: Pagination Performance
| **Test Case ID** | PERF-DB-002 |
|------------------|-------------|
| **Priority** | Medium |

**Test Scenario:**
- Navigate to page 100 (with 20 items/page)
- Measure query time

**Acceptance Criteria:**
- ✅ Query time: <500ms
- ✅ OFFSET/LIMIT optimized
- ✅ Total count cached if possible

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### 6.4 CSV Export Performance

#### Test Case 6.4.1: Export Large Dataset
| **Test Case ID** | PERF-EXPORT-001 |
|------------------|-----------------|
| **Priority** | Medium |

**Test Scenario:**
- Export 5000 RSVPs to CSV

**Acceptance Criteria:**
- ✅ Export completes in <10 seconds
- ✅ No timeout
- ✅ CSV file complete and accurate
- ✅ Memory usage acceptable

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

## 7. END-TO-END TEST SCENARIOS

### E2E Scenario 1: Complete Happy Path

**Scenario ID:** E2E-001
**Priority:** Critical
**Description:** User submits RSVP → Admin approves → User notified

**Steps:**
1. User logs in to user panel
2. User navigates to Event RSVP page
3. User selects "Annual Function - January 2025"
4. User fills all required fields:
   - Full Name: "John Doe"
   - Contact: "+91 9876543210"
   - Email: "john.doe@example.com"
   - Members: 3
   - Arrival: 2025-01-14, 10:00
   - Departure: 2025-01-16
   - Notes: "Arriving from Mumbai"
5. User uploads train ticket PDF
6. User clicks "Submit RSVP"
7. Success page displays with reference number
8. Admin logs in to admin panel
9. Admin navigates to Event RSVPs page
10. Admin sees John Doe's RSVP with status "Pending"
11. Admin clicks "View" on John's RSVP
12. Admin reviews all details and documents
13. Admin enters note: "Approved. Welcome!"
14. Admin clicks "Approve"
15. Success message shown, modal closes
16. Admin sees RSVP status changed to "Approved" (green)
17. User logs in and checks "My RSVPs"
18. User sees RSVP status "Approved"
19. User sees admin note: "Approved. Welcome!"

**Expected Results:**
- ✅ Entire workflow completes successfully
- ✅ Status transitions: pending → approved
- ✅ Notification created (check database)
- ✅ Audit log has 2 entries: submitted, approved
- ✅ Statistics updated

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### E2E Scenario 2: Rejection Workflow

**Scenario ID:** E2E-002
**Priority:** High
**Description:** User submits RSVP → Admin rejects with reason → User notified

**Steps:**
1. User submits RSVP (similar to E2E-001)
2. Admin views RSVP
3. Admin enters note: "Registration period has ended"
4. Admin clicks "Reject"
5. RSVP status changes to "Rejected" (red)
6. User checks RSVP status
7. User sees "Rejected" status
8. User sees rejection reason

**Expected Results:**
- ✅ Rejection workflow works
- ✅ Reason displayed to user
- ✅ Notification created
- ✅ Audit log updated

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### E2E Scenario 3: Info Request → User Edits → Approval

**Scenario ID:** E2E-003
**Priority:** High
**Description:** Admin requests clarification, user edits, admin approves

**Steps:**
1. User submits RSVP with unclear document
2. Admin views RSVP
3. Admin enters note: "Please upload clearer ticket image"
4. Admin clicks "Request Info"
5. Status changes to "Info Requested" (blue)
6. User logs in and sees "Info Requested" status
7. User reads admin note
8. User clicks "Edit" (if status allows)
9. User updates details or re-uploads document
10. Status returns to "Pending"
11. Admin views updated RSVP
12. Admin approves

**Expected Results:**
- ✅ Info request workflow works
- ✅ User can edit after info request
- ✅ Final approval succeeds

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### E2E Scenario 4: User Withdraws RSVP

**Scenario ID:** E2E-004
**Priority:** Medium
**Description:** User submits then withdraws RSVP

**Steps:**
1. User submits RSVP
2. Status: "Pending"
3. User clicks "Withdraw" on "My RSVPs" page
4. Confirmation dialog shown (if implemented)
5. User confirms withdrawal
6. Status changes to "Withdrawn" (gray)
7. Admin views all RSVPs
8. Admin sees withdrawn RSVP

**Expected Results:**
- ✅ Withdrawal succeeds
- ✅ Status = "Withdrawn"
- ✅ User cannot edit withdrawn RSVP
- ✅ Audit log updated

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### E2E Scenario 5: Multiple Events, Multiple RSVPs

**Scenario ID:** E2E-005
**Priority:** Medium
**Description:** User submits RSVPs for all 3 annual events

**Steps:**
1. User submits RSVP for Event 1 (January 2025)
2. User submits RSVP for Event 2 (June 2025)
3. User submits RSVP for Event 3 (December 2025)
4. User views "My RSVPs" page
5. Admin filters by each event
6. Admin views statistics

**Expected Results:**
- ✅ User can submit multiple RSVPs
- ✅ Each RSVP independent
- ✅ Filtering works correctly
- ✅ Statistics accurate per event

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### E2E Scenario 6: Admin Bulk Operations

**Scenario ID:** E2E-006
**Priority** | Low
**Description:** Admin processes multiple RSVPs quickly

**Steps:**
1. Admin views list with 20 pending RSVPs
2. Admin filters: Status = "Pending"
3. Admin approves 10 RSVPs one by one
4. Admin rejects 5 RSVPs with reasons
5. Admin requests info for 5 RSVPs
6. Admin exports all RSVPs to CSV
7. Admin opens CSV and verifies data

**Expected Results:**
- ✅ All actions succeed
- ✅ Statistics update correctly
- ✅ CSV export accurate

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

### E2E Scenario 7: Offline to Online Sync

**Scenario ID:** E2E-007
**Priority:** Low
**Description:** Test graceful handling of network issues

**Steps:**
1. User fills RSVP form
2. User disconnects internet
3. User clicks "Submit"
4. Error message shown
5. User reconnects internet
6. User clicks "Submit" again
7. Submission succeeds

**Expected Results:**
- ✅ Error handled gracefully
- ✅ Form data not lost
- ✅ Retry succeeds

**Status:** [ ] Pass [ ] Fail [ ] Blocked

---

## 8. TEST DATA SETS

### 8.1 Valid Test Data

#### User 1: John Doe
```json
{
  "full_name": "John Doe",
  "contact_number": "+91 9876543210",
  "email": "john.doe@example.com",
  "event_id": "<event-1-uuid>",
  "number_of_members": 3,
  "arrival_date": "2025-01-14",
  "arrival_time": "10:00",
  "departure_date": "2025-01-16",
  "notes": "Arriving from Mumbai by train",
  "files": ["train_ticket.pdf"]
}
```

#### User 2: Jane Smith
```json
{
  "full_name": "Jane Smith",
  "contact_number": "+91 9123456789",
  "email": "jane.smith@example.com",
  "event_id": "<event-1-uuid>",
  "number_of_members": 2,
  "arrival_date": "2025-01-13",
  "arrival_time": "14:30",
  "departure_date": "2025-01-17",
  "notes": "Flight booking attached",
  "files": ["flight_ticket.jpg", "hotel_booking.pdf"]
}
```

#### User 3: Raj Kumar
```json
{
  "full_name": "Raj Kumar",
  "contact_number": "+91 9988776655",
  "email": "raj.kumar@example.com",
  "event_id": "<event-2-uuid>",
  "number_of_members": 5,
  "arrival_date": "2025-06-14",
  "arrival_time": "08:00",
  "departure_date": "2025-06-16",
  "notes": "Coming with family",
  "files": ["bus_ticket.pdf"]
}
```

### 8.2 Invalid Test Data

#### Invalid Email Formats
```json
["invalidemail", "test@", "@example.com", "test..test@example.com", "test@.com"]
```

#### Invalid Phone Numbers
```json
["123", "abcdefghij", "+", "99999999999999999999"]
```

#### Invalid Dates
```json
{
  "arrival_date": "2020-01-01",  // Past date
  "departure_date": "2025-01-10",  // Before arrival
  "arrival_time": "25:00"  // Invalid time
}
```

#### Missing Required Fields
```json
{
  "full_name": "Test User"
  // Missing all other fields
}
```

### 8.3 Boundary Values

#### Number of Members
```json
[1, 100, 1000, -1, 0, 2.5]
```

#### File Sizes
```json
[
  "1KB",
  "5MB",
  "9.99MB",  // Just under limit
  "10MB",  // Exact limit
  "10.01MB",  // Just over limit
  "50MB"
]
```

#### String Lengths
```json
{
  "full_name": "A",  // 1 char
  "full_name": "A".repeat(255),  // Max length
  "full_name": "A".repeat(1000),  // Exceeds max
  "notes": "A".repeat(10000)  // Very long notes
}
```

### 8.4 Edge Cases

#### Same User, Same Event, Multiple RSVPs
```
Scenario: User submits RSVP for same event twice
Expected: Second submission creates new RSVP OR rejected
```

#### Event at Registration Deadline
```
Scenario: Submit RSVP exactly at registration_end_date
Expected: Accepted if before deadline, rejected if after
```

#### Special Characters in Input
```json
{
  "full_name": "O'Brien",
  "notes": "Quotes \"here\" and 'there'",
  "email": "test+tag@example.com"
}
```

#### Unicode Characters
```json
{
  "full_name": "அருண் குமார்",  // Tamil
  "notes": "आ रहे हैं",  // Hindi
  "full_name": "José García"  // Spanish
}
```

### 8.5 File Upload Test Files

#### Valid Files
1. `train_ticket.pdf` (2MB)
2. `flight_booking.jpg` (1.5MB)
3. `bus_pass.png` (0.8MB)
4. `hotel_receipt.webp` (0.5MB)
5. `id_proof.pdf` (3MB)

#### Invalid Files
1. `malware.exe` (1MB) - Executable
2. `archive.zip` (5MB) - Archive
3. `script.sh` (10KB) - Shell script
4. `large_file.pdf` (15MB) - Exceeds size limit
5. `document.docx` (2MB) - Unsupported format

---

## 9. QA SIGN-OFF CHECKLIST

### 9.1 Functional Testing

| **Area** | **Test Cases** | **Pass** | **Fail** | **Blocked** | **Status** |
|----------|----------------|----------|----------|-------------|------------|
| User Panel UI | 12 | [ ] | [ ] | [ ] | [ ] Complete |
| User Form Validation | 10 | [ ] | [ ] | [ ] | [ ] Complete |
| File Upload | 8 | [ ] | [ ] | [ ] | [ ] Complete |
| Form Submission | 5 | [ ] | [ ] | [ ] | [ ] Complete |
| Admin Dashboard | 15 | [ ] | [ ] | [ ] | [ ] Complete |
| Admin Filters | 9 | [ ] | [ ] | [ ] | [ ] Complete |
| Admin Actions | 8 | [ ] | [ ] | [ ] | [ ] Complete |
| API - Events | 2 | [ ] | [ ] | [ ] | [ ] Complete |
| API - RSVP Submission | 6 | [ ] | [ ] | [ ] | [ ] Complete |
| API - User RSVP Mgmt | 8 | [ ] | [ ] | [ ] | [ ] Complete |
| API - Admin Endpoints | 15 | [ ] | [ ] | [ ] | [ ] Complete |
| Database Integrity | 5 | [ ] | [ ] | [ ] | [ ] Complete |

### 9.2 Security Testing

| **Area** | **Test Cases** | **Pass** | **Fail** | **Blocked** | **Status** |
|----------|----------------|----------|----------|-------------|------------|
| Authentication | 5 | [ ] | [ ] | [ ] | [ ] Complete |
| Authorization | 3 | [ ] | [ ] | [ ] | [ ] Complete |
| File Upload Security | 6 | [ ] | [ ] | [ ] | [ ] Complete |
| SQL Injection | 3 | [ ] | [ ] | [ ] | [ ] Complete |
| XSS | 3 | [ ] | [ ] | [ ] | [ ] Complete |
| IDOR | 3 | [ ] | [ ] | [ ] | [ ] Complete |
| CSRF | 1 | [ ] | [ ] | [ ] | [ ] Complete |
| Access Control | 2 | [ ] | [ ] | [ ] | [ ] Complete |
| Data Leakage | 2 | [ ] | [ ] | [ ] | [ ] Complete |

### 9.3 Performance Testing

| **Area** | **Test Cases** | **Pass** | **Fail** | **Blocked** | **Status** |
|----------|----------------|----------|----------|-------------|------------|
| Load Testing | 2 | [ ] | [ ] | [ ] | [ ] Complete |
| Stress Testing | 2 | [ ] | [ ] | [ ] | [ ] Complete |
| Database Performance | 2 | [ ] | [ ] | [ ] | [ ] Complete |
| Export Performance | 1 | [ ] | [ ] | [ ] | [ ] Complete |

### 9.4 End-to-End Testing

| **Scenario** | **Pass** | **Fail** | **Blocked** | **Status** |
|--------------|----------|----------|-------------|------------|
| Happy Path (Submit → Approve) | [ ] | [ ] | [ ] | [ ] Complete |
| Rejection Workflow | [ ] | [ ] | [ ] | [ ] Complete |
| Info Request Workflow | [ ] | [ ] | [ ] | [ ] Complete |
| User Withdrawal | [ ] | [ ] | [ ] | [ ] Complete |
| Multiple Events | [ ] | [ ] | [ ] | [ ] Complete |
| Admin Bulk Operations | [ ] | [ ] | [ ] | [ ] Complete |
| Offline/Online Sync | [ ] | [ ] | [ ] | [ ] Complete |

### 9.5 Cross-Browser Testing

| **Browser** | **Version** | **Status** | **Issues** |
|-------------|-------------|------------|------------|
| Chrome | Latest | [ ] Pass [ ] Fail | |
| Firefox | Latest | [ ] Pass [ ] Fail | |
| Safari | Latest | [ ] Pass [ ] Fail | |
| Edge | Latest | [ ] Pass [ ] Fail | |

### 9.6 Device Testing

| **Device** | **Screen Size** | **Status** | **Issues** |
|------------|-----------------|------------|------------|
| Desktop | 1920x1080 | [ ] Pass [ ] Fail | |
| Laptop | 1366x768 | [ ] Pass [ ] Fail | |
| Tablet | 768x1024 | [ ] Pass [ ] Fail | |
| Mobile (iPhone) | 375x667 | [ ] Pass [ ] Fail | |
| Mobile (Android) | 360x640 | [ ] Pass [ ] Fail | |

### 9.7 Final Sign-Off

**Critical Bugs:** [ ] 0 open
**High Priority Bugs:** [ ] ≤2 open
**Overall Test Pass Rate:** [ ] ≥95%

**QA Lead Approval:** _______________________
**Date:** _______________________

**Product Owner Approval:** _______________________
**Date:** _______________________

**Development Lead Approval:** _______________________
**Date:** _______________________

---

## 10. BUG REPORTING TEMPLATE

### Bug Report Format

**Bug ID:** BUG-XXX
**Title:** [Short description]
**Priority:** Critical / High / Medium / Low
**Severity:** Blocker / Major / Minor
**Status:** Open / In Progress / Fixed / Closed

**Environment:**
- Browser: Chrome 120
- OS: Windows 11
- User Role: Admin / User

**Steps to Reproduce:**
1. Step 1
2. Step 2
3. Step 3

**Expected Result:**
What should happen

**Actual Result:**
What actually happened

**Screenshots/Logs:**
Attach relevant evidence

**Test Data:**
Input values used

**Reproducibility:**
Always / Sometimes / Once

**Assigned To:** _______
**Found By:** _______
**Date Found:** _______

---

## 11. TEST EXECUTION SUMMARY

### Test Metrics

| **Metric** | **Value** | **Target** |
|------------|-----------|------------|
| Total Test Cases | 150+ | - |
| Executed | ___ | 100% |
| Passed | ___ | ≥95% |
| Failed | ___ | ≤5% |
| Blocked | ___ | 0 |
| Automation Coverage | ___% | ≥70% |

### Defect Metrics

| **Priority** | **Open** | **Fixed** | **Closed** |
|--------------|----------|-----------|------------|
| Critical | ___ | ___ | ___ |
| High | ___ | ___ | ___ |
| Medium | ___ | ___ | ___ |
| Low | ___ | ___ | ___ |

### Test Coverage

| **Feature** | **Coverage** |
|-------------|--------------|
| User Panel | ___% |
| Admin Panel | ___% |
| Backend APIs | ___% |
| Security | ___% |
| Performance | ___% |

---

## 12. RECOMMENDATIONS

### High Priority Recommendations

1. **Implement Email Notifications**
   Currently only in-app notifications exist. Add email alerts for approval/rejection.

2. **Add Frontend Validation for Date Logic**
   Enforce departure_date > arrival_date on client-side.

3. **File Upload Progress Indicator**
   Show upload progress for large files.

4. **Rate Limiting**
   Add API rate limiting to prevent abuse.

5. **Audit Log UI**
   Create frontend view for audit logs (currently backend only).

### Medium Priority Recommendations

1. **Auto-save Form Data**
   Prevent data loss on accidental navigation.

2. **Batch Admin Actions**
   Allow admins to approve/reject multiple RSVPs at once.

3. **Enhanced Search**
   Add autocomplete and advanced search filters.

4. **PDF Export**
   Generate PDF reports in addition to CSV.

### Low Priority Recommendations

1. **QR Code Generation**
   Generate QR codes for approved RSVPs.

2. **Dashboard Analytics**
   Add charts/graphs for statistics.

3. **WhatsApp Integration**
   Send status updates via WhatsApp.

---

## APPENDIX A: Testing Tools

### Recommended Tools

**API Testing:**
- Postman
- Insomnia
- curl

**Performance Testing:**
- Apache JMeter
- Artillery
- k6

**Security Testing:**
- OWASP ZAP
- Burp Suite
- SQLMap

**Automation:**
- Jest (Backend)
- React Testing Library (Frontend)
- Cypress (E2E)
- Playwright

**Database:**
- pgAdmin
- DBeaver

---

## APPENDIX B: API Endpoint Quick Reference

| Endpoint | Method | Auth | Role | Purpose |
|----------|--------|------|------|---------|
| `/api/events` | GET | No | Public | Get active events |
| `/api/rsvp` | POST | Yes | User | Submit RSVP |
| `/api/rsvp/my-rsvps` | GET | Yes | User | Get user's RSVPs |
| `/api/rsvp/:id` | GET | Yes | User/Admin | Get RSVP details |
| `/api/rsvp/:id` | PUT | Yes | User | Edit pending RSVP |
| `/api/rsvp/:id/withdraw` | DELETE | Yes | User | Withdraw RSVP |
| `/api/admin/rsvp` | GET | Yes | Admin | Get all RSVPs |
| `/api/admin/rsvp/statistics` | GET | Yes | Admin | Get statistics |
| `/api/admin/rsvp/export` | GET | Yes | Admin | Export CSV |
| `/api/admin/rsvp/:id/approve` | POST | Yes | Admin | Approve RSVP |
| `/api/admin/rsvp/:id/reject` | POST | Yes | Admin | Reject RSVP |
| `/api/admin/rsvp/:id/request-info` | POST | Yes | Admin | Request info |
| `/api/admin/rsvp/:id/audit-log` | GET | Yes | Admin | Get audit log |

---

## DOCUMENT REVISION HISTORY

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-11-15 | Senior QA Engineer | Initial comprehensive test plan |

---

**END OF TEST PLAN**
