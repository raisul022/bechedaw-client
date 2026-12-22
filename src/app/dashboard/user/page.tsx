'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CreditCard, Heart, Package, Star } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch, formatBDT } from '@/lib/api';
import { NotificationItem, Order, Review } from '@/types';

interface UserAnalytics {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  recentOrders: Order[];
  recentReviews: Review[];
}

function UserOverviewContent() {
  const [data, setData] = useState<UserAnalytics | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<UserAnalytics>('/api/analytics/user'),
      apiFetch<NotificationItem[]>('/api/notifications'),
    ])
      .then(([analyticsRes, notifRes]) => {
        setData(analyticsRes.data);
        setNotifications(notifRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="user" title="Buyer Dashboard Overview">
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Orders Placed
                </span>
                <Package className="h-5 w-5 text-teal-700" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {data?.totalOrders ?? 0}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Amount Spent
                </span>
                <CreditCard className="h-5 w-5 text-teal-700" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-teal-700">
                {formatBDT(data?.totalSpent ?? 0)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Wishlist Count
                </span>
                <Heart className="h-5 w-5 text-rose-500" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {data?.wishlistCount ?? 0}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Recent Orders */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
                <Link
                  href="/dashboard/user/orders"
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  View all
                </Link>
              </div>
              {!data?.recentOrders?.length ? (
                <p className="mt-6 text-sm text-slate-500">You have not placed any orders yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {data.recentOrders.map((o) => (
                    <Link
                      key={o._id}
                      href={`/dashboard/user/orders/${o._id}`}
                      className="flex items-center justify-between py-3 transition hover:bg-slate-50"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {o.listingSnapshot?.title}
                        </p>
                        <p className="text-xs capitalize text-slate-500">
                          Order: {o.status} · Payment: {o.paymentStatus}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-teal-700">
                        {formatBDT(o.amount)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Reviews & Notifications */}
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Recent Reviews</h2>
                  <Link
                    href="/dashboard/user/reviews"
                    className="text-xs font-semibold text-teal-700 hover:underline"
                  >
                    Manage
                  </Link>
                </div>
                {!data?.recentReviews?.length ? (
                  <p className="mt-4 text-sm text-slate-500">No reviews submitted yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {data.recentReviews.map((r) => (
                      <div key={r._id} className="rounded-xl bg-slate-50 p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{r.listingTitle}</span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                            <Star className="h-3.5 w-3.5 fill-amber-400" /> {r.rating}/5
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {notifications.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <Bell className="h-4 w-4 text-teal-700" /> Recent Notifications
                  </h2>
                  <div className="mt-3 space-y-2">
                    {notifications.slice(0, 4).map((n) => (
                      <div key={n._id} className="rounded-xl bg-slate-50 p-3 text-xs">
                        <p className="font-bold text-slate-900">{n.title}</p>
                        <p className="mt-0.5 text-slate-600">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export default function UserDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['user', 'admin']}>
      <UserOverviewContent />
    </ProtectedRoute>
  );
}
