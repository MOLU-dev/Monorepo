import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production" 
        ? "__Secure-next-auth.session-token" 
        : "next-auth.session-token",
      options: {
        domain: process.env.NODE_ENV === "production" ? ".yourdomain.com" : "localhost",
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      },
    },
  },
  callbacks: {
    async session({ session, token }) {
      // Safely assign properties with proper type checking
      if (session.user) {
        return {
          ...session,
          user: {
            ...session.user,
            id: token.sub || "",
            role: (token.role as string) || "viewer",
          }
        };
      }
      return session;
    },
    async jwt({ token, user }) {
      // Add role to token if it exists on user
      if (user) {
        token.role = (user as any).role || "viewer";
      }
      return token;
    }
  }
};