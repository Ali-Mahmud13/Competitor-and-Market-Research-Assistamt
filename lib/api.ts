import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { formatZodError } from "@/lib/validators";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return fail(formatZodError(error), 422);
  }

  if (error instanceof Error) {
    return fail(error.message, 500);
  }

  return fail("Something went wrong. Please try again.", 500);
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}
