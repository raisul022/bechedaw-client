'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { apiFetch, formatBDT } from '@/lib/api';
import { Order, PaymentRecord } from '@/types';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id') || '';
  const orderId = searchParams.get('order_id') || '';

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying your payment with the server...');
  const [payment, setPayment] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    if (!sessionId || !orderId) {
      setStatus('error');
      setMessage('Missing payment session or order reference.');
      return;
    }

    apiFetch<{ order: Order; payment: PaymentRecord }>('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify({ sessionId, orderId }),
    })
      .then((res) => {
        setPayment(res.data.payment);
        setStatus('success');
        setMessage('Payment verified and order confirmed!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Payment verification failed');
      });
  }, [sessionId, orderId]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-14">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {status === 'verifying' && (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-teal-700" />
            <h1 className="mt-4 text-xl font-bold text-slate-900">Verifying Payment...</h1>
            <p className="mt-2 text-sm text-slate-600">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Payment Successful!</h1>
            <p className="mt-2 text-sm text-slate-600">{message}</p>

            {payment && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs">
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono font-bold text-slate-900">{payment.transactionId}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Amount Paid</span>
                  <span className="font-bold text-teal-700">{formatBDT(payment.amount)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Status</span>
                  <span className="font-semibold uppercase text-emerald-700">{payment.status}</span>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href={`/dashboard/user/orders/${orderId}`}
                className="rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                View Order &amp; Receipt
              </Link>
              <Link
                href="/listings"
                className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Continue Shopping
              </Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <XCircle className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">Verification Failed</h1>
            <p className="mt-2 text-sm text-slate-600">{message}</p>
            <Link
              href="/dashboard/user/orders"
              className="mt-6 inline-block rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white"
            >
              Go to My Orders
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
        <SuccessContent />
      </Suspense>
    </ProtectedRoute>
  );
}
