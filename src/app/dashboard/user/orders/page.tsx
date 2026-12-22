'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, Star } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch, formatBDT } from '@/lib/api';
import { Order } from '@/types';
import { toast } from 'sonner';

function MyOrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    apiFetch<Order[]>('/api/orders/my-purchases')
      .then((res) => setOrders(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const markDelivered = async (orderId: string) => {
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'delivered' }),
      });
      toast.success('Order marked as delivered! You can now leave a review.');
      loadOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update order');
    }
  };

  return (
    <DashboardShell role="user" title="My Orders">
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">No orders placed yet</p>
          <Link
            href="/listings"
            className="mt-4 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    #{order._id.slice(-8)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {order.listingSnapshot?.title}
                  </td>
                  <td className="px-4 py-3 font-bold text-teal-700">{formatBDT(order.amount)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        order.paymentStatus === 'paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-700">{order.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {order.status === 'shipped' && (
                        <button
                          type="button"
                          onClick={() => markDelivered(order._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mark Delivered
                        </button>
                      )}
                      {order.status === 'delivered' && !order.hasReviewed && (
                        <Link
                          href={`/dashboard/user/orders/${order._id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                        >
                          <Star className="h-3.5 w-3.5" /> Review
                        </Link>
                      )}
                      <Link
                        href={`/dashboard/user/orders/${order._id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" /> Details
                      </Link>
                    </div>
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

export default function UserOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={['user', 'seller', 'admin']}>
      <MyOrdersContent />
    </ProtectedRoute>
  );
}
