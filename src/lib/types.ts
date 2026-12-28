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

export type ProductImage = {
  id?: string;
  url: string;
  alt?: string | null;
  sort?: number;
  storageProvider?: "local" | "cloudinary";
  publicId?: string | null;
  resourceType?: string | null;
  format?: string | null;
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
  version?: number | null;
  sha256?: string | null;
  isPrimary?: boolean;
  isPublic?: boolean;
  duration?: number | null;
  posterUrl?: string | null;
  posterPublicId?: string | null;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  concernLine: string;
  description: string;
  howToUse: string;
  doctorNote: string;
  price: number | null;
  mrp: number | null;
  sku: string | null;
  stock: number;
  brand?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  socialImageUrl?: string | null;
  benefits?: string[];
  precautions?: string | null;
  faqs?: Array<{ question: string; answer: string }>;
  reviewFlags?: string[];
  fullIngredients?: string | null;
  variants?: Array<{
    id: string;
    name: string;
    sku?: string | null;
    size?: string | null;
    price?: number | null;
    mrp?: number | null;
    stock: number;
    active: boolean;
  }>;
  relatedSlugs?: string[];
  isBestseller?: boolean;
  isNewArrival?: boolean;
  customBadge?: string | null;
  imageUrl?: string | null;
  images?: ProductImage[];
  hsn?: string | null;
  weightGrams?: number;
  lengthCm?: number;
  breadthCm?: number;
  heightCm?: number;
  gstPercent?: number | null;
  inventoryConfirmed?: boolean;
  lowStockThreshold?: number;
  trackInventory?: boolean;
  promotionalPrice?: number | null;
  promoStartsAt?: string | null;
  promoEndsAt?: string | null;
  shippingEligible?: boolean;
  codEligible?: boolean;
  subcategory?: string | null;
  quantity?: number | null;
  measurementUnit?: string | null;
  archivedAt?: string | null;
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

export type BundleComponent = {
  id?: string;
  productId: string;
  variantId?: string | null;
  qty: number;
  sort?: number;
  productName?: string;
  productSlug?: string;
  productImageUrl?: string | null;
  productMrp?: number | null;
  productPrice?: number | null;
  productStock?: number;
  variantName?: string | null;
  productActive?: boolean;
};

export type BundleMedia = {
  id?: string;
  url: string;
  alt?: string | null;
  sort?: number;
  storageProvider?: "local" | "cloudinary";
  publicId?: string | null;
  resourceType?: string | null;
  format?: string | null;
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
  version?: number | null;
  sha256?: string | null;
  isPrimary?: boolean;
  isPublic?: boolean;
  duration?: number | null;
  posterUrl?: string | null;
  posterPublicId?: string | null;
};

export type Bundle = {
  id: string;
  slug: string;
  name: string;
  sku: string | null;
  description: string;
  whenToUse: string;
  price: number | null;
  sellingPrice: number | null;
  combinedMrp: number;
  savings: number;
  discountPercent: number;
  promoActive: boolean;
  promotionalPrice: number | null;
  promoStartsAt: string | null;
  promoEndsAt: string | null;
  featured: number;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  active: boolean;
  archivedAt: string | null;
  availableQty: number;
  inStock: boolean;
  imageUrl: string | null;
  media: BundleMedia[];
  components: BundleComponent[];
  createdAt?: string;
  updatedAt?: string;
};

export type StoreSettings = {
  brandName: string | null;
  legalName: string | null;
  registeredAddress: string | null;
  gstin: string | null;
  supportEmail: string | null;
  supportPhone: string | null;
  whatsappNumber: string | null;
  supportHours: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  youtubeUrl: string | null;
  linkedinUrl: string | null;
  freeShippingThreshold: number | null;
  flatShippingFee: number | null;
  effectiveFreeShippingThreshold: number;
  effectiveFlatShippingFee: number;
  showAnnouncementBar: boolean;
  showProductsSection: boolean;
  showCombosSection: boolean;
  showIngredientsSection: boolean;
  showPromoSection: boolean;
  showGallerySection: boolean;
  showNewsletterSection: boolean;
  promoImageUrl?: string | null;
  promoHeading?: string | null;
  promoBody?: string | null;
  promoCtaLabel?: string | null;
  promoCtaHref?: string | null;
  galleryImages?: GalleryImageItem[];
  philosophyImageUrl?: string | null;
  philosophyHeading?: string | null;
  philosophyBody?: string | null;
  featuredProductIds?: string[];
  featuredBundleIds?: string[];
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type GalleryImageItem = {
  assetId?: string | null;
  url: string;
  alt?: string;
};

export type HeroBanner = {
  id: string;
  name: string;
  heading: string | null;
  description: string | null;
  desktopAssetId?: string | null;
  desktopImageUrl: string | null;
  mobileAssetId?: string | null;
  mobileImageUrl: string | null;
  altText: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  sort: number;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CmsFaqItem = {
  question: string;
  answer: string;
};

export type CmsPagePublic = {
  slug: string;
  title: string;
  body: string;
  faqItems: CmsFaqItem[];
  publishedAt: string | null;
  updatedAt: string | null;
};

export type CmsPageSummary = {
  slug: string;
  label: string;
  url: string;
  exists: boolean;
  title: string;
  published: boolean;
  hasDraft: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
};

export type CmsPageAdmin = CmsPageSummary & {
  body: string;
  faqItems: CmsFaqItem[];
  draftTitle: string | null;
  draftBody: string | null;
  draftFaqItems: CmsFaqItem[] | null;
};
