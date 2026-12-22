'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, CreditCard, Printer, Star } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch, formatBDT } from '@/lib/api';
import { Order, PaymentRecord, Review } from '@/types';
import { toast } from 'sonner';

interface OrderDetailsData extends Order {
  seller?: { name: string; businessName?: string; email?: string; phone?: string };
  payment?: PaymentRecord | null;
  review?: Review | null;
}

function OrderDetailsContent() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrder = useCallback(() => {
    if (!params?.id) return;
    apiFetch<OrderDetailsData>(`/api/orders/${params.id}`)
      .then((res) => setOrder(res.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [params?.id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleMarkDelivered = async () => {
    if (!order) return;
    try {
      await apiFetch(`/api/orders/${order._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'delivered' }),
      });
      toast.success('Order marked as delivered!');
      loadOrder();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update order');
    }
  };

  const handleRetryPayment = async () => {
    if (!order) return;
    try {
      const res = await apiFetch<{ url: string }>('/api/payments/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ orderId: order._id }),
      });
      if (res.data.url) window.location.href = res.data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to start payment');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setSubmittingReview(true);
    try {
      await apiFetch('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({ orderId: order._id, rating, comment }),
      });
      toast.success('Review submitted! Thank you for your feedback.');
      loadOrder();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <DashboardShell role="user" title="Order Details">
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : !order ? (
        <p className="text-sm text-slate-600">Order not found.</p>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6">
            <div>
              <p className="font-mono text-xs text-slate-500">Order #{order._id}</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {order.listingSnapshot?.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Seller: {order.seller?.businessName || order.seller?.name || 'Verified Seller'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 no-print">
              {order.paymentStatus === 'unpaid' && order.status !== 'cancelled' && (
                <button
                  type="button"
                  onClick={handleRetryPayment}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  <CreditCard className="h-4 w-4" /> Complete Payment
                </button>
              )}
              {order.status === 'shipped' && (
                <button
                  type="button"
                  onClick={handleMarkDelivered}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" /> Mark as Delivered
                </button>
              )}
              {order.paymentStatus === 'paid' && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-4 w-4" /> Download Receipt
                </button>
              )}
            </div>
          </div>

          {/* Order Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Order Timeline</h3>
            <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
              {(['pending', 'confirmed', 'shipped', 'delivered'] as const).map((step, idx) => {
                const stages = ['pending', 'confirmed', 'shipped', 'delivered'];
                const currentIdx = stages.indexOf(order.status);
                const done = currentIdx >= idx;
                return (
                  <div
                    key={step}
                    className={`rounded-xl border p-3 font-semibold capitalize ${
                      done
                        ? 'border-teal-500 bg-teal-50 text-teal-800'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {step}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary & Payment Receipt */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm">
              <h3 className="font-bold text-slate-900">Shipping Address</h3>
              <p className="mt-2 font-medium text-slate-800">{order.shippingAddress?.fullName}</p>
              <p className="text-slate-600">{order.shippingAddress?.phone}</p>
              <p className="text-slate-600">
                {order.shippingAddress?.address}, {order.shippingAddress?.city}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm">
              <h3 className="font-bold text-slate-900">Payment Summary</h3>
              <div className="mt-2 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount</span>
                  <span className="font-bold text-teal-700">{formatBDT(order.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Status</span>
                  <span className="font-semibold capitalize">{order.paymentStatus}</span>
                </div>
                {order.payment && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Transaction ID</span>
                    <span className="font-mono text-xs">{order.payment.transactionId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Leave a Review if delivered and not yet reviewed */}
          {order.status === 'delivered' && !order.review && (
            <form
              onSubmit={handleSubmitReview}
              className="rounded-2xl border border-slate-200 bg-white p-6 no-print"
            >
              <h3 className="text-base font-bold text-slate-900">Leave a Review for the Seller</h3>
              <div className="mt-3 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with the product and seller..."
                className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="mt-3 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {order.review && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <h3 className="text-sm font-bold text-emerald-900">Your Submitted Review</h3>
              <p className="mt-1 text-sm text-emerald-800">
                Rating: {order.review.rating}/5 ★ — &ldquo;{order.review.comment}&rdquo;
              </p>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserOrderDetailPage() {
  return (
    <ProtectedRoute allowedRoles={['user', 'seller', 'admin']}>
      <OrderDetailsContent />
    </ProtectedRoute>
  );
}
