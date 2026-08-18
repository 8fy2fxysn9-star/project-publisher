import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export function isClerkConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );
}

export async function requireAuthIfClerkConfigured() {
  if (!isClerkConfigured()) {
    return null;
  }

  const { userId } = await auth();

  if (userId) {
    return null;
  }

  return NextResponse.json(
    {
      ok: false,
      error: "Sign in with Clerk to use this backend resource.",
    },
    { status: 401 },
  );
}
