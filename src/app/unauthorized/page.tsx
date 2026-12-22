import React from 'react';
import Link from 'next/link';
import { Home, ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-3xl font-black text-slate-900">403 — Unauthorized Access</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        You do not have the required role or permissions to view this page.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          <Home className="h-4 w-4" /> Return to Homepage
        </Link>
        <Link
          href="/login"
          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Switch Account
        </Link>
      </div>
    </div>
  );
}
