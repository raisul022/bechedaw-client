'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { SellerApplication, UserProfile } from '@/types';
import { toast } from 'sonner';

function ManageSellersContent() {
  const [sellers, setSellers] = useState<UserProfile[]>([]);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ role: 'seller' });
    if (statusFilter) params.set('sellerStatus', statusFilter);

    Promise.all([
      apiFetch<UserProfile[]>(`/api/users/admin/all?${params.toString()}`),
      apiFetch<SellerApplication[]>('/api/seller-applications'),
    ])
      .then(([sellersRes, appsRes]) => {
        setSellers(sellersRes.data || []);
        setApplications(appsRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSellerStatus = async (userId: string, sellerStatus: 'approved' | 'rejected') => {
    try {
      await apiFetch(`/api/users/admin/${userId}/seller-status`, {
        method: 'PATCH',
        body: JSON.stringify({ sellerStatus }),
      });
      toast.success(`Seller ${sellerStatus}`);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update seller');
    }
  };

  const handleApplicationDecision = async (appId: string, status: 'approved' | 'rejected') => {
    try {
      await apiFetch(`/api/seller-applications/${appId}/decision`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success(`Application ${status}`);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to process application');
    }
  };

  const pendingApps = applications.filter((a) => a.status === 'pending');

  return (
    <DashboardShell role="admin" title="Manage Sellers & Applications">
      {/* Pending Seller Applications */}
      {pendingApps.length > 0 && (
        <section className="mb-8">
          <h2 className="text-base font-bold text-slate-900">
            Pending Seller Upgrade Applications ({pendingApps.length})
          </h2>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {pendingApps.map((app) => (
              <div key={app._id} className="rounded-2xl border border-amber-200 bg-white p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">{app.businessName}</h3>
                    <p className="text-xs text-slate-500">
                      Applicant: {app.applicant?.name} ({app.applicant?.email})
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                    Pending
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{app.businessDescription}</p>
                <p className="mt-2 font-mono text-xs text-slate-500">Doc: {app.nidOrDocument}</p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplicationDecision(app._id, 'approved')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplicationDecision(app._id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Seller Accounts */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">All Seller Accounts</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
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
                <th className="px-4 py-3">Seller</th>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Seller Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sellers.map((s) => (
                <tr key={s._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{s.businessName || '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        s.sellerStatus === 'approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : s.sellerStatus === 'pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {s.sellerStatus || 'pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {s.sellerStatus !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleSellerStatus(s._id, 'approved')}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                      )}
                      {s.sellerStatus !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleSellerStatus(s._id, 'rejected')}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          {s.sellerStatus === 'approved' ? 'Suspend' : 'Reject'}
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

export default function AdminSellersPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <ManageSellersContent />
    </ProtectedRoute>
  );
}
