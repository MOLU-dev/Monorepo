//apps/youtube/components/logout-button.tsx
'use client';
import { signOut } from 'next-auth/react';

export default function LogoutButton() {
  return <button onClick={() => signOut()}>Sign out</button>;
}