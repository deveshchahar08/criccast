// app/api/series/route.js — public series list (for filter chips)
import { NextResponse } from 'next/server';
import { getAllSeries } from '@/lib/queries';

export async function GET() {
  const { series } = await getAllSeries();
  const res = NextResponse.json({ series });
  // Edge cache (audit pass, Dec 2026): the visible series list changes
  // only when a series gains/loses a verified visible match — 2 min
  // shared cache + 10 min stale-while-revalidate keeps repeat hits off
  // the function.
  res.headers.set(
    'Cache-Control',
    'public, s-maxage=120, stale-while-revalidate=600'
  );
  return res;
}
