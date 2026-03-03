// src/app/auth/signin/SignInClient.tsx
"use client";

import { signIn, ClientSafeProvider } from "next-auth/react";
import { useEffect, useState } from "react";

interface Props {
  providers: Record<string, ClientSafeProvider> | null;
}

export default function SignInClient({ providers }: Props) {
  const [redirectPath, setRedirectPath] = useState("/");
  
  useEffect(() => {
    // Get redirect path from URL params (priority) or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const callbackUrl = urlParams.get("callbackUrl");
    const storedPath = localStorage.getItem("redirectPath");
    
    // Prioritize URL param over stored value
    const finalPath = callbackUrl || storedPath || "/";
    setRedirectPath(finalPath);
    
    // Store it in case we need to preserve through OAuth flow
    if (finalPath !== "/") {
      localStorage.setItem("redirectPath", finalPath);
    }
  }, []);

  const handleSignIn = (providerId: string) => {
    signIn(providerId, {
      callbackUrl: `${window.location.origin}/api/auth/callback?callbackUrl=${encodeURIComponent(redirectPath)}`,
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-4 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center">Sign in to your account</h1>
        <div className="space-y-3">
          {providers && Object.values(providers).map((provider) => (
            <button 
              key={provider.id} 
              onClick={() => handleSignIn(provider.id)}
              className="w-full px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Sign in with {provider.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}