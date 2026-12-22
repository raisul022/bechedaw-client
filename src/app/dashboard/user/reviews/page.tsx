'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Order, Review } from '@/types';

function MyReviewsContent() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [eligibleOrders, setEligibleOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<Review[]>('/api/reviews/my-reviews'),
      apiFetch<Order[]>('/api/orders/my-purchases'),
    ])
      .then(([revRes, ordRes]) => {
        setReviews(revRes.data || []);
        setEligibleOrders(
          (ordRes.data || []).filter((o) => o.status === 'delivered' && !o.hasReviewed)
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="user" title="My Reviews">
      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="space-y-8">
          {eligibleOrders.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h2 className="text-sm font-bold text-amber-900">
                Delivered Orders Awaiting Your Review
              </h2>
              <div className="mt-3 space-y-2">
                {eligibleOrders.map((o) => (
                  <div
                    key={o._id}
                    className="flex items-center justify-between rounded-xl bg-white p-3 text-sm"
                  >
                    <span className="font-medium text-slate-900">{o.listingSnapshot?.title}</span>
                    <Link
                      href={`/dashboard/user/orders/${o._id}`}
                      className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Write Review
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">Submitted Reviews</h2>
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                You haven&apos;t submitted any reviews yet. Only delivered orders can be reviewed.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {reviews.map((rev) => (
                  <div key={rev._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">{rev.listingTitle}</h3>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400" /> {rev.rating}/5
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{rev.comment}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserReviewsPage() {
  return (
    <ProtectedRoute allowedRoles={['user', 'seller', 'admin']}>
      <MyReviewsContent />
    </ProtectedRoute>
  );
}
