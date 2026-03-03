  // app/auth/api/auth/callback/route.ts
  import { NextRequest, NextResponse } from "next/server";
  import { getToken } from "next-auth/jwt";
  import { authOptions } from "../[...nextauth]/authOptions";

  export async function GET(request: NextRequest) {
    const token = await getToken({
      req: request as any, // force accept NextRequest
      secret: authOptions.secret as string,
    });

    const googleToken = token?.googleAccessToken;
    const callbackUrl = request.nextUrl.searchParams.get("callbackUrl") || "/";

    if (!googleToken || typeof googleToken !== "string") {
      return NextResponse.redirect(
        new URL(`/auth/error?error=NoGoogleToken`, request.url)
      );
    }

    // Validate callback URL is from allowed origins (security measure)
    const allowedOrigins = [
      'http://localhost:3000', // auth
      'http://localhost:3001', // youtube
      'http://localhost:3002', // studio
      process.env.NEXT_PUBLIC_AUTH_URL,
      process.env.NEXT_PUBLIC_YOUTUBE_URL,
      process.env.NEXT_PUBLIC_STUDIO_URL,
    ].filter(Boolean);

    let redirectUrl: URL;
    let isCrossAppRedirect = false;
    
    try {
      // If callbackUrl is a full URL
      if (callbackUrl.startsWith('http://') || callbackUrl.startsWith('https://')) {
        redirectUrl = new URL(callbackUrl);
        
        // Check if origin is allowed
        const isAllowed = allowedOrigins.some(origin => 
          redirectUrl.origin === origin
        );
        
        if (!isAllowed) {
          console.warn(`Blocked redirect to untrusted origin: ${redirectUrl.origin}`);
          redirectUrl = new URL('/', request.url);
        } else {
          // Check if redirecting to a different app (different origin)
          isCrossAppRedirect = redirectUrl.origin !== new URL(request.url).origin;
        }
      } else {
        // Relative URL - redirect within auth app
        redirectUrl = new URL(callbackUrl, request.url);
      }
    } catch (e) {
      // Invalid URL, default to home
      redirectUrl = new URL('/', request.url);
    }

    // If redirecting to a different app, pass tokens via URL for that app to capture
    if (isCrossAppRedirect && token.appAccessToken) {
      redirectUrl.searchParams.set('authToken', token.appAccessToken as string);
      if (token.appAccessTokenExpires) {
        redirectUrl.searchParams.set('authExpires', String(token.appAccessTokenExpires));
      }
      if (token.appRefreshToken) {
        redirectUrl.searchParams.set('authRefresh', token.appRefreshToken as string);
      }
    }

    // Redirect user back to the requesting app (with tokens if cross-app)
    return NextResponse.redirect(redirectUrl);
  }
