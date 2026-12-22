'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : '/listings');
    setMobileOpen(false);
  };

  const dashboardHref =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'seller'
        ? '/dashboard/seller'
        : '/dashboard/user';

  const ordersHref =
    user?.role === 'seller' ? '/dashboard/seller/purchases' : '/dashboard/user/orders';

  const profileHref =
    user?.role === 'seller' ? '/dashboard/seller/profile' : '/dashboard/user/profile';

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    toast.success('Logged out successfully');
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Bechedaw<span className="text-teal-700">.com</span>
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 lg:flex">
          <Link href="/" className="transition hover:text-teal-700">
            Home
          </Link>
          <Link href="/listings" className="transition hover:text-teal-700">
            Browse Listings
          </Link>
          <Link href="/categories" className="transition hover:text-teal-700">
            Categories
          </Link>
          <Link href="/about" className="transition hover:text-teal-700">
            About Us
          </Link>
          <Link href="/contact" className="transition hover:text-teal-700">
            Contact
          </Link>
        </nav>

        {/* Desktop Search Bar */}
        <form onSubmit={handleSearch} className="hidden max-w-xs flex-1 md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pre-owned goods..."
              aria-label="Search products"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white"
            />
          </div>
        </form>

        {/* Right Auth / User Menu */}
        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-100" />
          ) : !user ? (
            <>
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="relative flex items-center gap-2">
              <Link
                href={dashboardHref}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
                {Boolean(user.unreadNotifications) && user.unreadNotifications! > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                    {user.unreadNotifications}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 pr-3 transition hover:bg-slate-50"
              >
                <img
                  src={
                    user.profileImage ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0F766E&color=fff`
                  }
                  alt={user.name}
                  className="h-7 w-7 rounded-lg object-cover"
                />
                <span className="max-w-[110px] truncate text-sm font-semibold text-slate-800">
                  {user.name}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {dropdownOpen && (
                <div
                  onMouseLeave={() => setDropdownOpen(false)}
                  className="absolute right-0 top-12 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="text-xs capitalize text-teal-700">
                      {user.role}
                      {user.role === 'seller' && user.sellerStatus ? ` (${user.sellerStatus})` : ''}
                    </p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <Link
                      href={dashboardHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <LayoutDashboard className="h-4 w-4 text-teal-700" />
                      Dashboard
                    </Link>
                    {user.role === 'seller' && (
                      <Link
                        href="/dashboard/seller/listings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <Store className="h-4 w-4 text-teal-700" />
                        My Listings
                      </Link>
                    )}
                    <Link
                      href={ordersHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Package className="h-4 w-4 text-teal-700" />
                      My Orders
                    </Link>
                    <Link
                      href={profileHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Settings className="h-4 w-4 text-teal-700" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm"
              />
            </div>
          </form>

          <nav className="flex flex-col space-y-1 text-sm font-medium text-slate-700">
            <Link href="/" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-50">
              Home
            </Link>
            <Link href="/listings" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-50">
              Browse Listings
            </Link>
            <Link href="/categories" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-50">
              Categories
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-50">
              About Us
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-50">
              Contact
            </Link>
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {!user ? (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-teal-700 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
                >
                  Dashboard
                </Link>
                {user.role === 'seller' && (
                  <Link
                    href="/dashboard/seller/listings"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    My Listings
                  </Link>
                )}
                <Link
                  href={ordersHref}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  My Orders
                </Link>
                <Link
                  href={profileHref}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
