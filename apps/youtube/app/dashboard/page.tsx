// apps/youtube/app/dashboard/page.tsx
'use client';
import { useAuth } from '@monorepo/shared';
import ProtectedRoute from '@monorepo/shared/components/ProtectedRoute';

export default function YoutubeDashboard() {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute>
      <div className="container mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">YouTube Dashboard</h1>
          <button 
            onClick={logout}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Welcome to YouTube App!</h2>
          <p className="text-gray-600 mb-2">
            Logged in as: <strong>{user?.name || user?.email}</strong>
          </p>
          <p className="text-sm text-gray-500">Role: {user?.role || 'viewer'}</p>
          
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded">
            <p className="text-green-800">
              ✅ Cross-app authentication is working! You were authenticated 
              by the central auth app and redirected back here with your tokens.
            </p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
