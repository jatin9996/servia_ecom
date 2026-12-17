export type Role = "CUSTOMER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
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
  verified: boolean;
  published: boolean;
  createdAt: Date;
};

export type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrder: number;
  active: boolean;
  expiresAt: Date | null;
  createdAt: Date;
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

export type Order = {
  id: string;
  orderNumber: string;
  userId: string | null;
  email: string;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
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
