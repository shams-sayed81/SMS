import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, USER_COOKIE, dashboardPathForUser, type AuthUser } from "@/lib/auth";

const PUBLIC_PATHS = ["/login", "/admissions", "/features", "/pricing", "/demo", "/credentials/verify"];

function isPublicPath(rest: string): boolean {
  return PUBLIC_PATHS.some((p) => rest === p || rest.startsWith(`${p}/`));
}

function stripLocale(pathname: string): { locale: "ar" | "en"; rest: string } {
  const match = pathname.match(/^\/(ar|en)(\/.*)?$/);
  if (match) {
    return { locale: match[1] as "ar" | "en", rest: match[2] || "/" };
  }
  return { locale: "ar", rest: pathname };
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { locale, rest } = stripLocale(pathname);
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const isAuthed = Boolean(token);
  const isPublic = isPublicPath(rest);

  if (!isAuthed && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/login`;
    return NextResponse.redirect(url);
  }

  if (isAuthed && (rest === "/" || rest === "/login")) {
    const userCookie = request.cookies.get(USER_COOKIE)?.value;
    let targetPath = `/${locale}/school/dashboard`;
    if (userCookie) {
      try {
        const user = JSON.parse(userCookie) as AuthUser;
        targetPath = dashboardPathForUser(user, locale);
      } catch {
        // malformed cookie, fall back to default dashboard
      }
    }
    if (`/${locale}${rest === "/" ? "" : rest}` !== targetPath) {
      const url = request.nextUrl.clone();
      url.pathname = targetPath;
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
