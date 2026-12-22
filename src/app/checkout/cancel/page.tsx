'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { XCircle } from 'lucide-react';

function CancelContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 text-center">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Payment Cancelled</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your payment was not completed. You can retry payment anytime from your orders page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href={orderId ? `/dashboard/user/orders/${orderId}` : '/dashboard/user/orders'}
            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            View Order
          </Link>
          <Link
            href="/listings"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
          >
            Browse Listings
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutCancelPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <CancelContent />
    </Suspense>
  );
}
