// src/app/auth/signin/page.tsx
import { getProviders } from "next-auth/react";
import SignInClient from "./SignInClient";

export default async function SignInPage() {
  const providers = await getProviders();
  return <SignInClient providers={providers} />;
}