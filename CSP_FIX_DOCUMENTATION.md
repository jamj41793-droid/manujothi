# Content Security Policy (CSP) Fix

## Issue

Browser was showing CSP warning:
```
The Content Security Policy (CSP) prevents the evaluation of arbitrary strings as JavaScript
script-src directive blocked
```

This warning appeared because React in development mode uses `eval()` for hot module replacement and developer tools.

## Solution

Updated the backend CSP configuration to be **environment-aware**:
- **Development:** Relaxed CSP to allow React dev tools
- **Production:** Strict CSP for security

## Changes Made

**File:** `backend/src/index.ts` (Lines 42-61)

### Before
```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      scriptSrc: ["'self'"],  // ❌ Too strict for dev mode
      ...
    }
  }
}));
```

### After
```javascript
const isDevelopment = process.env.NODE_ENV !== 'production';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      // Development: Allow eval for React dev tools
      // Production: Strict without eval
      scriptSrc: isDevelopment
        ? ["'self'", "'unsafe-inline'", "'unsafe-eval'"]
        : ["'self'"],

      // Development: Allow localhost WebSocket connections
      connectSrc: isDevelopment
        ? ["'self'", "ws://localhost:*", "http://localhost:*"]
        : ["'self'"],

      // Development: Allow local dev servers
      frameSrc: isDevelopment
        ? ["'self'", "http://localhost:*", "https://www.youtube.com"]
        : ["'self'", "https://www.youtube.com"],
      ...
    }
  }
}));
```

## What Each Directive Does

### scriptSrc
- **Development:** `'unsafe-eval'` allows React hot reload and source maps
- **Production:** Only allows scripts from same origin

### connectSrc
- **Development:** Allows WebSocket connections to localhost (for Vite HMR)
- **Production:** Only allows connections to same origin

### frameSrc
- **Development:** Allows embedding from localhost dev servers
- **Production:** Only allows YouTube embeds

### Other Directives
- `imgSrc`: Allows images from HTTPS, data URIs, and blobs
- `mediaSrc`: Allows media from same origin and blobs
- `fontSrc`: Allows fonts from same origin and data URIs
- `objectSrc`: Blocks all object/embed elements for security

## How to Apply

1. **Restart the backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Refresh the admin panel:**
   - Hard refresh: `Cmd+Shift+R` (Mac) or `Ctrl+Shift+R` (Windows)

3. **Verify:**
   - Open browser DevTools (F12)
   - Check Console - CSP warnings should be gone
   - Admin panel should work without errors

## Security Notes

### Development Mode (Current)
- `NODE_ENV` is not set or not "production"
- CSP allows `unsafe-eval` for developer experience
- **Not suitable for production deployment**

### Production Mode (Future)
- Set `NODE_ENV=production`
- CSP becomes strict - no eval allowed
- React production build doesn't need eval
- Much more secure

## Why This Is Safe

### Development
- Only affects localhost development
- Not exposed to public internet
- Allows debugging and hot reload

### Production
- When you deploy, set `NODE_ENV=production`
- CSP automatically becomes strict
- No eval, no inline scripts
- Maximum security

## Testing

### Test CSP in Development
```bash
# Should see no CSP warnings
curl -I http://localhost:3001/api/events
# Look for: Content-Security-Policy header with unsafe-eval
```

### Test CSP in Production
```bash
# Temporarily set production mode
NODE_ENV=production npm run dev

# Should see strict CSP
curl -I http://localhost:3001/api/events
# Look for: Content-Security-Policy header WITHOUT unsafe-eval
```

## Common CSP Violations

### ✅ Fixed
- Eval in React dev tools
- WebSocket connections for HMR
- Inline scripts in Vite dev mode

### ⚠️ Still Allowed (Development Only)
- Inline styles (`unsafe-inline` in styleSrc)
- Images from any HTTPS source
- YouTube iframe embeds

### 🔒 Blocked (All Modes)
- Object/embed elements
- Scripts from external domains
- Arbitrary eval in production

## Troubleshooting

### If you still see CSP warnings:

1. **Check NODE_ENV:**
   ```bash
   echo $NODE_ENV
   # Should be empty or undefined in development
   ```

2. **Restart backend:**
   ```bash
   # Kill the process
   pkill -f "node.*backend"

   # Start fresh
   cd backend
   npm run dev
   ```

3. **Clear browser cache:**
   - Hard refresh: `Cmd+Shift+R`
   - Or use Incognito mode

4. **Check the CSP header:**
   ```bash
   curl -I http://localhost:3001/api/events | grep -i content-security
   ```

## Production Deployment Checklist

Before deploying to production:

- [ ] Set `NODE_ENV=production` in environment
- [ ] Build React apps with `npm run build`
- [ ] Verify CSP header is strict (no unsafe-eval)
- [ ] Test admin panel works without CSP errors
- [ ] Review CSP report-uri if configured

## References

- [MDN: Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [Helmet.js CSP Configuration](https://helmetjs.github.io/)
- [React + Vite CSP Considerations](https://vitejs.dev/guide/backend-integration.html)

---

**Status:** ✅ FIXED

CSP now allows necessary operations for development while maintaining security for production.
