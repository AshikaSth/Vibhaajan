import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import * as jose from "jose";

const protectedRoutes = ["/dashboard"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!protectedRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  const accessToken = req.cookies.get("access_token")?.value;
  if (!accessToken) {
    console.log("No access token → redirecting to login");
    return NextResponse.redirect(new URL("/", req.url));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error("JWT_SECRET missing in middleware");
    return NextResponse.redirect(new URL("/", req.url));
  }

  let decoded: any;
  try {
    decoded = jose.decodeJwt(accessToken);
  } catch {
    console.log("Invalid token format");
    return NextResponse.redirect(new URL("/", req.url));
  }

  const loginThreshold = 1;
  const now = Math.floor(Date.now() / 1000);

  if (now - (decoded.iat ?? 0) < loginThreshold) {
    console.log("First request after login → skipping verification");
    return NextResponse.next();
  }

  try {
    await jose.jwtVerify(accessToken, new TextEncoder().encode(secret));
    return NextResponse.next();
  } catch (err) {
    console.log("Access token invalid:", (err as Error).message);
    return NextResponse.redirect(new URL("/", req.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
