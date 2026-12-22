'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Eye,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
} from 'lucide-react';
import { apiFetch, formatBDT } from '@/lib/api';
import { Listing, Review } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface ListingDetailResponse extends Listing {
  seller?: {
    _id: string;
    name: string;
    profileImage?: string;
    businessName?: string;
    businessDescription?: string;
    sellerStatus?: string;
    avgRating: number;
    reviewCount: number;
  };
  reviews?: Review[];
}

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, toggleWishlist } = useAuth();

  const [listing, setListing] = useState<ListingDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!params?.id) return;
    apiFetch<ListingDetailResponse>(`/api/listings/${params.id}`, { auth: false })
      .then((res) => setListing(res.data))
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-2xl bg-slate-200" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-32 w-full animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Listing Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This listing may have been sold or removed.
        </p>
        <Link
          href="/listings"
          className="mt-6 inline-block rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const isWishlisted = Boolean(user?.wishlist?.includes(listing._id));
  const isOwner = user?._id === listing.sellerId;
  const isAvailable = listing.status === 'approved' || listing.status === 'active';

  const handleBuyNow = () => {
    if (!user) {
      toast.info('Please sign in to purchase this item.');
      router.push('/login');
      return;
    }
    if (isOwner) {
      toast.error('You cannot buy your own listing.');
      return;
    }
    router.push(`/checkout/${listing._id}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Listings
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Images */}
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img
              src={
                listing.images?.[activeImage] ||
                'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'
              }
              alt={listing.title}
              className="h-full w-full object-cover"
            />
          </div>
          {listing.images && listing.images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto">
              {listing.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                    activeImage === i ? 'border-teal-700' : 'border-transparent opacity-70'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              <Tag className="h-3.5 w-3.5" />
              {listing.categoryName || 'Marketplace'}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold capitalize text-slate-700">
              Condition: {listing.condition}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Eye className="h-3.5 w-3.5" /> {listing.views} views
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {listing.title}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-black text-teal-700">{formatBDT(listing.price)}</span>
            {!isAvailable && (
              <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold uppercase text-rose-700">
                {listing.status}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span>{listing.location}</span>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-900">Product Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {listing.description}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!isAvailable || isOwner}
              onClick={handleBuyNow}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {!isAvailable ? 'Item Sold / Unavailable' : isOwner ? 'Your Listing' : 'Buy Now'}
            </button>

            <button
              type="button"
              onClick={async () => {
                if (!user) {
                  toast.info('Please sign in to save items.');
                  return;
                }
                await toggleWishlist(listing._id);
                toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              {isWishlisted ? 'Saved' : 'Save'}
            </button>
          </div>

          {/* Seller Info */}
          {listing.seller && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      listing.seller.profileImage ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        listing.seller.businessName || listing.seller.name
                      )}&background=0F766E&color=fff`
                    }
                    alt={listing.seller.name}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {listing.seller.businessName || listing.seller.name}
                      </p>
                      {listing.seller.sellerStatus === 'approved' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {listing.seller.avgRating > 0
                        ? `${listing.seller.avgRating} ★ (${listing.seller.reviewCount} reviews)`
                        : 'No reviews yet'}
                    </p>
                  </div>
                </div>
              </div>
              {listing.seller.businessDescription && (
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {listing.seller.businessDescription}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Seller Reviews */}
      {listing.reviews && listing.reviews.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10">
          <h2 className="text-xl font-bold text-slate-900">Seller Reviews</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {listing.reviews.map((rev) => (
              <div key={rev._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-700">{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
