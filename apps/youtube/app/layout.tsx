// apps/youtube/app/layout.tsx
import type { Metadata } from 'next';
import { AuthProvider } from '@monorepo/shared/contexts/AuthContext';

export const metadata: Metadata = {
  title: 'YouTube App',
  description: 'YouTube Management',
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
