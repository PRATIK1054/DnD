import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { type Locale } from '@/lib/i18n';

const locales: Locale[] = ['en', 'hi', 'mr', 'ta', 'te', 'kn', 'pa', 'bn', 'gu', 'ml', 'or', 'as'];
const defaultLocale: Locale = 'en';

function getLocaleFromRequest(request: NextRequest): Locale {
    const acceptLanguage = request.headers.get('accept-language');
    if (acceptLanguage) {
        const languages = acceptLanguage.split(',').map(lang => lang.split(';')[0].toLowerCase());
        for (const lang of languages) {
            if (locales.includes(lang as Locale)) {
                return lang as Locale;
            }
            const baseLang = lang.split('-')[0];
            if (locales.includes(baseLang as Locale)) {
                return baseLang as Locale;
            }
        }
    }
    return defaultLocale;
}

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Check if the path is for a static file or API route, if so, do nothing.
    if (
        pathname.startsWith('/_next/') ||
        pathname.startsWith('/api/') ||
        pathname.includes('.') 
    ) {
        return NextResponse.next();
    }

    // Check if the pathname already has a locale prefix
    const pathnameHasLocale = locales.some(
        (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
    );

    if (pathnameHasLocale) {
        return NextResponse.next();
    }

    // If there is no locale, redirect to a path with the detected or default locale.
    const locale = getLocaleFromRequest(request);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    // Skip all internal paths (_next, api) and files with extensions (e.g. .ico)
    '/((?!api|_next/static|_next/image|assets|favicon.ico|sw.js).*)',
  ],
};