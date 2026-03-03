"use client";

import { useSearchParams, useRouter } from "next/navigation";

const errorMessages: Record<string, string> = {
  Configuration: "There is a problem with the server configuration.",
  AccessDenied: "You do not have permission to sign in.",
  Verification: "The sign-in link is no longer valid.",
  OAuthSignin: "There was an error signing in with the provider.",
  OAuthCallback: "The OAuth callback failed.",
  OAuthCreateAccount: "Could not create OAuth account.",
  OAuthAccountNotLinked: "Please sign in with the same provider you originally used.",
  EmailCreateAccount: "Could not create email account.",
  Callback: "A callback handler failed.",
  TokenExchangeFailed: "An error while sign-in, please make sure you have stable internet connection.",
  default: "An unknown error occurred during authentication.",
};

export default function AuthErrorPage() {
  const params = useSearchParams();
  const router = useRouter();
  const errorCode = params.get("error") ?? "default";
  const errorMessage = errorMessages[errorCode] || errorMessages.default;

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1>Authentication Error</h1>
      <p style={{ color: "crimson" }}>{errorMessage}</p>

      {errorCode === "TokenExchangeFailed" && (
        <p>
          We couldn’t exchange your authorization code for an access token. <br />
          This may be caused by a misconfigured client ID/secret or a timeout. Try signing in again.
        </p>
      )}

      <button onClick={() => router.push("/auth/signin")}>
        Back to Sign In
      </button>
    </div>
  );
}
