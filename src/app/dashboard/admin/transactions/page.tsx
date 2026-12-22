'use client';

import React, { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch, formatBDT } from '@/lib/api';
import { PaymentRecord } from '@/types';

function ManageTransactionsContent() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<PaymentRecord[]>('/api/payments/admin/all')
      .then((res) => setPayments(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <DashboardShell role="admin" title="Payment Transactions">
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <span className="text-xs font-semibold uppercase text-slate-500">
          Verified Platform Revenue
        </span>
        <p className="mt-1 text-3xl font-black text-teal-700">{formatBDT(totalRevenue)}</p>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Seller</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                    {p.transactionId}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    #{p.orderId.slice(-8)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{p.buyerName}</td>
                  <td className="px-4 py-3 text-slate-700">{p.sellerName}</td>
                  <td className="px-4 py-3 font-bold text-teal-700">{formatBDT(p.amount)}</td>
                  <td className="px-4 py-3 uppercase text-xs text-slate-600">{p.method}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        p.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : p.status === 'pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminTransactionsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <ManageTransactionsContent />
    </ProtectedRoute>
  );
}
