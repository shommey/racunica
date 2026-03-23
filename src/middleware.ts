import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/server/auth";

export default async function middleware(req: NextRequest) {
  const session = await auth();
  const isAuthenticated = !!session;
  
  const { pathname } = req.nextUrl;

  // If user is authenticated and on homepage, redirect to /bills
  if (isAuthenticated && pathname === "/") {
    return NextResponse.redirect(new URL("/bills", req.url));
  }

  // If user is not authenticated and trying to access protected routes, redirect to homepage
  const protectedPaths = ["/bills", "/bill-browser", "/settings"];
  if (!isAuthenticated && protectedPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Allow all other requests to proceed
  return NextResponse.next();
}

export const config = {
  runtime: 'nodejs', // Use Node.js runtime instead of Edge runtime (stable in Next.js 15.5+)
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};