'use client';

import React, { useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { apiFetch } from '@/lib/api';
import { Review } from '@/types';
import { toast } from 'sonner';

function ManageReviewsContent() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);

  const loadReviews = () => {
    setLoading(true);
    apiFetch<Review[]>('/api/reviews/admin/all')
      .then((res) => setReviews(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/reviews/admin/${deleteTarget._id}`, { method: 'DELETE' });
      toast.success('Review removed');
      setDeleteTarget(null);
      loadReviews();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete review');
    }
  };

  return (
    <DashboardShell role="admin" title="Manage Reviews">
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No reviews found on the platform.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div key={rev._id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{rev.listingTitle}</h3>
                  <p className="text-xs text-slate-500">
                    By {rev.reviewerName} · Seller: {rev.sellerName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(rev)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 flex items-center gap-1 text-amber-500">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-700">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Review?"
        description="Are you sure you want to remove this review for violating platform guidelines?"
        confirmLabel="Remove Review"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminReviewsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <ManageReviewsContent />
    </ProtectedRoute>
  );
}
