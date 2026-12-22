'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { apiFetch, formatBDT } from '@/lib/api';
import { Order } from '@/types';
import { toast } from 'sonner';

function ManageOrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [refundTarget, setRefundTarget] = useState<Order | null>(null);

  const loadOrders = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (statusFilter) params.set('status', statusFilter);

    apiFetch<Order[]>(`/api/orders/admin/all?${params.toString()}`)
      .then((res) => setOrders(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefund = async () => {
    if (!refundTarget) return;
    try {
      await apiFetch(`/api/orders/${refundTarget._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'refunded' }),
      });
      toast.success('Order refunded successfully');
      setRefundTarget(null);
      loadOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Refund failed');
    }
  };

  return (
    <DashboardShell role="admin" title="Manage Orders">
      <div className="mb-6 flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order ID, product, or buyer..."
          className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-teal-600"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Buyer / Seller</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3 font-mono text-xs">#{o._id.slice(-8)}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{o.listingSnapshot?.title}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p>Buyer: {o.buyerName}</p>
                    <p>Seller: {o.sellerName}</p>
                  </td>
                  <td className="px-4 py-3 font-bold text-teal-700">{formatBDT(o.amount)}</td>
                  <td className="px-4 py-3 capitalize">{o.paymentStatus}</td>
                  <td className="px-4 py-3 capitalize">{o.status}</td>
                  <td className="px-4 py-3 text-right">
                    {o.paymentStatus === 'paid' && o.status !== 'refunded' && (
                      <button
                        type="button"
                        onClick={() => setRefundTarget(o)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Process Refund?"
        description={`Mark order #${refundTarget?._id.slice(-8)} (${formatBDT(
          refundTarget?.amount || 0
        )}) as refunded?`}
        confirmLabel="Refund Order"
        onConfirm={handleRefund}
        onCancel={() => setRefundTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <ManageOrdersContent />
    </ProtectedRoute>
  );
}
