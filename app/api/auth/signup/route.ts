import { handleSignup } from "@/server/auth-handlers";
import { getAuthDeps } from "@/server/auth-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleSignup(request, getAuthDeps());
}
