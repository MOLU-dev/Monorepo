# 🏗️ Architecture Diagram - Cross-App Authentication

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           MONOREPO ARCHITECTURE                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   Studio App     │     │   YouTube App    │     │   Auth App       │
│   Port: 3002     │     │   Port: 3001     │     │   Port: 3000     │
├──────────────────┤     ├──────────────────┤     ├──────────────────┤
│                  │     │                  │     │                  │
│ ┌──────────────┐ │     │ ┌──────────────┐ │     │ ┌──────────────┐ │
│ │ AuthProvider │ │     │ │ AuthProvider │ │     │ │  NextAuth    │ │
│ └──────────────┘ │     │ └──────────────┘ │     │ │  (Google)    │ │
│        ↓         │     │        ↓         │     │ └──────────────┘ │
│ ┌──────────────┐ │     │ ┌──────────────┐ │     │        ↓         │
│ │ Protected    │ │     │ │ Protected    │ │     │ ┌──────────────┐ │
│ │ Routes       │ │     │ │ Routes       │ │     │ │ Token        │ │
│ └──────────────┘ │     │ └──────────────┘ │     │ │ Exchange     │ │
│        ↓         │     │        ↓         │     │ └──────────────┘ │
│ ┌──────────────┐ │     │ ┌──────────────┐ │     │        ↓         │
│ │ localStorage │ │     │ │ localStorage │ │     │ ┌──────────────┐ │
│ │  - tokens    │ │     │ │  - tokens    │ │     │ │ Callback     │ │
│ └──────────────┘ │     │ └──────────────┘ │     │ │ (w/ tokens)  │ │
│                  │     │                  │     │ └──────────────┘ │
└──────────────────┘     └──────────────────┘     └──────────────────┘
         ↑                       ↑                         ↓
         │                       │                         │
         └───────────────────────┴─────────────────────────┘
                      Shared Authentication Flow


┌─────────────────────────────────────────────────────────────────────────────┐
│                      SHARED PACKAGE (@monorepo/shared)                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────┐  ┌──────────────────┐  ┌────────────────┐             │
│  │  AuthContext    │  │ ProtectedRoute   │  │  apiClient     │             │
│  ├─────────────────┤  ├──────────────────┤  ├────────────────┤             │
│  │ - isAuth        │  │ - Checks auth    │  │ - Auto bearer  │             │
│  │ - user          │  │ - Redirects      │  │ - Handles 401  │             │
│  │ - tokens        │  │ - Role check     │  │ - Type-safe    │             │
│  │ - login()       │  │ - Loading UI     │  │ - REST methods │             │
│  │ - logout()      │  └──────────────────┘  └────────────────┘             │
│  └─────────────────┘                                                        │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Authentication Flow Sequence

```
USER                STUDIO APP          AUTH APP           BACKEND (gRPC)
 │                      │                    │                    │
 │  1. Visit /dashboard│                    │                    │
 ├─────────────────────>│                    │                    │
 │                      │                    │                    │
 │                      │  2. Check auth     │                    │
 │                      │     ❌ Not auth    │                    │
 │                      │                    │                    │
 │  3. Redirect to auth │                    │                    │
 │<─────────────────────│                    │                    │
 │                      │                    │                    │
 │  4. Visit auth/signin with callbackUrl    │                    │
 ├─────────────────────────────────────────> │                    │
 │                      │                    │                    │
 │  5. Click "Sign in with Google"           │                    │
 ├─────────────────────────────────────────> │                    │
 │                      │                    │                    │
 │  6. Google OAuth     │                    │                    │
 ├─────────────────────────────────────────> │                    │
 │  7. OAuth callback   │                    │                    │
 │<─────────────────────────────────────────┤                    │
 │                      │                    │                    │
 │                      │                    │  8. Exchange token │
 │                      │                    ├───────────────────>│
 │                      │                    │                    │
 │                      │                    │  9. App tokens     │
 │                      │                    │<───────────────────┤
 │                      │                    │                    │
 │ 10. Redirect with tokens (in URL)         │                    │
 │      ?authToken=xxx&authExpires=yyy       │                    │
 │<─────────────────────────────────────────┤                    │
 │                      │                    │                    │
 │ 11. Back to Studio   │                    │                    │
 ├─────────────────────>│                    │                    │
 │                      │                    │                    │
 │                      │ 12. Capture tokens │                    │
 │                      │     Store in       │                    │
 │                      │     localStorage   │                    │
 │                      │                    │                    │
 │ 13. Show dashboard   │                    │                    │
 │     ✅ Authenticated │                    │                    │
 │<─────────────────────│                    │                    │
 │                      │                    │                    │
 │ 14. Visit YouTube    │                    │                    │
 ├──────────────────────┼────────────────────┼────────────────────┤
 │                      │                    │                    │
 │  YouTube App         │                    │                    │
 │  ✅ Already auth     │                    │                    │
 │  (tokens in localStorage)                 │                    │
 │                      │                    │                    │
```

## Token Storage Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser localStorage                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Key: appAccessToken                                         │
│  Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...            │
│                                                              │
│  Key: appAccessTokenExpires                                  │
│  Value: 1739721600000  (timestamp)                           │
│                                                              │
│  Key: appRefreshToken                                        │
│  Value: refresh_token_string...                              │
│                                                              │
│  Key: appUser                                                │
│  Value: {"email":"user@example.com","name":"John",...}       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
         ↑                                ↑
         │                                │
    Studio App                       YouTube App
  (localhost:3002)                 (localhost:3001)
         │                                │
         └────────── Shared Storage ──────┘
         (Both apps read same localStorage)
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                      Security Stack                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Layer 1: Origin Validation                                  │
│  ├─ Only allowed origins receive tokens                      │
│  ├─ localhost:3000, 3001, 3002                               │
│  └─ Prevents token leakage to unauthorized domains           │
│                                                              │
│  Layer 2: Token Expiration                                   │
│  ├─ Tokens have expiry time                                  │
│  ├─ Auto-checked before use                                  │
│  └─ Expired tokens trigger re-authentication                 │
│                                                              │
│  Layer 3: URL Cleanup                                        │
│  ├─ Tokens removed from visible URL after capture            │
│  ├─ Prevents token exposure in browser history               │
│  └─ Uses window.history.replaceState()                       │
│                                                              │
│  Layer 4: Secure Transport                                   │
│  ├─ Development: localhost (HTTP acceptable)                 │
│  └─ Production: HTTPS required (TODO)                        │
│                                                              │
│  Layer 5: Role-Based Access                                  │
│  ├─ ProtectedRoute validates user role                       │
│  ├─ Prevents unauthorized access to creator-only pages       │
│  └─ Customizable per route                                   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
App Root
└── AuthProvider (Wraps entire app)
    ├── Manages token state
    ├── Captures tokens from URL
    ├── Provides useAuth() hook
    └── Child Components
        ├── ProtectedRoute (Optional wrapper)
        │   ├── Checks authentication
        │   ├── Redirects if needed
        │   └── Validates roles
        └── Regular Components
            └── useAuth() to access state
                ├── isAuthenticated
                ├── user
                ├── accessToken
                ├── login()
                └── logout()
```

## Data Flow

```
┌──────────────┐
│   Browser    │
│   Request    │
└──────┬───────┘
       │
       ↓
┌──────────────┐      No Token?      ┌──────────────┐
│ Protected    │────────────────────→ │  Redirect to │
│   Route      │                      │  Auth App    │
└──────┬───────┘                      └──────────────┘
       │                                     │
       │ Has Token?                          │
       ↓                                     ↓
┌──────────────┐                      ┌──────────────┐
│   Validate   │                      │  User Login  │
│   Token      │                      │  (Google)    │
└──────┬───────┘                      └──────┬───────┘
       │                                     │
       │ Valid?                              │
       ↓                                     ↓
┌──────────────┐                      ┌──────────────┐
│  Check Role  │                      │   Exchange   │
│ (if required)│                      │   for App    │
└──────┬───────┘                      │   Tokens     │
       │                              └──────┬───────┘
       │ Authorized?                         │
       ↓                                     ↓
┌──────────────┐                      ┌──────────────┐
│   Render     │←─────────────────────│  Redirect    │
│   Content    │    Return with tokens│  Back with   │
└──────────────┘                      │   Tokens     │
                                      └──────────────┘
```

---

This architecture ensures:
✅ Centralized authentication
✅ Token-based sessions
✅ Cross-app authentication sharing
✅ Secure token handling
✅ Role-based access control
✅ Seamless user experience
