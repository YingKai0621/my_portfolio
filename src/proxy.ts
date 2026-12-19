import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { routing } from "./i18n/routing";

const handleI18nRouting = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  if (
    process.env.NODE_ENV === "production" &&
    request.nextUrl.pathname.startsWith("/assets/provisional/")
  ) {
    return new NextResponse(null, { status: 404 });
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: [
    "/assets/provisional/:path*",
    "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
  ],
};
