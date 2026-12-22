'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, Store, XCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { SellerApplication } from '@/types';
import { toast } from 'sonner';

export default function BecomeSellerPage() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();

  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [fetchingApp, setFetchingApp] = useState(true);
  const [businessName, setBusinessName] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [nidOrDocument, setNidOrDocument] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setFetchingApp(false);
      return;
    }
    if (user.role === 'seller' && user.sellerStatus === 'approved') {
      router.replace('/dashboard/seller');
      return;
    }
    apiFetch<SellerApplication | null>('/api/seller-applications/me')
      .then((res) => setApplication(res.data))
      .catch(() => {})
      .finally(() => setFetchingApp(false));
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<SellerApplication>('/api/seller-applications', {
        method: 'POST',
        body: JSON.stringify({ businessName, businessDescription, nidOrDocument }),
      });
      setApplication(res.data);
      await refreshUser();
      toast.success('Seller application submitted! An admin will review it shortly.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || fetchingApp) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-teal-700 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Store className="mx-auto h-12 w-12 text-teal-700" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Become a Verified Seller</h1>
        <p className="mt-2 text-sm text-slate-600">
          Please sign in to your Bechedaw account or register as a seller to submit your
          verification application.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/login"
            className="rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Sign In
          </Link>
          <Link
            href="/register?role=seller"
            className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700"
          >
            Register as Seller
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Become a Verified Seller</h1>
            <p className="text-sm text-slate-600">
              Submit your business &amp; identity details for admin verification
            </p>
          </div>
        </div>

        {application && application.status === 'pending' && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2.5 text-amber-800">
              <Clock className="h-5 w-5" />
              <h2 className="font-bold">Application Under Review</h2>
            </div>
            <p className="mt-2 text-sm text-amber-900">
              Your application for <strong>{application.businessName}</strong> is currently pending
              admin approval. You will receive a notification as soon as it is reviewed.
            </p>
          </div>
        )}

        {application && application.status === 'approved' && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="font-bold">Application Approved!</h2>
            </div>
            <p className="mt-2 text-sm text-emerald-900">
              You are now an approved seller. Access your Seller Dashboard to create listings.
            </p>
            <Link
              href="/dashboard/seller"
              className="mt-4 inline-block rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white"
            >
              Go to Seller Dashboard
            </Link>
          </div>
        )}

        {application && application.status === 'rejected' && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5">
            <div className="flex items-center gap-2.5 text-rose-800">
              <XCircle className="h-5 w-5" />
              <h2 className="font-bold">Previous Application Rejected</h2>
            </div>
            <p className="mt-1 text-sm text-rose-900">
              Please update your business details and NID/document reference below to re-apply.
            </p>
          </div>
        )}

        {(!application || application.status === 'rejected') && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700">Business / Store Name *</label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Dhaka Tech & Living"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Business Description *
              </label>
              <textarea
                required
                rows={4}
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Describe what types of pre-owned goods you plan to sell..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                NID Number or Verification Document URL *
              </label>
              <input
                type="text"
                required
                value={nidOrDocument}
                onChange={(e) => setNidOrDocument(e.target.value)}
                placeholder="NID-1995XXXXXXXXX or document link"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Seller Application'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
