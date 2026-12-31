export type UserRole = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded" | "pending";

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
  condition: ListingCondition;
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

export interface ListingDetail extends Listing {
  seller: {
    id: string;
    name: string;
    businessName: string;
    businessDescription?: string;
    profileImage?: string;
    location?: string;
    verified: boolean;
    avgRating: number;
    reviewCount: number;
    memberSince?: string;
  } | null;
  reviews: Array<{
    _id: string;
    rating: number;
    comment: string;
    createdAt: string;
    reviewerName: string;
    reviewerImage?: string;
  }>;
}

export interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    notes?: string;
  };
  createdAt: string;
  updatedAt: string;
  listing?: {
    _id: string;
    title: string;
    images: string[];
    price: number;
    condition: string;
    location: string;
  } | null;
  buyer?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  } | null;
  seller?: {
    id: string;
    name: string;
    businessName: string;
    email: string;
    phone?: string;
  } | null;
  payment?: {
    _id: string;
    transactionId: string;
    amount: number;
    method: string;
    status: string;
    createdAt: string;
  } | null;
  hasReview?: boolean;
  review?: {
    _id: string;
    rating: number;
    comment: string;
    createdAt: string;
  } | null;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: "seller" | "listing" | "order" | "payment" | "wishlist" | "system";
  link?: string;
  isRead: boolean;
  createdAt: string;
}
