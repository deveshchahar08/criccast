// lib/bustCache.js — TARGETED cache busts (CPU pass, Nov 17 2026).
//
// Before this pass, every mutating route called bustSiteCache(), which
// revalidated the 5 heavy list pages (/, /fixtures, /series, /news,
// /news/all) after EVERY write — one verify or publish forced full
// regenerations of all five, the 4×-daily sync did the same, and even
// every PWA install event (app-event) busted all five. That
// regeneration storm is what burned through Vercel Hobby's 4h/month
// Active CPU quota (4h13m used → the whole deployment was paused on
// Nov 8, 2026).
//
// New rule: a write busts ONLY the changed item's own page. List pages
// are never busted on writes any more — they refresh on their ISR
// timers (30 min), which is what the timers are for. Item pages:
//   - match page   /match/<id>     (ISR 1h)
//   - series page  /series/<slug>  (ISR 30 min)
// News post pages need no bust at all: /news/<slug> is force-dynamic,
// so a publish/edit/delete shows the moment it lands; only the news
// LISTS were ever cached, and they now ride their timers like the
// rest. The one deliberate exception is the home-page note (admin
// settings): that text lives only on /, so settings busts / alone.
//
// bustSiteCache() survives as a no-op on purpose: the name stays
// valid for any caller not yet converted, and "no list bust" IS the
// new behaviour — never resurrect the 5-page sweep.
//
// Wrapped in try/catch on purpose: revalidatePath can only run inside
// a request/render scope, and a cache hiccup must NEVER fail the
// mutation itself — worst case a page refreshes on its ISR timer.
import { revalidatePath } from 'next/cache';

function bust(path) {
  try {
    revalidatePath(path);
  } catch {
    /* never let a cache bust break the write that triggered it */
  }
}

// A match was verified / edited / deleted — refresh its own page only.
export function bustMatchPage(id) {
  if (id) bust(`/match/${id}`);
}

// A series was edited / deleted, or its matches were bulk-verified —
// refresh the series' own page only. Callers pass the slug
// (lib/queries' seriesSlug(name)).
export function bustSeriesPage(slug) {
  if (slug) bust(`/series/${slug}`);
}

// The home-page note strip (admin settings) lives only on /.
export function bustHomePage() {
  bust('/');
}

// Legacy name — intentionally busts nothing now. See the header:
// list pages refresh on their ISR timers, item pages via the
// targeted helpers above.
export function bustSiteCache() {}
