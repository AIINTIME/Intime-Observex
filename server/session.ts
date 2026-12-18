import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/auth-constants";
import { resolveSession, type SessionUser } from "@/server/auth-core";
import { prismaAuthRepository } from "@/server/auth-service";

/** The signed-in user for this request, or null. Hits the database every time: nothing is trusted from the cookie alone. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  try {
    const session = await resolveSession(prismaAuthRepository, token, new Date());
    return session?.user ?? null;
  } catch (error) {
    console.error("[auth] session lookup failed", error instanceof Error ? error.message : "unknown");
    return null;
  }
}

/** Use at the top of every protected page and server action. Sends visitors without a live session to the login form. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/?login=1");
  return user;
}
