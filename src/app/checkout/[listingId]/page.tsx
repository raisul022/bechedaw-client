'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CreditCard, Lock, MapPin, ShieldCheck } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, formatBDT } from '@/lib/api';
import { Listing, Order } from '@/types';
import { toast } from 'sonner';

function CheckoutContent() {
  const params = useParams<{ listingId: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState('Dhaka');

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name || '');
      setPhone((prev) => prev || user.phone || '');
      setAddress((prev) => prev || user.address || '');
    }
  }, [user]);

  useEffect(() => {
    if (!params?.listingId) return;
    apiFetch<Listing>(`/api/listings/${params.listingId}`, { auth: false })
      .then((res) => setListing(res.data))
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [params?.listingId]);

  const handlePlaceAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;

    setSubmitting(true);
    try {
      const orderRes = await apiFetch<Order>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          listingId: listing._id,
          shippingAddress: { fullName, phone, address, city },
        }),
      });

      const payRes = await apiFetch<{ url: string }>('/api/payments/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ orderId: orderRes.data._id }),
      });

      if (payRes.data.url) {
        window.location.href = payRes.data.url;
      } else {
        router.push(`/dashboard/user/orders/${orderRes.data._id}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Checkout failed');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Listing Unavailable</h1>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Secure Checkout</h1>
      <p className="mt-1 text-sm text-slate-600">
        Confirm your shipping details and complete payment via Stripe.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <form
          onSubmit={handlePlaceAndPay}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <MapPin className="h-5 w-5 text-teal-700" />
            Shipping Information
          </h2>

          <div>
            <label className="text-xs font-semibold text-slate-700">Recipient Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Phone Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+88017..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Delivery Address *</label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, Road, Area..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-teal-800 disabled:opacity-50"
          >
            <CreditCard className="h-4 w-4" />
            {submitting ? 'Redirecting to Payment Gateway...' : `Pay ${formatBDT(listing.price)}`}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            Final amount is verified server-side from database records
          </p>
        </form>

        {/* Order Summary */}
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 flex gap-3 border-b border-slate-100 pb-4">
            <img
              src={listing.images?.[0]}
              alt={listing.title}
              className="h-20 w-20 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-semibold text-slate-900">{listing.title}</p>
              <p className="mt-1 text-xs capitalize text-slate-500">
                Condition: {listing.condition}
              </p>
              <p className="mt-1 text-xs text-slate-500">{listing.location}</p>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Item Price</span>
              <span>{formatBDT(listing.price)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Platform Protection</span>
              <span className="text-emerald-700">Included</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-900">
              <span>Total</span>
              <span className="text-teal-700">{formatBDT(listing.price)}</span>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-teal-50 p-3 text-xs text-teal-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <span>
              Your payment is securely tracked. You can confirm delivery and review the seller
              once the item arrives.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutContent />
    </ProtectedRoute>
  );
}
