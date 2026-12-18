import { handleHeartbeat, handleSessionStatus } from "@/server/auth-handlers";
import { getAuthDeps } from "@/server/auth-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Who is signed in. Does not extend the session. */
export async function GET(request: Request) {
  return handleSessionStatus(request, getAuthDeps());
}

/** Tab heartbeat. */
export async function POST(request: Request) {
  return handleHeartbeat(request, getAuthDeps());
}
