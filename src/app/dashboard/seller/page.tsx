'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, DollarSign, Package, PlusCircle, ShoppingBag, Truck, XCircle } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, formatBDT } from '@/lib/api';
import { Order } from '@/types';

interface SellerAnalytics {
  listings: { total: number; active: number; pending: number; sold: number };
  totalOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  monthlyRevenue: Array<{ month: string; revenue: number; orders: number }>;
  recentOrders: Order[];
}

function SellerOverviewContent() {
  const { user } = useAuth();
  const [data, setData] = useState<SellerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  const isApproved = user?.role === 'admin' || user?.sellerStatus === 'approved';

  useEffect(() => {
    if (!isApproved) {
      setLoading(false);
      return;
    }
    apiFetch<SellerAnalytics>('/api/analytics/seller')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isApproved]);

  if (!isApproved) {
    return (
      <DashboardShell role="seller" title="Seller Verification Status">
        <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          {user?.sellerStatus === 'rejected' ? (
            <>
              <XCircle className="mx-auto h-12 w-12 text-rose-500" />
              <h2 className="mt-4 text-2xl font-bold text-slate-900">Seller Account Not Approved</h2>
              <p className="mt-2 text-sm text-slate-600">
                Your seller registration was rejected or suspended. Please contact support or submit
                a new application.
              </p>
            </>
          ) : (
            <>
              <Clock className="mx-auto h-12 w-12 text-amber-500" />
              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                Seller Account Pending Approval
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Thank you for registering as a seller on Bechedaw.com! An administrator is currently
                reviewing your account. You will unlock listing creation and sales tools as soon as
                you are approved.
              </p>
            </>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/listings"
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Browse Marketplace
            </Link>
            <Link
              href="/dashboard/seller/purchases"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
            >
              View My Purchases
            </Link>
          </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell role="seller" title="Seller Dashboard Overview">
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600">
              Manage your listings, shipments, and revenue analytics.
            </p>
            <Link
              href="/dashboard/seller/listings/create"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <PlusCircle className="h-4 w-4" /> Create New Listing
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Orders Received
                </span>
                <Package className="h-5 w-5 text-teal-700" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {data?.totalOrders ?? 0}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">Sales Revenue</span>
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-teal-700">
                {formatBDT(data?.totalRevenue ?? 0)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Pending Shipments
                </span>
                <Truck className="h-5 w-5 text-amber-500" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {data?.pendingShipments ?? 0}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Monthly Revenue Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">Monthly Revenue Trends</h2>
              <div className="mt-4 h-64">
                {data?.monthlyRevenue?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#0F766E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No paid sales data yet
                  </div>
                )}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Recent Sales Orders</h2>
                <Link
                  href="/dashboard/seller/sales"
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  View all
                </Link>
              </div>
              {!data?.recentOrders?.length ? (
                <p className="mt-6 text-sm text-slate-500">No sales orders received yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {data.recentOrders.map((o) => (
                    <div key={o._id} className="flex items-center justify-between py-3">
                      <div className="min-w-0 pr-3">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {o.listingSnapshot?.title}
                        </p>
                        <p className="text-xs capitalize text-slate-500">
                          Status: {o.status} · Payment: {o.paymentStatus}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-teal-700">
                        {formatBDT(o.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export default function SellerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['seller', 'admin']}>
      <SellerOverviewContent />
    </ProtectedRoute>
  );
}
