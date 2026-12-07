// app/api/admin/matches/[id]/verify/route.js
// "Mark verified" — stamps verifiedAt = now. This is the human-approval step:
// broadcast info NEVER auto-publishes without it.
import { NextResponse } from 'next/server';
import { checkAdminToken } from '@/lib/adminAuth';
import { dbConnect, hasDb } from '@/lib/db';
import Match from '@/models/Match';
import { bustMatchPage } from '@/lib/bustCache';

export async function POST(request, { params }) {
  const auth = checkAdminToken(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 });
  if (!hasDb())
    return NextResponse.json({ error: 'No database connected.' }, { status: 503 });
  const { id } = await params;
  await dbConnect();
  const updated = await Match.findByIdAndUpdate(
    id,
    { verifiedAt: new Date() },
    { new: true }
  );
  if (!updated) return NextResponse.json({ error: 'Match not found' }, { status: 404 });
  bustMatchPage(id);
  return NextResponse.json({ match: updated });
}
