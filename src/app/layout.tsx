import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BechedawAssistant } from '@/components/BechedawAssistant';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bechedaw.com — Verified Community Buy & Sell Marketplace',
  description:
    'Discover trusted pre-owned electronics, furniture, vehicles, books, and more from verified sellers across Bangladesh.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BechedawAssistant />
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
