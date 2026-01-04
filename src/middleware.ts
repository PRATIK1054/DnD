
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { type Locale } from '@/lib/i18n';

const locales: Locale[] = ['en', 'hi', 'mr', 'ta', 'te', 'kn', 'pa', 'bn', 'gu', 'ml', 'or', 'as'];

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Get locale from search params first
  const searchParamLocale = searchParams.get('locale');

  // Check if there is any supported locale in the pathname
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  let response;
  let newLocale: Locale | null = null;

  if (searchParamLocale && locales.includes(searchParamLocale as Locale)) {
    // If locale is in search params, redirect to path-based locale
    // e.g. /dashboard?locale=mr -> /mr/dashboard
    newLocale = searchParamLocale as Locale;
    const newPathname = pathname.startsWith('/_next') ? pathname : `/${newLocale}${pathname === '/' ? '' : pathname}`;
    
    const url = new URL(newPathname, request.url);
    searchParams.delete('locale'); // Remove it after redirecting
    url.search = searchParams.toString();
    
    response = NextResponse.redirect(url);

  } else if (pathnameHasLocale) {
    const currentLocale = pathname.split('/')[1] as Locale;
    newLocale = currentLocale;
    // Let the request continue
    response = NextResponse.next();
  } else {
    // Default to 'en' if no locale is present
    newLocale = 'en';
    const newPathname = pathname.startsWith('/_next') ? pathname : `/${newLocale}${pathname === '/' ? '' : pathname}`;
    
    const url = new URL(newPathname, request.url);
    url.search = searchParams.toString();

    response = NextResponse.rewrite(url);
  }

  // Set the header for Server Components
  if (newLocale && response) {
    response.headers.set('x-locale', newLocale);
  }

  return response;
}

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    '/((?!api|_next/static|_next/image|assets|favicon.ico|sw.js).*)',
  ],
};
