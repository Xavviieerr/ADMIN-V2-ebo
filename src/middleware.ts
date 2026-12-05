import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isTokenExpired } from '@/features/auth/utils/jwt'

const ACCESS_TOKEN_COOKIE = 'accessToken'
const REFRESH_TOKEN_COOKIE = 'refreshToken'
const AUTH_PATHS = new Set(['/login', '/forgot-password'])

function buildLoginUrl(request: NextRequest, expired: boolean): URL {
  const url = new URL('/login', request.url)
  const { pathname, search } = request.nextUrl

  if (pathname !== '/') {
    url.searchParams.set('from', `${pathname}${search}`)
  }
  if (expired) {
    url.searchParams.set('expired', '1')
  }

  return url
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value

  const isAuthPath = AUTH_PATHS.has(pathname)
  const accessExpired = accessToken ? isTokenExpired(accessToken) : false
  const refreshUsable = refreshToken ? !isTokenExpired(refreshToken) : false

  // A session is dead when there is no access token at all, or when the
  // access token has expired and there is no usable refresh token left.
  // An expired access token with a valid refresh token is allowed through so
  // the client-side reauth can silently obtain a new one.
  const sessionDead = !accessToken || (accessExpired && !refreshUsable)

  if (sessionDead) {
    if (isAuthPath) {
      const response = NextResponse.next()
      if (accessToken) response.cookies.delete(ACCESS_TOKEN_COOKIE)
      if (refreshToken) response.cookies.delete(REFRESH_TOKEN_COOKIE)
      return response
    }

    const response = NextResponse.redirect(
      buildLoginUrl(request, Boolean(accessToken)),
    )
    if (accessToken) response.cookies.delete(ACCESS_TOKEN_COOKIE)
    if (refreshToken) response.cookies.delete(REFRESH_TOKEN_COOKIE)
    return response
  }

  if (pathname === '/' || pathname === '/login') {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - any path containing a file extension (public assets like .svg, .png)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
}
