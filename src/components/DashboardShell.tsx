'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  CheckSquare,
  CreditCard,
  Heart,
  LayoutDashboard,
  Menu,
  Package,
  PlusCircle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const USER_NAV: NavItem[] = [
  { label: 'Overview', href: '/dashboard/user', icon: LayoutDashboard },
  { label: 'My Orders', href: '/dashboard/user/orders', icon: Package },
  { label: 'Wishlist', href: '/dashboard/user/wishlist', icon: Heart },
  { label: 'My Reviews', href: '/dashboard/user/reviews', icon: Star },
  { label: 'Become a Seller', href: '/dashboard/user/become-seller', icon: Store },
  { label: 'Profile Settings', href: '/dashboard/user/profile', icon: Settings },
];

const SELLER_NAV: NavItem[] = [
  { label: 'Overview', href: '/dashboard/seller', icon: LayoutDashboard },
  { label: 'My Listings', href: '/dashboard/seller/listings', icon: ShoppingBag },
  { label: 'Create Listing', href: '/dashboard/seller/listings/create', icon: PlusCircle },
  { label: 'My Sales', href: '/dashboard/seller/sales', icon: BarChart3 },
  { label: 'My Purchases', href: '/dashboard/seller/purchases', icon: Package },
  { label: 'Profile Settings', href: '/dashboard/seller/profile', icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', href: '/dashboard/admin', icon: LayoutDashboard },
  { label: 'Manage Users', href: '/dashboard/admin/users', icon: Users },
  { label: 'Manage Sellers', href: '/dashboard/admin/sellers', icon: ShieldCheck },
  { label: 'Manage Listings', href: '/dashboard/admin/listings', icon: CheckSquare },
  { label: 'Manage Categories', href: '/dashboard/admin/categories', icon: Tags },
  { label: 'Manage Orders', href: '/dashboard/admin/orders', icon: Package },
  { label: 'Transactions', href: '/dashboard/admin/transactions', icon: CreditCard },
  { label: 'Manage Reviews', href: '/dashboard/admin/reviews', icon: Star },
];

export function DashboardShell({
  role,
  title,
  children,
}: {
  role: 'user' | 'seller' | 'admin';
  title: string;
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = role === 'admin' ? ADMIN_NAV : role === 'seller' ? SELLER_NAV : USER_NAV;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="mx-auto flex max-w-7xl">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6 lg:block no-print">
          <div className="mb-6 px-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
              {role} Workspace
            </span>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <item.icon className={`h-4 w-4 ${active ? 'text-white' : 'text-teal-700'}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden no-print">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-64 bg-white p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <span className="text-sm font-bold uppercase tracking-wide text-teal-700">
                  {role} Menu
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-lg p-1 text-slate-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        active ? 'bg-teal-700 text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          {/* Dashboard Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-8 no-print">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open dashboard menu"
                className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h1>
            </div>

            {user && (
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="text-xs capitalize text-slate-500">{user.role}</p>
                </div>
                <img
                  src={
                    user.profileImage ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0F766E&color=fff`
                  }
                  alt={user.name}
                  className="h-9 w-9 rounded-xl object-cover"
                />
              </div>
            )}
          </div>

          <div className="p-4 sm:p-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
