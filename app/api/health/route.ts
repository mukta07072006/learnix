import { databaseConfigured, getPool } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { bkashConfigured } from "@/lib/server/payments/bkash";

export const dynamic = "force-dynamic";

export async function GET() {
  let database: "not_configured" | "ok" | "error" = "not_configured";
  if (databaseConfigured()) {
    try {
      await getPool().query("SELECT 1");
      database = "ok";
    } catch {
      database = "error";
    }
  }
  return json(
    {
      ok: database !== "error",
      database,
      payments: bkashConfigured() ? "configured" : "not_configured",
      time: new Date().toISOString(),
    },
    database === "error" ? 503 : 200
  );
}
