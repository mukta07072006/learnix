import { requireUser } from "@/lib/server/auth";
import { getPool } from "@/lib/server/db";
import type { Queryable } from "@/lib/server/db";
import { errorResponse, json } from "@/lib/server/http";
import { walletSummary } from "@/lib/server/wallet";

export const dynamic = "force-dynamic";

/** Balance is never shown without its transaction history (Blueprint UX rule 6). */
export async function GET(request: Request) {
  try {
    const user = await requireUser(request, ["student", "teacher", "admin"]);
    const summary = await walletSummary(getPool() as unknown as Queryable, user.id);
    return json(summary);
  } catch (error) {
    return errorResponse(error);
  }
}
