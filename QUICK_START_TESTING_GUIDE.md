# Quick Start Testing Guide
## RSVP System - Event Arrival Management

**🎯 Start here if you want to quickly test the fixed buttons and features!**

---

## 🚀 QUICK START (5 Minutes)

### Step 1: Start the Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev
# Wait for: "Server running on port 3001"

# Terminal 2 - User Panel
cd frontend/user-panel
npm run dev
# Open: http://localhost:5173

# Terminal 3 - Admin Panel (optional)
cd frontend/admin-panel
npm run dev
# Open: http://localhost:5174
```

### Step 2: Test the Fixed Buttons

1. **Open User Panel:** http://localhost:5173
2. **Login:** admin@ogon.com / admin123
3. **Navigate to:** "Event RSVP" from sidebar
4. **Fill the form:**
   - Select any event
   - Fill your name: "Test User"
   - Phone: +91 9876543210
   - Email: test@example.com
   - Members: 3
   - Arrival: Tomorrow's date
   - Arrival time: 10:00
   - Departure: Day after tomorrow
   - Upload a PDF file (any file)
5. **Click:** "Submit RSVP"
6. **SUCCESS PAGE APPEARS! ✨**

### Step 3: Test Button #1 - "View My RSVPs"

**Click the orange button: "View My RSVPs"**

**✅ EXPECTED:**
- Success modal disappears
- You see "My RSVPs" view
- Your just-submitted RSVP appears as a card
- Reference number matches (RSVP-2025-XXXX)
- Status shows "PENDING" with yellow badge
- You see event name, member count, dates
- "View Details" and "Withdraw" buttons visible

**❌ BEFORE FIX:**
- Nothing happened when clicking button
- Page stayed on success screen

---

### Step 4: Test Button #2 - "View Details"

**Click: "View Details" on your RSVP card**

**✅ EXPECTED:**
- Modal opens
- Shows reference number
- Shows all your information
- Shows event details
- Shows travel dates and times
- Shows uploaded document (clickable link)
- Shows "Close" button at bottom

**🔍 NEWLY IMPLEMENTED:**
- This entire modal is new
- Previously didn't exist

---

### Step 5: Test Button #3 - "Withdraw"

**Click: "Withdraw" button (if RSVP is still pending)**

**✅ EXPECTED:**
- Confirmation dialog: "Are you sure you want to withdraw this RSVP?"
- Click "OK"
- Success message appears
- RSVP list refreshes
- Status changes to "WITHDRAWN" (gray badge)
- "Withdraw" button disappears

**🔍 NEWLY IMPLEMENTED:**
- Withdrawal functionality is new
- API call works properly
- Status updates in real-time

---

### Step 6: Test Button #4 - "Submit Another RSVP"

**Go back to form view, submit another RSVP, then on success page:**

**Click the white button: "Submit Another RSVP"**

**✅ EXPECTED:**
- Success modal disappears
- Form view appears
- ALL form fields are empty
- No uploaded files remain
- Can immediately submit a new RSVP

**❌ BEFORE FIX:**
- Nothing happened
- Button appeared broken

---

## 🎨 VISUAL TESTING

### Status Badge Colors

**✅ PENDING:**
- Yellow background
- Yellow border
- Clock icon
- Text: "PENDING"

**✅ APPROVED:**
- Green background
- Green border
- CheckCircle icon
- Text: "APPROVED"

**✅ REJECTED:**
- Red background
- Red border
- XCircle icon
- Text: "REJECTED"

**✅ INFO REQUESTED:**
- Blue background
- Blue border
- AlertCircle icon
- Text: "INFO REQUESTED"

**✅ WITHDRAWN:**
- Gray background
- Gray border
- XCircle icon
- Text: "WITHDRAWN"

---

## 🔧 ADMIN TESTING (Optional)

### Test Admin Approval Workflow

1. **Login to Admin Panel:** http://localhost:5174
2. **Credentials:** admin@ogon.com / admin123
3. **Navigate to:** "Event RSVPs" from sidebar
4. **Find:** The RSVP you just submitted
5. **Click:** "View" button
6. **Enter note:** "Approved! Welcome to the event."
7. **Click:** "Approve" button
8. **Go back to User Panel**
9. **Refresh "My RSVPs"**
10. **Verify:** Status changed to "APPROVED" (green)
11. **Verify:** Admin note appears

---

## 🧪 AUTOMATED TESTING (Optional)

Run the automated test script:

```bash
cd /Users/harikrishna/Documents/ogon/manujothi-2
chmod +x test_rsvp_system.sh
./test_rsvp_system.sh
```

**What it tests:**
- ✅ Backend API health
- ✅ Get active events
- ✅ User authentication
- ✅ RSVP submission with file upload
- ✅ Get user's RSVPs
- ✅ Admin approval workflow
- ✅ Admin rejection workflow
- ✅ CSV export
- ✅ Security (unauthorized access)
- ✅ File upload validation

**Expected output:**
```
========================================
TEST SUMMARY
========================================
Total Tests Run: 16
Tests Passed: 16
Tests Failed: 0
✓ ALL TESTS PASSED!
```

---

## 📋 MANUAL TEST CHECKLIST

For comprehensive manual testing, use:
- `MANUAL_TEST_CHECKLIST.md` - 25 detailed test cases

For complete QA testing, use:
- `QA_TEST_PLAN_RSVP_SYSTEM.md` - 160+ test cases

---

## ❓ TROUBLESHOOTING

### Button Still Not Working?

**Check 1: Frontend Updated?**
```bash
cd frontend/user-panel
npm run build
# Should build without errors
```

**Check 2: Browser Cache?**
```
Hard refresh: Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)
Or open in Incognito/Private mode
```

**Check 3: Backend Running?**
```bash
curl http://localhost:3001/api/events
# Should return JSON with events
```

**Check 4: Console Errors?**
```
Open browser DevTools (F12)
Check Console tab for errors
```

---

### Common Issues

**Issue: "My RSVPs" shows empty**
- **Solution:** Make sure you're logged in
- **Solution:** Submit an RSVP first
- **Solution:** Check browser console for API errors

**Issue: "Withdraw" button not visible**
- **Reason:** Only pending RSVPs can be withdrawn
- **Solution:** If RSVP is approved/rejected, it can't be withdrawn

**Issue: File upload fails**
- **Reason:** File too large (>10MB)
- **Reason:** Invalid file type (must be JPEG, PNG, WEBP, or PDF)
- **Reason:** Too many files (max 5)

---

## 🎯 QUICK VERIFICATION

**✅ All buttons should work:**
1. ✓ "Submit RSVP" → Shows success page
2. ✓ "View My RSVPs" → Shows RSVP list
3. ✓ "Submit Another RSVP" → Returns to form
4. ✓ "View Details" → Opens detail modal
5. ✓ "Withdraw" → Withdraws RSVP
6. ✓ "Close" (in modal) → Closes modal
7. ✓ Tab buttons → Switch views
8. ✓ Admin "Approve" → Changes status
9. ✓ Admin "Reject" → Changes status
10. ✓ Admin "Export CSV" → Downloads file

**If ANY button doesn't work, check:**
- Console for errors
- Network tab for failed requests
- Backend logs

---

## 📞 SUPPORT

**Documentation Files:**
- `BUG_FIX_AND_TESTING_SUMMARY.md` - Complete bug fix details
- `MANUAL_TEST_CHECKLIST.md` - 25 manual tests
- `QA_TEST_PLAN_RSVP_SYSTEM.md` - 160+ comprehensive tests
- `EVENT_RSVP_SYSTEM_DOCUMENTATION.md` - System documentation

**Test Scripts:**
- `test_rsvp_system.sh` - Automated API testing

---

## 🎉 SUCCESS CRITERIA

**✅ System is working if:**
- All buttons respond when clicked
- Views switch correctly
- Data loads and displays
- Forms submit successfully
- Modals open and close
- Status badges show correct colors
- No console errors
- Build succeeds without errors

**You should see:**
- Beautiful orange theme throughout
- Smooth transitions
- Professional UI
- Clear status indicators
- Helpful error messages
- Loading spinners when needed

---

**Happy Testing! 🚀**

If you encounter any issues not covered here, check the comprehensive documentation files or the detailed bug fix summary.
