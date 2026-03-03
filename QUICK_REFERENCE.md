# 🚀 Quick Reference - Cross-App Authentication

## Start Apps

```bash
# Terminal 1 - Auth (Port 3000)
cd apps/auth && pnpm dev

# Terminal 2 - YouTube (Port 3001)
cd apps/youtube && pnpm dev

# Terminal 3 - Studio (Port 3002)
cd apps/studio && pnpm dev
```

## Import & Use

```tsx
import { useAuth, ProtectedRoute, apiClient } from '@monorepo/shared';

// Use auth state
const { isAuthenticated, user, login, logout } = useAuth();

// Protect a route
<ProtectedRoute requiredRole="creator">
  <YourComponent />
</ProtectedRoute>

// Make API calls
const data = await apiClient.get('/api/endpoint');
```

## Environment Variables

**apps/studio/.env.local:**
```env
NEXT_PUBLIC_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_STUDIO_URL=http://localhost:3002
```

**apps/youtube/.env.local:**
```env
NEXT_PUBLIC_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_YOUTUBE_URL=http://localhost:3001
```

## Test URLs

- Auth App: http://localhost:3000
- YouTube: http://localhost:3001
- YouTube Dashboard: http://localhost:3001/dashboard
- Studio: http://localhost:3002
- Studio Dashboard: http://localhost:3002/dashboard

## Common Commands

```bash
# Install dependencies
pnpm install

# Clear localStorage (if stuck)
# In browser console:
localStorage.clear()

# Check tokens (browser console)
localStorage.getItem('appAccessToken')
```

## Auth Flow

1. Visit protected page → Auto-redirect to auth app
2. Login with Google → Exchange for app tokens
3. Redirect back with tokens in URL → Captured by AuthContext
4. Tokens stored in localStorage → Auth works across all apps!

## Files Created/Modified

✅ apps/shared/contexts/AuthContext.tsx
✅ apps/shared/components/ProtectedRoute.tsx
✅ apps/shared/utils/apiClient.ts
✅ apps/auth/app/api/auth/callback/route.ts
✅ apps/studio/app/layout.tsx
✅ apps/studio/app/page.tsx
✅ apps/studio/app/dashboard/page.tsx
✅ apps/youtube/app/layout.tsx
✅ apps/youtube/app/page.tsx
✅ apps/youtube/app/dashboard/page.tsx

## Documentation

📖 README_AUTH.md - Complete guide
📖 TESTING_GUIDE.md - Testing scenarios
📖 IMPLEMENTATION_COMPLETE.md - Implementation details
📖 AUTHENTICATION_GUIDE.md - Architecture overview
