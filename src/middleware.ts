import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isTokenExpired } from '@/features/auth/utils/jwt'
import { BASE_URL } from '@/utils/constants'

const ACCESS_TOKEN_COOKIE = 'accessToken'
const REFRESH_TOKEN_COOKIE = 'refreshToken'
const AUTH_PATHS = new Set(['/login', '/forgot-password'])
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60

type RefreshedTokens = {
  accessToken: string
  refreshToken: string | null
}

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

function extractRefreshedTokens(body: unknown): RefreshedTokens | null {
  if (!body || typeof body !== 'object') return null

  const envelope = body as Record<string, unknown>
  const candidate =
    envelope.data && typeof envelope.data === 'object'
      ? (envelope.data as Record<string, unknown>)
      : envelope

  const accessToken = candidate.accessToken
  if (typeof accessToken !== 'string' || !accessToken) return null

  return {
    accessToken,
    refreshToken:
      typeof candidate.refreshToken === 'string' && candidate.refreshToken
        ? candidate.refreshToken
        : null,
  }
}

async function requestTokenRefresh(
  refreshToken: string,
): Promise<RefreshedTokens | null> {
  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    })

    if (!response.ok) return null
    return extractRefreshedTokens(await response.json().catch(() => null))
  } catch {
    return null
  }
}

function setSessionCookies(
  target: { set: (name: string, value: string, options: { path: string; maxAge: number }) => unknown },
  tokens: RefreshedTokens,
  fallbackRefreshToken: string,
) {
  target.set(ACCESS_TOKEN_COOKIE, tokens.accessToken, {
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
  target.set(
    REFRESH_TOKEN_COOKIE,
    tokens.refreshToken ?? fallbackRefreshToken,
    {
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    },
  )
}

function clearSessionCookies(target: {
  delete: (name: string) => unknown
}) {
  target.delete(ACCESS_TOKEN_COOKIE)
  target.delete(REFRESH_TOKEN_COOKIE)
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value

  const isAuthPath = AUTH_PATHS.has(pathname)
  const accessExpired = accessToken ? isTokenExpired(accessToken) : false
  const refreshUsable = refreshToken ? !isTokenExpired(refreshToken) : false
  const canRefresh = Boolean(refreshToken) && refreshUsable

  // Login/forgot-password pages: clear dead cookies and allow access; a live
  // session skips login and goes straight to the dashboard.
  if (isAuthPath) {
    const sessionAlive =
      Boolean(accessToken) && !accessExpired
        ? true
        : canRefresh

    if (!sessionAlive) {
      const response = NextResponse.next()
      if (accessToken) clearSessionCookies(response.cookies)
      if (refreshToken) clearSessionCookies(response.cookies)
      return response
    }

    if (pathname === '/login') {
      return NextResponse.redirect(new URL('/home', request.url))
    }

    return NextResponse.next()
  }

  // No access token and no usable refresh token: no recoverable session.
  if (!accessToken && !canRefresh) {
    const response = NextResponse.redirect(
      buildLoginUrl(request, Boolean(accessToken)),
    )
    if (accessToken) clearSessionCookies(response.cookies)
    if (refreshToken) clearSessionCookies(response.cookies)
    return response
  }

  // Access token still valid: allow the request through.
  if (accessToken && !accessExpired) {
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/home', request.url))
    }
    return NextResponse.next()
  }

  // Access token is missing or expired. Without a usable refresh token the
  // session is over; clear cookies and redirect with the expired notice.
  if (!canRefresh || !refreshToken) {
    const response = NextResponse.redirect(
      buildLoginUrl(request, Boolean(accessToken || refreshToken)),
    )
    clearSessionCookies(response.cookies)
    return response
  }

  // Refresh before rendering so Server Components receive a valid access
  // token in the forwarded request cookies on this same navigation.
  const refreshed = await requestTokenRefresh(refreshToken)
  if (!refreshed) {
    const response = NextResponse.redirect(buildLoginUrl(request, true))
    clearSessionCookies(response.cookies)
    return response
  }

  request.cookies.set(ACCESS_TOKEN_COOKIE, refreshed.accessToken)
  request.cookies.set(
    REFRESH_TOKEN_COOKIE,
    refreshed.refreshToken ?? refreshToken,
  )

  if (pathname === '/') {
    const response = NextResponse.redirect(new URL('/home', request.url))
    setSessionCookies(response.cookies, refreshed, refreshToken)
    return response
  }

  const response = NextResponse.next({
    request: { headers: request.headers },
  })
  setSessionCookies(response.cookies, refreshed, refreshToken)
  return response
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
