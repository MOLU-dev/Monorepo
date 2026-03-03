# Cross-App Authentication Setup

## The Problem

Your monorepo has multiple Next.js apps running on different ports, but authentication is centralized in the `auth` app. The other apps need to:
1. Redirect users to the auth app for login
2. Receive authentication tokens after successful login
3. Share session state across apps

## Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│  Studio App │         │  YouTube App│         │   Auth App  │
│  :3002      │         │   :3001     │         │   :3000     │
└──────┬──────┘         └──────┬──────┘         └──────┬──────┘
       │                       │                       │
       │  Need auth            │  Need auth            │
       │  ─────────────────────┼──────────────────────▶│
       │                       │                       │
       │                       │  Login with Google    │
       │                       │  ◀────────────────────│
       │                       │                       │
       │  Redirect back with   │                       │
       │  session/tokens       │                       │
       │  ◀────────────────────┼───────────────────────│
       │                       │                       │
```

## Solutions

### **Option 1: Shared Cookie Domain** (Best for production subdomains)

If you deploy with subdomains like:
- `auth.yourapp.com`
- `youtube.yourapp.com`
- `studio.yourapp.com`

You can share cookies across all subdomains by setting:
```js
// In authOptions
cookies: {
  sessionToken: {
    name: `__Secure-next-auth.session-token`,
    options: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: true,
      domain: '.yourapp.com' // Leading dot shares across all subdomains
    }
  }
}
```

### **Option 2: Token-Based Authentication** (Best for localhost/different domains)

Since cookies can't be shared across different ports on localhost, use tokens:

1. **Auth app** issues JWT tokens after login
2. **Other apps** receive tokens via URL params
3. **Store tokens** in localStorage/sessionStorage
4. **Include tokens** in API requests

#### Implementation Steps:

**1. Update the callback to include tokens in URL:**

\`\`\`typescript
// apps/auth/app/api/auth/callback/route.ts
export async function GET(request: NextRequest) {
  const token = await getToken({/*...*/});
  
  const callbackUrl = request.nextUrl.searchParams.get("callbackUrl") || "/";
  
  // Pass session token back to the requesting app
  const redirectUrl = new URL(callbackUrl);
  redirectUrl.searchParams.set('sessionToken', token.appAccessToken);
  redirectUrl.searchParams.set('sessionExpires', token.appAccessTokenExpires);
  
  return NextResponse.redirect(redirectUrl);
}
\`\`\`

**2. Capture tokens in the requesting app:**

\`\`\`typescript
// apps/studio or youtube - create middleware or layout effect
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const sessionToken = params.get('sessionToken');
  const sessionExpires = params.get('sessionExpires');
  
  if (sessionToken) {
    localStorage.setItem('appAccessToken', sessionToken);
    localStorage.setItem('appAccessTokenExpires', sessionExpires);
    
    // Clean URL
    window.history.replaceState({}, '', window.location.pathname);
  }
}, []);
\`\`\`

**3. Create auth context for other apps:**

\`\`\`typescript
// apps/shared/contexts/AuthContext.tsx
'use client';
import { createContext, useContext, useEffect, useState } from 'react';

interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    // Check for token in localStorage
    const token = localStorage.getItem('appAccessToken');
    const expires = localStorage.getItem('appAccessTokenExpires');
    
    if (token && expires && Date.now() < parseInt(expires)) {
      setAccessToken(token);
    }
  }, []);

  const logout = () => {
    localStorage.removeItem('appAccessToken');
    localStorage.removeItem('appAccessTokenExpires');
    setAccessToken(null);
    window.location.href = process.env.NEXT_PUBLIC_AUTH_URL + '/api/auth/signout';
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated: !!accessToken,
      accessToken,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
\`\`\`

### **Option 3: Proxy Configuration** (Simplest for development)

Use a reverse proxy (like NGINX or Next.js rewrites) to serve all apps under the same domain:

\`\`\`
http://localhost:3000/       → auth app
http://localhost:3000/studio → studio app (proxied from :3002)
http://localhost:3000/youtube → youtube app (proxied from :3001)
\`\`\`

This way, all apps share the same domain and cookies work automatically.

## Recommended Approach

For **development (localhost)**: Use **Option 2** (Token-Based) or **Option 3** (Proxy)

For **production**: Use **Option 1** (Shared Cookie Domain with subdomains)

## Current Implementation

The code I've provided implements the **redirect flow**. You now need to choose between:
- Token-based session (localStorage + manual session management)
- Setting up a reverse proxy
- Using subdomain cookies in production

Let me know which approach you'd like to implement!
