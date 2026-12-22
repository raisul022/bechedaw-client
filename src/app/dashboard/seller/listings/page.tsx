'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit, PlusCircle, Trash2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { apiFetch, formatBDT } from '@/lib/api';
import { Listing } from '@/types';
import { toast } from 'sonner';

function SellerListingsContent() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadListings = () => {
    setLoading(true);
    apiFetch<Listing[]>('/api/listings/seller/mine')
      .then((res) => setListings(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadListings();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/listings/${deleteTarget._id}`, { method: 'DELETE' });
      toast.success('Listing deleted');
      setDeleteTarget(null);
      loadListings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete listing');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell role="seller" title="My Listings">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-600">
          New listings require Admin approval before appearing on the public marketplace.
        </p>
        <Link
          href="/dashboard/seller/listings/create"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <PlusCircle className="h-4 w-4" /> Create Listing
        </Link>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">No listings created yet</p>
          <Link
            href="/dashboard/seller/listings/create"
            className="mt-4 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listings.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{item.title}</td>
                  <td className="px-4 py-3 font-bold text-teal-700">{formatBDT(item.price)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        item.status === 'approved' || item.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : item.status === 'pending'
                            ? 'bg-amber-50 text-amber-700'
                            : item.status === 'sold'
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.views}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/dashboard/seller/listings/${item._id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Edit className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Listing?"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? Historical order records will be preserved.`}
        confirmLabel="Delete Listing"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function SellerListingsPage() {
  return (
    <ProtectedRoute allowedRoles={['seller', 'admin']}>
      <SellerListingsContent />
    </ProtectedRoute>
  );
}
