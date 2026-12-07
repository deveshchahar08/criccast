// app/api/admin/sync/route.js — POST: manual "Sync Now" from the admin panel.
// Token-guarded (x-admin-token). The sync core lives in lib/runSync.js,
// shared with Vercel Cron (GET /api/cron/sync).
import { NextResponse } from "next/server";
import { checkAdminToken } from "@/lib/adminAuth";
import { runSync } from "@/lib/runSync";

export async function POST(request) {
  const auth = checkAdminToken(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 });
  try {
    const data = await runSync();
    // No cache bust after sync: pages refresh on their ISR timers.
    // Busting 5 heavy list pages after every sync was a major share
    // of the CPU burn that got the site paused. (CPU pass, Nov 2026.)
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: e.message || "Sync failed." },
      { status: e.statusCode || 500 }
    );
  }
}
