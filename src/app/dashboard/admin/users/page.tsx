'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Ban, CheckCircle2, Search, Store } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { apiFetch } from '@/lib/api';
import { UserProfile } from '@/types';
import { toast } from 'sonner';

function ManageUsersContent() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [banTarget, setBanTarget] = useState<UserProfile | null>(null);

  const loadUsers = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ role: 'user' });
    if (search.trim()) params.set('search', search.trim());
    apiFetch<UserProfile[]>(`/api/users/admin/all?${params.toString()}`)
      .then((res) => setUsers(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleBan = async () => {
    if (!banTarget) return;
    try {
      await apiFetch(`/api/users/admin/${banTarget._id}/ban`, {
        method: 'PATCH',
        body: JSON.stringify({ isBanned: !banTarget.isBanned }),
      });
      toast.success(banTarget.isBanned ? 'User unbanned' : 'User banned');
      setBanTarget(null);
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    }
  };

  const handlePromote = async (userId: string) => {
    try {
      await apiFetch(`/api/users/admin/${userId}/promote`, { method: 'PATCH' });
      toast.success('User promoted to approved Seller!');
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Promotion failed');
    }
  };

  return (
    <DashboardShell role="admin" title="Manage Users">
      <div className="mb-6 flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{u.name}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.isBanned ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {u.isBanned ? 'Banned' : 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handlePromote(u._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        <Store className="h-3.5 w-3.5" /> Promote to Seller
                      </button>
                      <button
                        type="button"
                        onClick={() => setBanTarget(u)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          u.isBanned
                            ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                            : 'border-rose-200 text-rose-600 hover:bg-rose-50'
                        }`}
                      >
                        {u.isBanned ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Unban
                          </>
                        ) : (
                          <>
                            <Ban className="h-3.5 w-3.5" /> Ban
                          </>
                        )}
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
        open={Boolean(banTarget)}
        title={banTarget?.isBanned ? 'Unban User?' : 'Ban User?'}
        description={`Are you sure you want to ${
          banTarget?.isBanned ? 'restore access for' : 'suspend'
        } ${banTarget?.name}?`}
        confirmLabel={banTarget?.isBanned ? 'Unban' : 'Ban User'}
        onConfirm={handleToggleBan}
        onCancel={() => setBanTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <ManageUsersContent />
    </ProtectedRoute>
  );
}
