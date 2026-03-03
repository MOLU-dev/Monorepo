// apps/studio/app/dashboard/page.tsx
'use client';
import { useAuth } from '@monorepo/shared/contexts/AuthContext';
import ProtectedRoute from '@monorepo/shared/components/ProtectedRoute';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <ProtectedRoute requiredRole="creator">
      <div className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-4">Creator Dashboard</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600">Welcome back, {user?.name || user?.email}!</p>
          <div className="mt-4">
            <p className="text-sm text-gray-500">Role: {user?.role}</p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}