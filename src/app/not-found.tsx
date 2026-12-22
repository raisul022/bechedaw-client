import React from 'react';
import Link from 'next/link';
import { Home, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
        <SearchX className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-4xl font-black text-slate-900">404 — Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The page or listing you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          <Home className="h-4 w-4" /> Return to Homepage
        </Link>
        <Link
          href="/listings"
          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Browse Listings
        </Link>
      </div>
    </div>
  );
}
