//app/auth/app/signin/page.tsx
'use client';

import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';

export default function SignInPage() {
  const params = useSearchParams();
  const error = params.get('error');

  const errorMessage = {
    OAuthSignin: 'Error signing in with Google.',
    OAuthCallback: 'OAuth callback error.',
    OAuthCreateAccount: 'Error creating your Google account.',
    EmailCreateAccount: 'Error creating your email account.',
    Callback: 'Callback error.',
    OAuthAccountNotLinked: 'Please use the same account you signed up with.',
    EmailSignin: 'Check your email for a sign-in link.',
    CredentialsSignin: 'Invalid username or password.',
    default: 'An unexpected error occurred.',
  }[error || 'default'];

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#121212',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 2rem',
        backgroundColor: '#202020',
      }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>YouTube Clone</h1>
      </header>

      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          backgroundColor: '#1e1e1e',
          padding: '2rem',
          borderRadius: '8px',
          boxShadow: '0 0 10px rgba(0,0,0,0.3)',
          width: '100%',
          maxWidth: '400px',
        }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
            Sign in to your account
          </h2>

          {error && (
            <div style={{
              backgroundColor: '#ff4d4f',
              color: '#fff',
              padding: '0.75rem',
              borderRadius: '4px',
              marginBottom: '1rem',
              fontWeight: 'bold',
            }}>
              {errorMessage}
            </div>
          )}

          <button
            onClick={() => signIn('google', { callbackUrl: '/' })}
            style={{
              backgroundColor: '#6200ee',
              color: '#fff',
              padding: '0.75rem 1.5rem',
              border: 'none',
              borderRadius: '4px',
              width: '100%',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Try Again with Google
          </button>
        </div>
      </main>
    </div>
  );
}
