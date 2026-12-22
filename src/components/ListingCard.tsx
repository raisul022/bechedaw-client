'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { Listing } from '@/types';
import { formatBDT } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

const CONDITION_STYLES: Record<string, string> = {
  new: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'like-new': 'bg-teal-50 text-teal-700 border-teal-200',
  used: 'bg-amber-50 text-amber-700 border-amber-200',
  refurbished: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export function ListingCard({ listing }: { listing: Listing }) {
  const { user, toggleWishlist } = useAuth();
  const isWishlisted = Boolean(user?.wishlist?.includes(listing._id));

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Please sign in to save listings to your wishlist.');
      return;
    }
    try {
      await toggleWishlist(listing._id);
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update wishlist');
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={listing.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'}
          alt={listing.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
              CONDITION_STYLES[listing.condition] || 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            {listing.condition}
          </span>
          {listing.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium text-teal-700">{listing.categoryName || 'Marketplace'}</span>
          {listing.sellerVerified && (
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-teal-700">
          {listing.title}
        </h3>

        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{listing.description}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold text-slate-900">{formatBDT(listing.price)}</span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span className="max-w-[120px] truncate">{listing.location}</span>
            </span>
          </div>

          <Link
            href={`/listings/${listing._id}`}
            className="mt-3 block w-full rounded-xl bg-slate-900 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
