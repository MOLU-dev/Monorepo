// apps/studio/app/layout.tsx
import type { Metadata } from 'next';
import { AuthProvider } from '@monorepo/shared/contexts/AuthContext';

export const metadata: Metadata = {
  title: 'Studio App',
  description: 'Creator Studio',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
