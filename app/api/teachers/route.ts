import { TUTORS } from "@/lib/domain/teachers";
import { databaseConfigured, getPool } from "@/lib/server/db";
import { errorResponse, json } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIp } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/**
 * Teacher search. Cached at the edge for 30s; booking always re-checks the DB.
 * Until DATABASE_URL is set this serves the demo catalog, labelled as such.
 */
export async function GET(request: Request) {
  try {
    rateLimit(`teachers:${clientIp(request)}`, 120, 60_000);
    const subject = new URL(request.url).searchParams.get("subject");

    if (!databaseConfigured()) {
      const teachers = TUTORS.filter((t) => !subject || t.subjects.includes(subject as never));
      return json({ source: "demo", teachers }, 200, {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      });
    }

    const result = await getPool().query(
      `SELECT u.id, u.name, t.expertise, t.bio, t.status, t.rating_average,
              t.rating_count, t.sessions_taught,
              COALESCE(array_agg(ts.subject_id) FILTER (WHERE ts.subject_id IS NOT NULL), '{}') AS subjects,
              EXISTS (
                SELECT 1 FROM availability_slots s
                 WHERE s.teacher_id = u.id AND s.booking_id IS NULL
                   AND s.starts_at BETWEEN now() AND now() + interval '60 minutes'
              ) AS available_now
         FROM teacher_profiles t
         JOIN users u ON u.id = t.user_id
         LEFT JOIN teacher_subjects ts ON ts.teacher_id = u.id
        WHERE t.status IN ('provisional','active') AND u.is_active
          AND ($1::text IS NULL OR EXISTS (
                SELECT 1 FROM teacher_subjects f
                 WHERE f.teacher_id = u.id AND f.subject_id = $1))
        GROUP BY u.id, t.user_id
        ORDER BY available_now DESC, t.rating_average DESC
        LIMIT 50`,
      [subject]
    );
    return json({ source: "database", teachers: result.rows }, 200, {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
