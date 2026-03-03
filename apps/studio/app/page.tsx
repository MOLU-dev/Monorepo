// apps/studio/app/page.tsx
'use client';
import { useAuth } from '@monorepo/shared';
import Link from 'next/link';

export default function StudioPage() {
  const { isAuthenticated, user, login, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <div className="container mx-auto p-8">
        <h1 className="text-4xl font-bold mb-8 text-center">Studio App</h1>
        
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
          {isAuthenticated ? (
            <>
              <h2 className="text-2xl font-semibold mb-4">You're logged in!</h2>
              <p className="text-gray-600 mb-6">
                Welcome, <strong>{user?.name || user?.email}</strong>
              </p>
              
              <div className="space-y-4">
                <Link 
                  href="/dashboard"
                  className="block w-full text-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Go to Creator Dashboard
                </Link>
                
                <button 
                  onClick={logout}
                  className="block w-full px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-semibold mb-4">Welcome!</h2>
              <p className="text-gray-600 mb-6">
                Please sign in to access the Studio app features.
              </p>
              
              <button 
                onClick={() => login()}
                className="block w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Sign In
              </button>
              
              <p className="text-sm text-gray-500 mt-4 text-center">
                You'll be redirected to the central auth app
              </p>
            </>
          )}
        </div>
        
        <div className="mt-8 max-w-2xl mx-auto">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
            <h3 className="font-semibold text-purple-900 mb-2">
              🔐 Cross-App Authentication Demo
            </h3>
            <p className="text-purple-800 text-sm">
              This app uses token-based authentication. Try logging in here, 
              then visit the YouTube app at <code className="bg-purple-100 px-2 py-1 rounded">localhost:3001</code> - 
              you'll already be authenticated there too!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
