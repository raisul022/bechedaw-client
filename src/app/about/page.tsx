import React from 'react';
import Link from 'next/link';
import { Award, ShieldCheck, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Our Mission</span>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Building Trust in Pre-Owned Commerce
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          Bechedaw.com was created to eliminate the chaos of unverified social media buy-and-sell
          groups. We combine verified seller onboarding, admin-moderated listings, and secure
          online payments so anyone can buy and sell second-hand goods safely.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          {
            title: 'Verified Community',
            desc: 'Every seller submits identity/business details and is manually reviewed by our moderation team.',
            icon: ShieldCheck,
          },
          {
            title: 'Circular Economy',
            desc: 'Extending the life of electronics, furniture, and books saves money and reduces waste.',
            icon: Users,
          },
          {
            title: 'Transparent Accountability',
            desc: 'Protected Stripe checkouts and verified buyer reviews keep every transaction fair.',
            icon: Award,
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <item.icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-3xl bg-slate-900 p-8 text-center text-white">
        <h2 className="text-2xl font-bold">Ready to join Bechedaw.com?</h2>
        <p className="mt-2 text-sm text-slate-300">
          Browse verified listings or apply to become a trusted community seller.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/listings"
            className="rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-500"
          >
            Browse Listings
          </Link>
          <Link
            href="/become-seller"
            className="rounded-xl border border-slate-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Become a Seller
          </Link>
        </div>
      </div>
    </div>
  );
}
