//apps/youtube/components/login-button.tsx
'use client';
import { signIn } from 'next-auth/react';

export default function LoginButton() {
  return (
    <button onClick={() => signIn('google', { callbackUrl: '/dashboard' })}>
      Sign in with Google
    </button>
  );
}