import React from 'react';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-slate-900">Terms of Service &amp; Privacy</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-8 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-base font-bold text-slate-900">1. Verified Sellers &amp; Listings</h2>
          <p className="mt-1">
            All sellers on Bechedaw.com must be approved by an administrator before publishing
            listings. Every product listing undergoes moderation to ensure accurate descriptions,
            real pricing, and safe community standards.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-slate-900">2. Payments &amp; Refunds</h2>
          <p className="mt-1">
            Payments are processed securely via Stripe and verified server-side. Duplicate payments
            for the same order are automatically blocked. Refunds for disputed or cancelled orders
            are handled by platform administrators.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-slate-900">3. Community Reviews</h2>
          <p className="mt-1">
            Only buyers with confirmed, delivered orders may submit a rating and review (once per
            order). Fraudulent or abusive reviews may be removed by moderators.
          </p>
        </section>
      </div>
    </div>
  );
}
