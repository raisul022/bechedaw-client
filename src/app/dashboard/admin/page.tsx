'use client';

import React, { useEffect, useState } from 'react';
import { CreditCard, Package, ShieldCheck, ShoppingBag, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch, formatBDT } from '@/lib/api';

interface AdminAnalytics {
  totalUsers: number;
  totalSellers: number;
  pendingSellers: number;
  approvedSellers: number;
  listings: { total: number; active: number; pending: number; sold: number; rejected: number };
  totalOrders: number;
  totalRevenue: number;
  popularCategories: Array<{ categoryId: string; name: string; count: number }>;
  monthlyTrends: Array<{ month: string; orders: number; revenue: number }>;
  sellerApplications: Array<{ status: string; count: number }>;
}

function AdminOverviewContent() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminAnalytics>('/api/analytics/admin')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="admin" title="Admin Platform Overview">
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">Total Users</span>
                <Users className="h-5 w-5 text-teal-700" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">{data?.totalUsers ?? 0}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">Total Sellers</span>
                <ShieldCheck className="h-5 w-5 text-teal-700" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {data?.totalSellers ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data?.approvedSellers ?? 0} approved · {data?.pendingSellers ?? 0} pending
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">Total Listings</span>
                <ShoppingBag className="h-5 w-5 text-teal-700" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {data?.listings.total ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data?.listings.active ?? 0} active · {data?.listings.pending ?? 0} pending ·{' '}
                {data?.listings.sold ?? 0} sold
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">Total Orders</span>
                <Package className="h-5 w-5 text-teal-700" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">{data?.totalOrders ?? 0}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Total Revenue
                </span>
                <CreditCard className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-teal-700">
                {formatBDT(data?.totalRevenue ?? 0)}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Popular Categories */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">
                Popular Categories (By Listing Count)
              </h2>
              <div className="mt-4 h-72">
                {data?.popularCategories?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.popularCategories}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" fontSize={12} />
                      <YAxis allowDecimals={false} fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0F766E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No category data available
                  </div>
                )}
              </div>
            </div>

            {/* Monthly Order & Revenue Trends */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">Monthly Order &amp; Revenue Trends</h2>
              <div className="mt-4 h-72">
                {data?.monthlyTrends?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#0F766E"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No monthly trend data yet
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminOverviewContent />
    </ProtectedRoute>
  );
}
