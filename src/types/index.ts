export type Role = 'admin' | 'user' | 'seller';
export type SellerStatus = 'pending' | 'approved' | 'rejected' | null;
export type Condition = 'new' | 'like-new' | 'used' | 'refurbished';
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'sold' | 'active';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentStatus = 'unpaid' | 'paid' | 'failed' | 'refunded';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  role: Role;
  sellerStatus?: SellerStatus;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  wishlist?: string[];
  unreadNotifications?: number;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount?: number;
  createdAt?: string;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName?: string;
  condition: Condition;
  location: string;
  sellerId: string;
  sellerName?: string;
  sellerVerified?: boolean;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingSnapshot: {
    title: string;
    price: number;
    image: string;
    condition: Condition;
    location: string;
  };
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
  };
  hasReviewed?: boolean;
  buyerName?: string;
  buyerEmail?: string;
  sellerName?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  buyerName?: string;
  sellerName?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  listingTitle?: string;
  reviewerName?: string;
  reviewerImage?: string;
  sellerName?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: 'pending' | 'approved' | 'rejected';
  applicant?: UserProfile;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  link?: string;
  isRead: boolean;
  createdAt: string;
}
