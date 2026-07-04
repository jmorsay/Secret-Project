import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { ZodError, type ZodSchema } from "zod";
import { auth } from "@/auth";
import { assertCsrf } from "@/lib/csrf";
import { ApiError } from "@/lib/errors";

export { ApiError };

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

export function created<T>(data: T) {
  return ok(data, { status: 201 });
}

export async function parseJson<T>(request: NextRequest, schema: ZodSchema<T>) {
  const body = await request.json().catch(() => {
    throw new ApiError(400, "Invalid JSON body", "invalid_json");
  });
  return schema.parse(body);
}

export async function requireUser(roles?: Role[]) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new ApiError(401, "Authentication required", "unauthorized");
  }
  if (roles?.length && !roles.includes(session.user.role as Role)) {
    throw new ApiError(403, "You do not have permission to perform this action", "forbidden");
  }
  return session.user;
}

export function requireMutationProtection(request: NextRequest) {
  assertCsrf(request);
}

export async function handleRoute(work: () => Promise<Response>) {
  try {
    return await work();
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { error: { message: error.message, code: error.code } },
        { status: error.status }
      );
    }
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: { message: "Validation failed", code: "validation_error", issues: error.issues } },
        { status: 422 }
      );
    }
    console.error(error);
    return NextResponse.json(
      { error: { message: "Unexpected server error", code: "internal_error" } },
      { status: 500 }
    );
  }
}
