import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Define known routes that should not be redirected
  const knownRoutes = [
    '/',
    '/login',
    '/register',
    '/dashboard',
    '/events',
    '/event',
    '/api',
    '/forgot-password',
    '/check-role',
    '_next',
    'favicon.ico'
  ];
  
  // Check if the current path starts with any of the known routes
  const isKnownRoute = knownRoutes.some(route => 
    pathname === route || 
    pathname.startsWith(`${route}/`) ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/api/')
  );
  
  // If it's not a known route, redirect to the home page
  if (!isKnownRoute) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  // Continue with the request for known routes
  return NextResponse.next();
}

// Configure which paths this middleware will run on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
