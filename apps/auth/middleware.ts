// apps/auth/middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const response = NextResponse.next()

  const origin = request.headers.get('origin') || ''
  const allowedOrigins = ['localhost', '127.0.0.1', 'ofonime']
  const isAllowed = allowedOrigins.some(allowed => origin.includes(allowed))

  if (isAllowed) {
    response.headers.set('Access-Control-Allow-Origin', origin)
  }
  
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')

  return response
}

export const config = {
  matcher: '/api/auth/:path*',
}