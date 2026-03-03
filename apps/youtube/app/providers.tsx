// apps/youtube/app/providers.tsx

'use client';
import { SessionProvider } from 'next-auth/react';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider
      basePath="http://auth.localhost:3000/api/auth"
      refetchInterval={60 * 5}
    >
      {children}
    </SessionProvider>
  );
}
