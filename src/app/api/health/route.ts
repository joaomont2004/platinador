import { sql } from "drizzle-orm";
import { connection, NextResponse } from "next/server";
import { db } from "@/db";

/** Para o UptimeRobot: 200 se o app e o banco respondem, 503 se não. */
export async function GET() {
  await connection();
  const started = Date.now();
  try {
    await db.execute(sql`select 1`);
    return NextResponse.json(
      { ok: true, db: "ok", ms: Date.now() - started },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error(
      "[health] banco indisponível",
      err instanceof Error ? err.message : err,
    );
    return NextResponse.json(
      { ok: false, db: "erro" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
