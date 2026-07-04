import { randomBytes, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "@/lib/errors";

export const CSRF_COOKIE = "csrf-token";

export function createCsrfToken() {
  return randomBytes(32).toString("hex");
}

export function setCsrfCookie(response: NextResponse, token: string) {
  response.cookies.set(CSRF_COOKIE, token, {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.SECURE_COOKIES === "true",
    path: "/"
  });
}

export function assertCsrf(request: NextRequest) {
  if (process.env.NODE_ENV === "test") return;
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return;

  const headerToken = request.headers.get("x-csrf-token");
  const cookieToken = request.cookies.get(CSRF_COOKIE)?.value;
  if (!headerToken || !cookieToken) {
    throw new ApiError(403, "Missing CSRF token", "csrf_missing");
  }

  const header = Buffer.from(headerToken);
  const cookie = Buffer.from(cookieToken);
  if (header.length !== cookie.length || !timingSafeEqual(header, cookie)) {
    throw new ApiError(403, "Invalid CSRF token", "csrf_invalid");
  }
}
