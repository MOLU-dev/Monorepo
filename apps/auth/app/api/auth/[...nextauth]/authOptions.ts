// apps/auth/app/api/auth/[...nextauth]/authOptions.ts

import NextAuth, {
  type NextAuthOptions,
  type Account,
  type Session as NextAuthSession,
} from "next-auth";
import type { JWT as NextAuthJWT } from "next-auth/jwt";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { grpcClientNode } from "@monorepo/utils/node";
import type { ServiceError } from "@grpc/grpc-js";
import { SiginRequest, SessionResponse, RefreshRequest } from "@monorepo/proto/src/gen/session_pb";


// Exchange Google OAuth token for your own app tokens
async function exchangeGoogleTokenForAppTokens(googleToken: string) {
  const req = new SiginRequest();
  req.setToken(googleToken);

  return new Promise<{
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresAt: number;
  }>((resolve, reject) => {
    grpcClientNode.signin(
      req,
      {},    
      (err: ServiceError | null, res?: SessionResponse) => {
        if (err || !res) {
          return reject(err || new Error("No response from server"));
        }
        const obj = res.toObject();
        const expiresAt = obj.accessTokenExpiresAt?.seconds
          ? obj.accessTokenExpiresAt.seconds * 1000
          : Date.now() + 60 * 60 * 1000;

        resolve({
          accessToken: obj.accessToken,
          refreshToken: obj.refreshToken,
          accessTokenExpiresAt: expiresAt,
        });
      }
    );
  });
}

// Function to refresh access token using refresh token
async function refreshAppToken(refreshToken: string) {
  const request = new RefreshRequest();
  request.setRefreshToken(refreshToken);

  return new Promise<{ 
    accessToken: string;
    accessTokenExpiresAt: number;
  }>((resolve, reject) => {
    grpcClientNode.refreshToken(
      request,
     {},
      (err: ServiceError | null, res?: SessionResponse) => {
        if (err || !res) return reject(err || new Error("No response from server"));

        const resObj = res.toObject();

        const accessTokenExpiresAt = resObj.accessTokenExpiresAt?.seconds
          ? resObj.accessTokenExpiresAt.seconds * 1000
          : Date.now() + 3600 * 1000;

        resolve({
          accessToken: resObj.accessToken,
          accessTokenExpiresAt,
        });
      }
    );
  });
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      httpOptions: { timeout: 10000 },
      authorization: {
        params: {
          prompt: "select_account",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile",
        },
      },
    }),
    CredentialsProvider({
      id: "token-update",
      name: "TokenUpdate",
      credentials: {
        accessToken: { label: "Access Token", type: "text" },
        refreshToken: { label: "Refresh Token", type: "text" },
        accessTokenExpiresAt: { label: "Expires At (ms)", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials) return null;
        return {
          id: "token-update",
          accessToken: credentials.accessToken,
          refreshToken: credentials.refreshToken,
          accessTokenExpiresAt: credentials.accessTokenExpiresAt,
        };
      },
    }),
  ],
  

  secret: process.env.NEXTAUTH_SECRET!,
  callbacks: {
    async jwt({
      token,
      account,
      user,
    }: {
      token: NextAuthJWT;
      account: Account | null;
      user: { id: string; accessToken?: string; refreshToken?: string; accessTokenExpiresAt?: string };
    }): Promise<NextAuthJWT> {
      // Initial sign-in via Google
      if (account?.provider === "google" && account.access_token) {
        token.googleAccessToken = account.access_token;
        const appTokens = await exchangeGoogleTokenForAppTokens(account.access_token);
        token.appAccessToken = appTokens.accessToken;
        token.appRefreshToken = appTokens.refreshToken;
        token.appAccessTokenExpires = appTokens.accessTokenExpiresAt;
      }

      // Token update via credentials provider
      if (user && user.id === "token-update") {
        if (user.accessToken) token.appAccessToken = user.accessToken;
        if (user.refreshToken) token.appRefreshToken = user.refreshToken;
        if (user.accessTokenExpiresAt) {
          token.appAccessTokenExpires = parseInt(user.accessTokenExpiresAt, 10);
        }
      }

      // Automatic token refresh before expiration
     // Automatic token refresh before expiration
if (
  token.appRefreshToken &&
  token.appAccessTokenExpires &&
  Date.now() > (token.appAccessTokenExpires as number) - 5 * 60 * 1000 // Fix: Type assertion
) {
  try {
    const newTokens = await refreshAppToken(token.appRefreshToken as string); // Fix: Type assertion
    token.appAccessToken = newTokens.accessToken;
    token.appAccessTokenExpires = newTokens.accessTokenExpiresAt;

    // Trigger session update
    token.triggerUpdate = Date.now();
  } catch (error) {
    console.error("Failed to refresh token", error);
    token.error = "RefreshTokenError";
  }
}

      return token;
    },

    async session({
      session,
      token,
    }: {
      session: NextAuthSession;
      token: NextAuthJWT;
    }): Promise<NextAuthSession> {
      // Expose app tokens on the session
      session.user ??= {};
      (session as any).appAccessToken = token.appAccessToken;
      (session as any).appRefreshToken = token.appRefreshToken;
      (session as any).appAccessTokenExpires = token.appAccessTokenExpires;
      (session as any).error = token.error;
      (session as any).refreshError = token.error; 
      return session;
    },
  },
  pages: {
    signIn: "/signin",
    error: "/auth/error",
  },
  events: {
    async signOut({ token }) {
      // Clear tokens on signout
      token.appAccessToken = undefined;
      token.appRefreshToken = undefined;
      token.appAccessTokenExpires = undefined;
      token.appRefreshTokenExpires = undefined;
      token.googleAccessToken = undefined;
    }
  }
};