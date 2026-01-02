# ⚡ QUICK FIX: Admin Panel 401 Unauthorized

## The Problem
You're getting 401 Unauthorized errors because your **old login session** is still using the incorrect token format.

## The Solution - 3 Easy Steps

### Step 1: Open Browser Console
Press **F12** or **Cmd+Option+I** (Mac)

### Step 2: Clear localStorage
In the console, run:
```javascript
localStorage.clear()
```

Then refresh the page with **Cmd+Shift+R** (Mac) or **Ctrl+Shift+R** (Windows/Linux)

### Step 3: Login Again
- Email: `admin@ogon.com`
- Password: `admin123`

## ✅ What to Expect

After logging in again, open the browser console and navigate to "Event RSVPs". You should see:

```
🔍 [EventRsvps] authToken from localStorage: {"token":"eyJhbGc..."}
✅ [EventRsvps] Parsed token data: {token: "eyJhbGc..."}
✅ [EventRsvps] Found token in JSON: eyJhbGciOiJIUzI1NiI...
📡 [fetchRsvps] About to call API with token: eyJhbGciOiJIUzI1NiI...
📡 [fetchRsvps] Calling: http://localhost:3001/api/admin/rsvp?page=1&limit=10
✅ [fetchRsvps] Success! Received 9 RSVPs
```

And you'll see **9 RSVPs** in the table!

## Why This Happens

Before the fix:
- Token stored as: `"eyJhbGc..."` (plain string)

After the fix:
- Token stored as: `{"token":"eyJhbGc..."}` (JSON object)

Your **old session** still has the plain string format, which causes the getToken() function to fail.

## Alternative: Use the Sidebar Logout Button

Instead of clearing localStorage manually, you can:
1. Click the **Logout** button in the sidebar
2. Login again
3. Navigate to Event RSVPs

This achieves the same result!

---

**Once you've done this, the admin panel will show all 9 RSVPs correctly.** ✅
