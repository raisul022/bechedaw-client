'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Category, Listing } from '@/types';
import { toast } from 'sonner';

function EditListingContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [condition, setCondition] = useState<'new' | 'like-new' | 'used' | 'refurbished'>('used');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrls, setImageUrls] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<Category[]>('/api/categories', { auth: false }),
      apiFetch<Listing>(`/api/listings/${params.id}`, { auth: false }),
    ])
      .then(([catRes, listRes]) => {
        setCategories(catRes.data || []);
        const l = listRes.data;
        setTitle(l.title);
        setDescription(l.description);
        setCategoryId(l.categoryId);
        setCondition(l.condition);
        setPrice(String(l.price));
        setLocation(l.location);
        setImageUrls((l.images || []).join(', '));
      })
      .catch(() => toast.error('Failed to load listing'))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const images = imageUrls
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean);

      await apiFetch(`/api/listings/${params.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title,
          description,
          categoryId,
          condition,
          price: Number(price),
          location,
          images,
        }),
      });
      toast.success('Listing updated!');
      router.push('/dashboard/seller/listings');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update listing');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell role="seller" title="Edit Listing">
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <form
          onSubmit={handleSave}
          className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div>
            <label className="text-xs font-semibold text-slate-700">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Condition *</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as typeof condition)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Price (BDT) *</label>
              <input
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Location *</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Image URLs *</label>
            <input
              type="text"
              required
              value={imageUrls}
              onChange={(e) => setImageUrls(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Description *</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}
    </DashboardShell>
  );
}

export default function EditListingPage() {
  return (
    <ProtectedRoute allowedRoles={['seller', 'admin']}>
      <EditListingContent />
    </ProtectedRoute>
  );
}
