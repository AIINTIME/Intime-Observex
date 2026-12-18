import { getDb } from "@/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  let database: "ok" | "error" = "ok";
  try {
    await getDb().$queryRaw`SELECT 1`;
  } catch {
    database = "error";
  }
  const status = database === "ok" ? "ok" : "degraded";
  return Response.json(
    { status, app: "ok", database, time: new Date().toISOString() },
    { status: database === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
