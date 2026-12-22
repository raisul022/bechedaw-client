'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShoppingBag, Store, UserPlus } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  const initialRole = searchParams.get('role') === 'seller' ? 'seller' : 'user';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [role, setRole] = useState<'user' | 'seller'>(initialRole);
  const [businessName, setBusinessName] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePassword = (pwd: string) => {
    if (pwd.length < 6) return 'Password must be at least 6 characters long.';
    if (!/[A-Z]/.test(pwd)) return 'Password must contain at least one uppercase letter.';
    if (!/[a-z]/.test(pwd)) return 'Password must contain at least one lowercase letter.';
    return null;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwdErr = validatePassword(password);
    if (pwdErr) {
      toast.error(pwdErr);
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: profileImage.trim() || undefined,
        // Additional fields mapped in BetterAuth server config
        ...({
          role,
          profileImage: profileImage.trim(),
          businessName: role === 'seller' ? businessName.trim() : '',
        } as Record<string, unknown>),
      });

      if (res.error) {
        toast.error(res.error.message || 'Registration failed');
        return;
      }

      await refreshUser();
      if (role === 'seller') {
        toast.success('Seller account created! It is currently pending admin approval.');
        router.push('/dashboard/seller');
      } else {
        toast.success('Account created! Welcome to Bechedaw.com');
        router.push('/');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[85vh] max-w-lg items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">Create Your Account</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Join Bechedaw.com to buy or sell verified pre-owned goods
          </p>
        </div>

        {/* Role Selector */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('user')}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border p-4 text-center transition ${
              role === 'user'
                ? 'border-teal-600 bg-teal-50 text-teal-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ShoppingBag className="h-5 w-5 text-teal-700" />
            <span className="text-sm font-bold">I want to Buy</span>
            <span className="text-[11px] text-slate-500">Instant buyer access</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('seller')}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border p-4 text-center transition ${
              role === 'seller'
                ? 'border-teal-600 bg-teal-50 text-teal-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Store className="h-5 w-5 text-teal-700" />
            <span className="text-sm font-bold">I want to Sell</span>
            <span className="text-[11px] text-slate-500">Requires admin approval</span>
          </button>
        </div>

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nadia Rahman"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>

          {role === 'seller' && (
            <div>
              <label className="text-xs font-semibold text-slate-700">Shop / Business Name *</label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Dhaka Tech & Living"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Password *</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Minimum 6 characters with at least one uppercase and one lowercase letter.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Profile Image URL (Optional)</label>
            <input
              type="url"
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-teal-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
