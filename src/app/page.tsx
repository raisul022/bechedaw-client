'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CreditCard,
  MessageSquareHeart,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserPlus,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Category, Listing, Review } from '@/types';
import { ListingCard } from '@/components/ListingCard';

export default function HomePage() {
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<Review[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [listingsRes, catRes, revRes] = await Promise.all([
          apiFetch<Listing[]>('/api/listings?featured=true&limit=6', { auth: false }),
          apiFetch<Category[]>('/api/categories', { auth: false }),
          apiFetch<Review[]>('/api/reviews/public', { auth: false }),
        ]);
        setFeatured(listingsRes.data || []);
        setCategories(catRes.data || []);
        setTestimonials(revRes.data || []);
      } catch {
        // Handled gracefully with empty states
      } finally {
        setLoadingListings(false);
      }
    }
    loadHomeData();
  }, []);

  return (
    <div className="bg-slate-50">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              Verified Community Marketplace
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Buy &amp; Sell Pre-Owned Goods with{' '}
              <span className="text-teal-700">Total Trust</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Say goodbye to chaotic social media groups and risky cash meetups. Bechedaw.com
              connects verified sellers and community buyers with moderated listings, Stripe-secured
              payments, and AI-assisted product discovery.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register?role=seller"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-teal-800"
              >
                <Store className="h-4 w-4" />
                Start Selling
              </Link>
              <Link
                href="/listings"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-teal-600 hover:text-teal-700"
              >
                Explore Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Admin-Verified Sellers
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Protected Payments
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> AI Shopping Assistant
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1000&q=85"
                alt="Verified community marketplace exchange"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-6 right-6 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur sm:left-8 sm:right-auto sm:w-80">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">100% Moderated Listings</p>
                  <p className="text-xs text-slate-500">Every seller &amp; item reviewed before going live</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Featured Listings (Dynamic Section) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Handpicked Deals
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Featured Listings
            </h2>
          </div>
          <Link
            href="/listings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 transition hover:text-teal-800"
          >
            View all listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingListings ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-[380px] animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="aspect-[4/3] w-full rounded-xl bg-slate-200" />
                <div className="mt-4 h-4 w-1/3 rounded bg-slate-200" />
                <div className="mt-2 h-5 w-3/4 rounded bg-slate-200" />
                <div className="mt-3 h-10 w-full rounded-xl bg-slate-200" />
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-slate-800">No featured listings available yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Check back soon or browse all marketplace listings.
            </p>
            <Link
              href="/listings"
              className="mt-4 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Browse All Listings
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        )}
      </section>

      {/* 3. How Bechedaw.com Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Simple &amp; Secure
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              How Bechedaw.com Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Four straightforward steps from sign-up to verified delivery.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Create Your Account',
                desc: 'Register as a Buyer for instant access or apply as a Seller for admin verification.',
                icon: UserPlus,
              },
              {
                step: '02',
                title: 'List or Browse Items',
                desc: 'Sellers publish moderated listings while buyers search by category, price, and location.',
                icon: Store,
              },
              {
                step: '03',
                title: 'Secure Checkout',
                desc: 'Complete protected online payment via Stripe with server-side verification.',
                icon: CreditCard,
              },
              {
                step: '04',
                title: 'Deliver & Review',
                desc: 'Confirm delivery in your dashboard and leave an honest 1–5 star seller review.',
                icon: PackageCheck,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-teal-300 hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-black text-slate-200">{item.step}</span>
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Explore By Department
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Popular Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            All categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat._id}
              href={`/listings?category=${cat._id}`}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700">
                  {cat.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{cat.description}</p>
                <span className="mt-2 inline-block text-xs font-semibold text-teal-700">
                  {cat.listingCount ?? 0} active listings
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Why Choose Bechedaw.com */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Built for Safety
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Why Choose Bechedaw.com?
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                title: 'Verified Sellers',
                desc: 'Every seller is vetted and approved by admins before listing.',
                icon: ShieldCheck,
              },
              {
                title: 'Moderated Listings',
                desc: 'All product posts pass quality moderation before going public.',
                icon: CheckCircle2,
              },
              {
                title: 'Secure Payments',
                desc: 'Server-verified Stripe transactions prevent fraud and tampering.',
                icon: CreditCard,
              },
              {
                title: 'Community Reviews',
                desc: 'Only verified buyers with delivered orders can rate sellers.',
                icon: MessageSquareHeart,
              },
              {
                title: 'AI Shopping Assistant',
                desc: 'Describe what you need and get instant grounded recommendations.',
                icon: Bot,
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center transition hover:border-teal-300 hover:bg-white"
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <feat.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">{feat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Customer Testimonials */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Community Trust
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              What Buyers Are Saying
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((rev) => (
              <div
                key={rev._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <img
                    src={
                      rev.reviewerImage ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.reviewerName || 'User')}&background=0F766E&color=fff`
                    }
                    alt={rev.reviewerName || 'Buyer'}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">{rev.reviewerName}</p>
                    <p className="text-[11px] text-slate-500">{rev.listingTitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. Bottom CTA Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-teal-800 px-8 py-12 text-white shadow-xl md:flex-row">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Have quality items sitting around? Turn them into cash today.
            </h2>
            <p className="mt-2 text-sm text-teal-100">
              Apply for a verified seller account in minutes and reach thousands of local buyers.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/become-seller"
              className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
            >
              Become a Seller
            </Link>
            <Link
              href="/listings"
              className="rounded-xl border border-teal-500 bg-teal-700/60 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
