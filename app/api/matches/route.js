// app/api/matches/route.js — public feed: live + upcoming matches
import { NextResponse } from 'next/server';
import { getHomeMatches } from '@/lib/queries';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const { matches, sample } = await getHomeMatches({
    seriesId: searchParams.get('series') || undefined,
  });
  const res = NextResponse.json({ matches });
  if (sample) res.headers.set('x-data-source', 'sample');
  // Edge cache (audit pass, Dec 2026): this feed changes only when a
  // sync or a verify lands, and the site's own pages already ride
  // 30-min ISR timers — a 60s shared cache (+ 5 min stale-while-
  // revalidate) takes repeat API hits off the function entirely
  // without making the data meaningfully staler.
  res.headers.set(
    'Cache-Control',
    'public, s-maxage=60, stale-while-revalidate=300'
  );
  return res;
}
