'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Sparkles, Trash2, X } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { apiFetch, formatBDT } from '@/lib/api';
import { Listing } from '@/types';
import { toast } from 'sonner';

function ManageListingsContent() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);

  const loadListings = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());

    apiFetch<Listing[]>(`/api/listings/admin/all?${params.toString()}`)
      .then((res) => setListings(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [statusFilter, search]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await apiFetch(`/api/listings/admin/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success(`Listing ${status}`);
      loadListings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const toggleFeature = async (item: Listing) => {
    try {
      await apiFetch(`/api/listings/admin/${item._id}/feature`, {
        method: 'PATCH',
        body: JSON.stringify({ isFeatured: !item.isFeatured }),
      });
      toast.success(item.isFeatured ? 'Removed from featured' : 'Marked as featured');
      loadListings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update feature status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/listings/${deleteTarget._id}`, { method: 'DELETE' });
      toast.success('Listing removed');
      setDeleteTarget(null);
      loadListings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove listing');
    }
  };

  return (
    <DashboardShell role="admin" title="Manage Listings">
      <div className="mb-6 flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title or location..."
          className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-teal-600"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="sold">Sold</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Listing</th>
                <th className="px-4 py-3">Seller</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listings.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500">
                      {item.categoryName} · {item.location}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{item.sellerName}</td>
                  <td className="px-4 py-3 font-bold text-teal-700">{formatBDT(item.price)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        item.status === 'approved' || item.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : item.status === 'pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      {item.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(item._id, 'approved')}
                            title="Approve"
                            className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(item._id, 'rejected')}
                            title="Reject"
                            className="rounded-lg bg-rose-600 p-1.5 text-white hover:bg-rose-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleFeature(item)}
                        title="Toggle Featured"
                        className={`rounded-lg border p-1.5 ${
                          item.isFeatured
                            ? 'border-amber-300 bg-amber-50 text-amber-600'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        title="Remove Listing"
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
        title="Remove Listing?"
        description={`Remove "${deleteTarget?.title}" from the platform?`}
        confirmLabel="Remove"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminListingsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <ManageListingsContent />
    </ProtectedRoute>
  );
}
