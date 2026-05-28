import { auth } from './auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { pathname } = req.nextUrl
  const isLoggedIn = !!req.auth
  const role = (req.auth?.user as any)?.role

  const isAuthApi = pathname.startsWith('/api/auth')
  const isLoginPage = pathname === '/login'
  const isRegisterPage = pathname === '/register'

  // Always allow auth API
  if (isAuthApi) return NextResponse.next()

  // Already logged in → don't allow login/register pages
  if (isLoggedIn && (isLoginPage || isRegisterPage)) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  // Not logged in → only allow login/register
  if (!isLoggedIn && !isLoginPage && !isRegisterPage) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }
  // Pending or suspended → back to login
  if (role === 'pending' || role === 'suspended') {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // /admin/* → only admin, everyone else goes to dashboard
  if (pathname.startsWith('/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}