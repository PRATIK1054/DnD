
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { type Locale } from '@/lib/i18n';

const locales: Locale[] = ['en', 'hi', 'mr', 'ta', 'te', 'kn', 'pa', 'bn', 'gu', 'ml', 'or', 'as'];
const defaultLocale: Locale = 'en';

const publicPaths = ['/login', '/signup'];

function getLocale(request: NextRequest): Locale {
    const pathname = request.nextUrl.pathname;
    const pathLocale = locales.find(
        (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
    );

    if (pathLocale) {
        return pathLocale;
    }
    
    // In the future, we can add more advanced locale detection here
    // e.g., from headers or cookies.
    return defaultLocale;
}

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Check if the path is for a static file, if so, do nothing.
    if (
        pathname.startsWith('/_next/') ||
        pathname.startsWith('/api/') ||
        pathname.startsWith('/assets/') ||
        pathname.includes('.') // a file extension
    ) {
        return NextResponse.next();
    }

    const currentLocale = getLocale(request);

    // If the path already has a locale, just add the header and continue.
    const pathnameHasLocale = locales.some(
        (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
    );
    
    if (pathnameHasLocale) {
        const response = NextResponse.next();
        response.headers.set('x-locale', currentLocale);
        return response;
    }

    // If there is no locale, redirect to a path with the default locale.
    const url = request.nextUrl.clone();
    url.pathname = `/${currentLocale}${pathname}`;
    const response = NextResponse.redirect(url);
    response.headers.set('x-locale', currentLocale);

    return response;
}

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    '/((?!_next/static|_next/image|assets|favicon.ico|sw.js).*)',
  ],
};
