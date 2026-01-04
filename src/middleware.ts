
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { type Locale } from '@/lib/i18n';

const locales: Locale[] = ['en', 'hi', 'mr', 'ta', 'te', 'kn', 'pa', 'bn', 'gu', 'ml', 'or', 'as'];
const defaultLocale: Locale = 'en';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if there is any supported locale in the pathname
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    const currentLocale = pathname.split('/')[1] as Locale;
    const response = NextResponse.next();
    response.headers.set('x-locale', currentLocale);
    return response;
  }

  // Redirect if there is no locale
  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname}`;
  
  const response = NextResponse.redirect(url);
  response.headers.set('x-locale', defaultLocale);
  return response;
}

export const config = {
  matcher: [
    // Skip all internal paths (_next) and auth pages
    '/((?!api|_next/static|_next/image|assets|favicon.ico|sw.js|login|signup).*)',
  ],
};
