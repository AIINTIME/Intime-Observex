import { handleDiscoveryRequest } from "@/server/discovery-handler";
import { getDiscoveryDeps } from "@/server/discovery-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleDiscoveryRequest(request, getDiscoveryDeps());
}
