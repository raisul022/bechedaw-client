'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Truck } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch, formatBDT } from '@/lib/api';
import { Order } from '@/types';
import { toast } from 'sonner';

function SellerSalesContent() {
  const [sales, setSales] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSales = () => {
    setLoading(true);
    apiFetch<Order[]>('/api/orders/my-sales')
      .then((res) => setSales(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSales();
  }, []);

  const updateOrderStatus = async (orderId: string, status: 'shipped' | 'delivered') => {
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success(`Order marked as ${status}`);
      loadSales();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  return (
    <DashboardShell role="seller" title="My Sales (Orders Received)">
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : sales.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No orders received yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {order.listingSnapshot?.title}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">{order.buyerName}</p>
                    <p>{order.shippingAddress?.city}</p>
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
                    <div className="flex justify-end gap-2">
                      {order.paymentStatus === 'paid' && order.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order._id, 'shipped')}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                          <Truck className="h-3.5 w-3.5" /> Mark Shipped
                        </button>
                      )}
                      {order.status === 'shipped' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order._id, 'delivered')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mark Delivered
                        </button>
                      )}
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

export default function SellerSalesPage() {
  return (
    <ProtectedRoute allowedRoles={['seller', 'admin']}>
      <SellerSalesContent />
    </ProtectedRoute>
  );
}
