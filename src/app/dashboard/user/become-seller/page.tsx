'use client';

import BecomeSellerPage from '@/app/become-seller/page';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardShell } from '@/components/DashboardShell';

export default function DashboardBecomeSellerPage() {
  return (
    <ProtectedRoute allowedRoles={['user', 'seller', 'admin']}>
      <DashboardShell role="user" title="Become a Seller">
        <BecomeSellerPage />
      </DashboardShell>
    </ProtectedRoute>
  );
}
