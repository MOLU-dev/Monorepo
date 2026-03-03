# 🧪 Testing Cross-App Authentication

## Quick Start Testing

### 1. Start All Apps

Open 3 terminal windows and run:

**Terminal 1 - Auth App (Port 3000):**
```bash
cd /home/molu/Desktop/projects/Monorepo/apps/auth
pnpm dev
```

**Terminal 2 - YouTube App (Port 3001):**
```bash
cd /home/molu/Desktop/projects/Monorepo/apps/youtube
pnpm dev
```

**Terminal 3 - Studio App (Port 3002):**
```bash
cd /home/molu/Desktop/projects/Monorepo/apps/studio
pnpm dev
```

### 2. Test Scenario 1: Login from Studio

1. Open browser to `http://localhost:3002`
2. Click "Sign In" button
3. You'll be redirected to `http://localhost:3000/auth/signin`
4. Sign in with Google
5. After successful auth, you'll be redirected back to `http://localhost:3002` **with tokens in URL**
6. URL will look like: `http://localhost:3002/?authToken=eyJ...&authExpires=...&authRefresh=...`
7. The page will automatically capture these tokens and clean the URL
8. You should now see "You're logged in!" with your name

### 3. Test Scenario 2: Verify Cross-App Auth

1. **Without closing the Studio app**, open a new tab
2. Go to `http://localhost:3001` (YouTube app)
3. You should **immediately see "You're logged in!"** - no need to login again!
4. This proves tokens are stored in localStorage and work across apps

### 4. Test Scenario 3: Protected Routes

1. Go to `http://localhost:3002/dashboard` directly (while logged in)
2. You should see the Creator Dashboard with your info
3. Try `http://localhost:3001/dashboard` as well
4. Both should work without asking for credentials

### 5. Test Scenario 4: Logout Flow

1. From either app, click "Logout"
2. You'll be redirected to the auth app's signout page
3. After signing out, you'll be redirected back to the originating app
4. You should now see "Please sign in" on both apps

### 6. Test Scenario 5: Protected Route While Logged Out

1. Clear your browser's localStorage (or use incognito mode)
2. Try to access `http://localhost:3002/dashboard` directly
3. You should be **automatically redirected** to the auth app login
4. After login, you should be redirected **back to the dashboard** (not the home page)

## Expected Browser Console Output

When authentication is successful, you should see in console:

```
✓ Token captured from URL
✓ Stored in localStorage
✓ URL cleaned
```

## Common Issues & Solutions

### Issue: "Cannot find module @monorepo/shared"
**Solution**: Run `pnpm install` at the monorepo root

### Issue: Infinite redirect loop
**Solution**: 
1. Check `.env.local` files exist in studio and youtube apps
2. Verify `NEXT_PUBLIC_AUTH_URL=http://localhost:3000`
3. Clear localStorage and try again

### Issue: Tokens not being captured
**Solution**:
1. Check if `AuthProvider` is in the app layout
2. Verify callback route includes tokens in URL
3. Check browser console for JavaScript errors

### Issue: "Unauthorized" even though logged in
**Solution**:
1. Your user role might not match the `requiredRole` prop
2. Check the JWT token payload for role information
3. Update the role in your backend if needed

## Debugging Tips

### Check localStorage

Open browser DevTools → Application → Local Storage → `http://localhost:30XX`

You should see:
- `appAccessToken`: Your JWT token
- `appAccessTokenExpires`: Timestamp
- `appRefreshToken`: Refresh token
- `appUser`: JSON with user info

### Check Token Expiration

```javascript
// Paste in browser console to check token expiry
const expires = localStorage.getItem('appAccessTokenExpires');
const expiresDate = new Date(parseInt(expires));
console.log('Token expires at:', expiresDate);
console.log('Time remaining (minutes):', (parseInt(expires) - Date.now()) / 1000 / 60);
```

### Monitor Auth Flow

Open DevTools → Network tab → Check the redirect chain:

1. `localhost:3002` → Initial visit
2. `localhost:3000/auth/signin?callbackUrl=...` → Redirect to auth
3. `accounts.google.com` → Google OAuth
4. `localhost:3000/api/auth/callback?callbackUrl=...` → Token exchange
5. `localhost:3002/?authToken=...` → Back to app with tokens

## Success Criteria ✅

Your implementation is working if:

- ✅ You can login from any app
- ✅ Authentication persists across different apps (3001, 3002)
- ✅ Logout from one app logs you out from all apps
- ✅ Protected routes redirect to login when unauthenticated
- ✅ After login, you're redirected back to the original requested page
- ✅ Role-based access control works (studio requires 'creator' role)
- ✅ No tokens visible in URL after capture

## Next Steps

Once basic testing works:

1. **Add refresh token logic** - Automatically refresh tokens before expiry
2. **Add API interceptors** - Include access token in all API requests
3. **Improve error handling** - Better UX for expired/invalid tokens
4. **Production setup** - Use HTTPS, secure cookies, proper token encryption

Happy testing! 🚀
