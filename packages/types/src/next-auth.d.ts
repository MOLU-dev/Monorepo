// packages/types/src/next-auth.d.ts
import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string;
      role: "viewer" | "creator";
    };
  }

  interface User extends DefaultUser {
    id: string;
    role?: "viewer" | "creator";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role?: "viewer" | "creator";
  }
}

