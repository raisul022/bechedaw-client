'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { ListingCard } from '@/components/ListingCard';
import { apiFetch } from '@/lib/api';
import { Listing } from '@/types';

function WishlistContent() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Listing[]>('/api/users/me/wishlist')
      .then((res) => setItems(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="user" title="My Wishlist">
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">Your wishlist is empty</p>
          <p className="mt-1 text-sm text-slate-500">
            Tap the heart icon on any listing to save it for later.
          </p>
          <Link
            href="/listings"
            className="mt-4 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ListingCard key={item._id} listing={item} />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

export default function UserWishlistPage() {
  return (
    <ProtectedRoute allowedRoles={['user', 'seller', 'admin']}>
      <WishlistContent />
    </ProtectedRoute>
  );
}
