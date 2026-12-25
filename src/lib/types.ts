export type Role = "CUSTOMER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "CANCELLED";

export type Address = {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone: string | null;
  role: Role;
  points: number;
  addresses: Address[];
  createdAt: Date;
};

export type Ingredient = {
  id: string;
  name: string;
  concentration: string;
  benefit: string;
  sort: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  concernLine: string;
  description: string;
  howToUse: string;
  doctorNote: string;
  price: number;
  mrp: number;
  sku: string;
  stock: number;
  imageUrl?: string | null;
  hsn?: string;
  weightGrams?: number;
  lengthCm?: number;
  breadthCm?: number;
  heightCm?: number;
  gstPercent?: number;
  shippingType?: string;
  fragile?: boolean;
  physical?: boolean;
  category: string;
  concerns: string[];
  skinTypes: string[];
  pairsWith: string[];
  accent: string;
  mark: string;
  size: string;
  whenToUse: string;
  badge: string | null;
  featured: number;
  active: boolean;
  ratingAvg: number;
  ratingCount: number;
  ingredients: Ingredient[];
};

export type Review = {
  id: string;
  productId: string;
  userId: string | null;
  author: string;
  rating: number;
  title: string;
  body: string;
  skinType: string;
  ageRange: string;
  concern: string;
  photos: string[];
  verified: boolean;
  published: boolean;
  createdAt: Date;
};

export type RatingBreakdown = {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
};

export type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrder: number;
  active: boolean;
  expiresAt: Date | null;
  maxUses?: number | null;
  maxDiscount?: number | null;
  usedCount?: number;
  createdAt: Date;
};

export type OfferStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED" | "EXPIRED";
export type OfferDiscountType = "PERCENT" | "FLAT";
export type CelebrationType = "CONFETTI" | "SPARKLE" | "GLOW";
export type PopupFrequency = "SESSION" | "ONCE" | "ALWAYS";

export type Offer = {
  id: string;
  campaignId?: string;
  title: string;
  subtitle?: string | null;
  description: string;
  couponCode: string | null;
  discountType: OfferDiscountType | string;
  discountValue: number;
  startsAt: Date | string;
  endsAt: Date | string | null;
  status?: OfferStatus | string;
  celebrationEnabled: boolean;
  celebrationType: CelebrationType | string;
  celebrationKey?: string | null;
  celebrate?: boolean;
  popupEnabled?: boolean;
  displayPriority?: number;
  popupDelayMs?: number;
  popupFrequency?: PopupFrequency | string;
  imageUrl?: string | null;
  publishedAt?: Date | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

export type OrderAddress = {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
};

export type OrderItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  qty: number;
};

export type OrderShipment = {
  id: string;
  orderId: string;
  providerOrderId?: string | null;
  shipmentId?: string | null;
  awb: string | null;
  courierName: string | null;
  status: string;
  trackingUrl?: string | null;
  freightCharge?: number;
  estimatedDelivery?: string | null;
  pickupStatus?: string | null;
  labelUrl?: string | null;
  invoiceUrl?: string | null;
  manifestUrl?: string | null;
  cancelProviderMessage?: string | null;
  syncStatus?: string;
  simulated?: boolean;
  events?: {
    id: string;
    status: string;
    location?: string | null;
    message?: string | null;
    occurredAt: string;
  }[];
};

export type Order = {
  id: string;
  orderNumber: string;
  userId: string | null;
  email: string;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  paymentExpiresAt?: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  subtotal: number;
  discount: number;
  pointsUsed: number;
  shipping: number;
  total: number;
  pointsEarned: number;
  pointsCredited: boolean;
  couponCode: string | null;
  note: string | null;
  address: OrderAddress;
  items: OrderItem[];
  shipments?: OrderShipment[];
  statusHistory?: {
    id: string;
    fromStatus: string | null;
    toStatus: string;
    paymentStatus: string | null;
    reason: string | null;
    source: string;
    createdAt: string;
  }[];
  invoice?: {
    id: string;
    invoiceNumber: string;
    issuedAt: string;
    invoiceDate?: string;
    total: number;
    gstAmount: number;
    paymentMethod: string;
    paymentStatus: string;
    pdfUrl: null;
  } | null;
  createdAt: Date;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
  createdAt: Date;
};
