// apps/shared/components/SessionProvider.tsx
'use client';
import { SessionProvider as NextAuthSessionProvider } from 'next-auth/react';

export default function SessionProvider({ 
  children,
  basePath 
}: { 
  children: React.ReactNode;
  basePath?: string;
}) {
  return (
    <NextAuthSessionProvider basePath={basePath}>
      {children}
    </NextAuthSessionProvider>
  );
}