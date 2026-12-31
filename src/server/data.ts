import type {
  Address,
  Bundle,
  CmsPagePublic,
  Coupon,
  HeroBanner,
  Inquiry,
  Offer,
  Order,
  Product,
  Review,
  StoreSettings,
  User,
} from "@/lib/types";
import { asDates, nestFetch } from "@/lib/nest";

function mapProduct(raw: Product & { createdAt?: string | Date }): Product {
  const p = asDates(raw);
  return {
    ...p,
    ingredients: (raw.ingredients ?? []).map((ing) => ({ ...ing })),
  };
}

function mapOrder(raw: Order & { createdAt?: string | Date }): Order {
  return {
    ...asDates(raw),
    items: raw.items ?? [],
    address: raw.address,
  };
}

export async function listProducts(query: {
  category?: string;
  concern?: string;
  skin?: string;
  sort?: string;
  q?: string;
  limit?: number;
  page?: number;
  admin?: boolean;
} = {}) {
  const params = new URLSearchParams();
  if (query.category) params.set("category", query.category);
  if (query.concern) params.set("concern", query.concern);
  if (query.skin) params.set("skin", query.skin);
  if (query.sort) params.set("sort", query.sort);
  if (query.q) params.set("q", query.q);
  params.set("limit", String(query.limit ?? 100));
  params.set("page", String(query.page ?? 1));
  const path = query.admin
    ? `/admin/products?${params}`
    : `/products?${params}`;
  const result = await nestFetch<Product[]>(path, {
    auth: Boolean(query.admin),
  });
  if (!result.ok) return [] as Product[];
  return result.data.map(mapProduct);
}

export async function getProductBySlug(slug: string) {
  const result = await nestFetch<Product>(`/products/${slug}`);
  if (!result.ok) return null;
  return mapProduct(result.data);
}

export async function getProductById(id: string) {
  const result = await nestFetch<Product>(`/admin/products/${id}`, {
    auth: true,
  });
  if (!result.ok) return null;
  return mapProduct(result.data);
}

export async function listReviewsForSlug(slug: string) {
  const result = await nestFetch<Review[]>(
    `/products/${slug}/reviews?limit=50`,
  );
  if (!result.ok) {
    return {
      reviews: [] as Review[],
      ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      ratingCount: 0,
      ratingAvg: 0,
    };
  }
  const meta = result.meta ?? {};
  return {
    reviews: result.data.map((r) => ({
      ...asDates(r),
      photos: r.photos ?? [],
    })),
    ratingBreakdown: (meta.ratingBreakdown as {
      5: number;
      4: number;
      3: number;
      2: number;
      1: number;
    }) ?? { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    ratingCount: Number(meta.ratingCount ?? result.data.length),
    ratingAvg: Number(meta.ratingAvg ?? 0),
  };
}

export async function getPaymentsMode() {
  const result = await nestFetch<{
    mode: string;
    razorpay: boolean;
  }>("/payments/mode");
  if (!result.ok) return { mode: "simulated", razorpay: false };
  return result.data;
}

export async function getOrderByNumber(
  orderNumber: string,
  access?: string | { email?: string; token?: string },
) {
  const email = typeof access === "string" ? access : access?.email;
  const token = typeof access === "string" ? undefined : access?.token;
  const params = new URLSearchParams();
  if (token) params.set("token", token);
  else if (email) params.set("email", email);
  const qs = params.size ? `?${params}` : "";
  const result = await nestFetch<Order>(`/orders/${orderNumber}${qs}`, {
    optionalAuth: true,
  });
  if (!result.ok) return null;
  return mapOrder(result.data);
}

export async function myOrders() {
  const result = await nestFetch<Order[]>("/account/orders?limit=20", {
    auth: true,
  });
  if (!result.ok) return [] as Order[];
  return result.data.map(mapOrder);
}

export async function meProfile() {
  const result = await nestFetch<{
    user: {
      id: string;
      email: string;
      name: string;
      role: "ADMIN" | "CUSTOMER";
      points: number;
      phone: string | null;
      phoneVerified: boolean;
    };
    addresses: User["addresses"];
  }>("/auth/me", { auth: true });
  if (!result.ok) return null;
  return result.data;
}

export async function adminDashboard() {
  return nestFetch<{
    kpis: {
      revenue: number;
      openOrders: number;
      customers: number;
      lowStock: number;
    };
    revenueByDay: { label: string; date: string; total: number }[];
    recentOrders: Order[];
    lowStockProducts: {
      id: string;
      name: string;
      sku: string;
      stock: number;
    }[];
    recentInquiries: Inquiry[];
  }>("/admin/dashboard/summary", { auth: true });
}

export async function adminOrders() {
  const result = await nestFetch<Order[]>("/admin/orders?limit=100", {
    auth: true,
  });
  if (!result.ok) return [] as Order[];
  return result.data.map(mapOrder);
}

export async function adminOrderBoard() {
  const result = await nestFetch<Order[]>("/admin/orders?limit=100", {
    auth: true,
  });
  if (!result.ok) {
    return { orders: [] as Order[], total: 0, razorpay: 0, cod: 0 };
  }
  const orders = result.data.map(mapOrder);
  const meta = result.meta ?? {};
  return {
    orders,
    total: typeof meta.total === "number" ? meta.total : orders.length,
    razorpay: typeof meta.razorpay === "number" ? meta.razorpay : orders.filter((order) => order.paymentMethod === "RAZORPAY" || order.paymentMethod === "ONLINE").length,
    cod: typeof meta.cod === "number" ? meta.cod : orders.filter((order) => order.paymentMethod === "COD").length,
  };
}

export async function adminOrder(id: string) {
  const result = await nestFetch<Order>(`/admin/orders/${id}`, { auth: true });
  if (!result.ok) return null;
  return mapOrder(result.data);
}

export async function adminCustomers() {
  const result = await nestFetch<
    {
      id: string;
      name: string;
      email: string;
      phone: string | null;
      points: number;
      orderCount: number;
      createdAt: string;
    }[]
  >("/admin/customers?limit=100", { auth: true });
  if (!result.ok) return [];
  return result.data;
}

function mapOffer(offer: Offer): Offer {
  return {
    ...offer,
    startsAt: offer.startsAt ? new Date(offer.startsAt) : new Date(),
    endsAt: offer.endsAt ? new Date(offer.endsAt) : null,
    publishedAt: offer.publishedAt ? new Date(offer.publishedAt) : null,
    createdAt: offer.createdAt ? new Date(offer.createdAt) : undefined,
    updatedAt: offer.updatedAt ? new Date(offer.updatedAt) : undefined,
  };
}

export async function listActiveOffers() {
  const result = await nestFetch<Offer[]>("/offers/active");
  if (!result.ok) return [] as Offer[];
  return result.data.map(mapOffer);
}

export async function adminOffers() {
  const result = await nestFetch<Offer[]>("/admin/offers?limit=100", {
    auth: true,
  });
  if (!result.ok) return [] as Offer[];
  return result.data.map(mapOffer);
}

export async function adminCoupons() {
  const result = await nestFetch<Coupon[]>("/admin/coupons?limit=100", {
    auth: true,
  });
  if (!result.ok) return [] as Coupon[];
  return result.data.map((c) => ({
    ...c,
    expiresAt: c.expiresAt ? new Date(c.expiresAt) : null,
    createdAt: new Date(c.createdAt),
  }));
}

export async function adminReviews() {
  const result = await nestFetch<
    (Review & { product: { id: string; name: string; slug: string } })[]
  >("/admin/reviews?limit=100", { auth: true });
  if (!result.ok) return [];
  return result.data.map((r) => ({ ...asDates(r), product: r.product }));
}

export async function adminInquiries() {
  const result = await nestFetch<Inquiry[]>("/admin/inquiries?limit=100", {
    auth: true,
  });
  if (!result.ok) return [] as Inquiry[];
  return result.data.map((i) => asDates(i));
}

export async function listAddresses() {
  const result = await nestFetch<Address[]>("/account/addresses", { auth: true });
  if (!result.ok) return [] as Address[];
  return result.data;
}

export type InvoiceDocument = {
  id?: string;
  invoiceNumber: string;
  issuedAt: string;
  invoiceDate?: string;
  pdfUrl: string | null;
  orderNumber: string;
  email: string;
  hsn: string;
  subtotal: number;
  discount: number;
  shipping: number;
  gstAmount: number;
  total: number;
  paymentMethod?: string;
  paymentStatus?: string;
  billTo: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    pincode: string;
  } | null;
  items: { name: string; qty: number; price: number; hsn: string; lineTotal: number }[];
};

export type AdminInvoiceRow = {
  id: string;
  invoiceNumber: string;
  issuedAt: string;
  orderNumber: string;
  customerEmail: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  emailStatus: string;
  emailAttempts: number;
  emailLastError: string | null;
  pdfStorageProvider?: string | null;
  pdfAvailable?: boolean;
  pdfStorageStatus?: string | null;
  pdfUploadedAt?: string | null;
  pdfStorageError?: string | null;
  pdfStorageAttempts?: number;
  emailRetryEligible?: boolean;
};

export async function adminInvoices(query: { q?: string; emailStatus?: string } = {}) {
  const params = new URLSearchParams({ limit: "50" });
  if (query.q) params.set("q", query.q);
  if (query.emailStatus) params.set("emailStatus", query.emailStatus);
  const result = await nestFetch<AdminInvoiceRow[]>(`/admin/invoices?${params}`, {
    auth: true,
  });
  if (!result.ok) return [] as AdminInvoiceRow[];
  return result.data;
}

export async function adminInvoice(id: string) {
  const result = await nestFetch<InvoiceDocument & AdminInvoiceRow>(`/admin/invoices/${id}`, {
    auth: true,
  });
  if (!result.ok) return null;
  return result.data;
}

export async function getInvoice(
  orderNumber: string,
  access?: string | { email?: string; token?: string },
) {
  const email = typeof access === "string" ? access : access?.email;
  const token = typeof access === "string" ? undefined : access?.token;
  const params = new URLSearchParams();
  if (token) params.set("token", token);
  else if (email) params.set("email", email);
  const qs = params.size ? `?${params}` : "";
  const result = await nestFetch<InvoiceDocument>(
    `/orders/${encodeURIComponent(orderNumber)}/invoice${qs}`,
    { optionalAuth: true },
  );
  if (!result.ok) return null;
  return result.data;
}

export type Serviceability = {
  serviceable: boolean;
  courier: string;
  etaDays: string;
  freight: number;
};

export async function checkServiceability(
  pincode: string,
  extras?: { weightKg?: number; items?: string },
) {
  const params = new URLSearchParams({ pincode });
  if (extras?.weightKg) params.set("weightKg", String(extras.weightKg));
  if (extras?.items) params.set("items", extras.items);
  const result = await nestFetch<Serviceability>(
    `/shipping/serviceability?${params}`,
  );
  if (!result.ok) return null;
  return result.data;
}

export type ShipmentRow = {
  id: string;
  orderId: string;
  awb: string | null;
  courierName: string | null;
  status: string;
  trackingUrl?: string | null;
  freightCharge?: number;
  labelUrl?: string | null;
  invoiceUrl?: string | null;
  manifestUrl?: string | null;
  pickupStatus?: string | null;
  syncStatus?: string;
  syncError?: string | null;
  lastError?: string | null;
  lastFailedOperation?: string | null;
  lastFailedAt?: string | null;
  retryCount?: number;
  lastRetryAt?: string | null;
  nextRetryAt?: string | null;
  isReturn?: boolean;
  simulated?: boolean;
  provider?: string;
  createdAt?: string;
  packageWeightKg?: number | null;
  volumetricWeightKg?: number | null;
  chargeableWeightKg?: number | null;
  cancelProviderMessage?: string | null;
  order?: {
    orderNumber: string;
    email: string;
    status: string;
    paymentMethod?: string;
    paymentStatus?: string;
    invoice?: { id: string; invoiceNumber: string } | null;
  };
  events?: { id: string; status: string; message?: string | null; occurredAt: string }[];
  packages?: Array<{
    id: string;
    sequence?: number;
    weightKg: number;
    lengthCm: number;
    breadthCm: number;
    heightCm: number;
    volumetricWeightKg?: number;
    chargeableWeightKg?: number;
  }>;
  operations?: Array<{
    id: string;
    operation: string;
    status: string;
    retryStatus?: string;
    attempt: number;
    error?: string | null;
    createdAt: string;
  }>;
  ndrCases?: Array<{ id: string; status: string; reason?: string | null }>;
  rtoCases?: Array<{ id: string; status: string; reason?: string | null }>;
};

export async function listShipments(query: {
  view?: string;
  q?: string;
  status?: string;
  courier?: string;
  from?: string;
  to?: string;
  page?: string;
} = {}) {
  const params = new URLSearchParams({ limit: "20", page: query.page || "1" });
  if (query.view) params.set("view", query.view);
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  if (query.courier) params.set("courier", query.courier);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  const result = await nestFetch<ShipmentRow[]>(
    `/admin/shipping/shipments?${params}`,
    { auth: true },
  );
  if (!result.ok) return [] as ShipmentRow[];
  return result.data;
}

export async function getShipment(id: string) {
  const result = await nestFetch<ShipmentRow>(`/admin/shipping/shipments/${id}`, {
    auth: true,
  });
  if (!result.ok) return null;
  return result.data;
}

export async function listFailedShipments() {
  const result = await nestFetch<ShipmentRow[]>("/admin/shipping/failed", {
    auth: true,
  });
  if (!result.ok) return [] as ShipmentRow[];
  return result.data;
}

export async function listRto() {
  const result = await nestFetch<
    Array<{
      id: string;
      status: string;
      reason: string | null;
      receivedAt: string | null;
      shipment?: { awb: string | null; order?: { orderNumber: string } };
    }>
  >("/admin/shipping/rto", { auth: true });
  if (!result.ok) return [];
  return result.data;
}

export async function productShippingGaps() {
  const result = await nestFetch<
    Array<{
      id: string;
      name: string;
      sku: string;
      hsn: string;
      weightGrams: number;
      lengthCm: number;
      breadthCm: number;
      heightCm: number;
      gstPercent: number;
      active: boolean;
      measurementStatus?: string;
      issues: string[];
    }>
  >("/admin/products/shipping-gaps", { auth: true });
  if (!result.ok) return [];
  return result.data;
}

export type ProductShippingRow = {
  id: string;
  name: string;
  sku: string;
  physical: boolean;
  active: boolean;
  weightGrams: number;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  hsn: string;
  gstPercent: number;
  measurementStatus: string;
  measurementsUpdatedAt: string | Date | null;
  measurementsUpdatedBy: string | null;
  measurementsVerifiedAt: string | Date | null;
  measurementsVerifiedBy: string | null;
  readyForLiveShipping: boolean;
  issues: string[];
};

export async function productShippingData() {
  const result = await nestFetch<ProductShippingRow[]>(
    "/admin/products/shipping-data",
    { auth: true },
  );
  if (!result.ok) return [];
  return result.data;
}

export type MeasurementImportBatchRow = {
  id: string;
  batchCode: string;
  actorId: string | null;
  importedBy: string | null;
  source: string;
  fileName: string;
  fileHash: string;
  mode: "STRICT" | "VALID_ONLY" | string;
  status: "COMPLETED" | "PARTIAL" | "REJECTED" | string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  updatedProducts: number;
  failedProducts: number;
  note: string | null;
  createdAt: string;
};

export type MeasurementImportRowDetail = {
  id: string;
  rowNumber: number;
  productId: string | null;
  sku: string;
  status: string;
  errors: string[];
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  notes: string | null;
  createdAt: string;
};

export type MeasurementImportBatchDetail = MeasurementImportBatchRow & {
  rows: MeasurementImportRowDetail[];
};

export async function measurementImportHistory(page = 1, limit = 25) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const result = await nestFetch<MeasurementImportBatchRow[]>(
    `/admin/products/measurement-imports?${params}`,
    { auth: true },
  );
  if (!result.ok) return { batches: [] as MeasurementImportBatchRow[], meta: null };
  return { batches: result.data, meta: result.meta ?? null };
}

export async function shippingReadiness() {
  const result = await nestFetch<{
    mode: string;
    live: boolean;
    simulated: boolean;
    packaging: {
      source: string;
      packagingType: string;
      packagingActive: boolean;
      packagingWeightGrams: number;
      paddingCm: number;
      maxPackageKg: number;
      packagingLengthCm: number;
      packagingBreadthCm: number;
      packagingHeightCm: number;
      note: string;
    };
    totals: {
      activePhysical: number;
      verified: number;
      unverified: number;
      needsReview: number;
      readyForLiveShipping: number;
      blockedFromLiveShipping: number;
    };
    products: Array<{
      id: string;
      name: string;
      sku: string;
      measurementStatus: string;
      weightGrams: number;
      lengthCm: number;
      breadthCm: number;
      heightCm: number;
      hsn: string;
      gstPercent: number;
      packedWeightKg: number | null;
      packedLengthCm: number | null;
      packedBreadthCm: number | null;
      packedHeightCm: number | null;
      readyForLiveShipping: boolean;
      issues: string[];
    }>;
  }>("/admin/shipping/readiness", { auth: true });
  if (!result.ok) return null;
  return result.data;
}

export async function shippingCostAnalysis() {
  const result = await nestFetch<{
    checkoutRulesUnchanged: boolean;
    note: string;
    absorbedTotal: number;
    scenarios: Array<{
      label: string;
      orderValue: number;
      paymentMethod: string;
      checkoutShippingFee: number;
      courierFreightEstimate: number;
      absorbedBySeravia: number;
      difference: number;
      packageWeightKg: number;
    }>;
    orders: Array<{
      orderId: string;
      orderNumber: string;
      orderValue: number;
      paymentMethod: string;
      checkoutShippingFee: number;
      courierFreightEstimate: number;
      absorbedBySeravia: number;
      difference: number;
      packageWeightKg: number;
    }>;
  }>("/admin/shipping/cost-analysis", { auth: true });
  if (!result.ok) return null;
  return result.data;
}

export async function shippingDashboard() {
  const result = await nestFetch<{
    live: boolean;
    simulated: boolean;
    mode: string;
    configured: boolean;
    pickupReady: boolean;
    total: number;
    pending: number;
    awbGenerated: number;
    awbPending: number;
    pickupPending: number;
    inTransit: number;
    delivered: number;
    cancelled: number;
    failed: number;
    ndr: number;
    rto: number;
    returns: number;
    failedOps: number;
  }>("/admin/shipping/dashboard", { auth: true });
  if (!result.ok) return null;
  return result.data;
}

export async function shippingSettings() {
  const result = await nestFetch<Record<string, string | number | boolean | string[]>>(
    "/admin/shipping/settings",
    { auth: true },
  );
  if (!result.ok) return null;
  return result.data;
}

export async function listNdr() {
  const result = await nestFetch<{
    local: Array<{
      id: string;
      awb: string;
      reason: string | null;
      status: string;
      lastAction: string | null;
      shipment?: { order?: { orderNumber: string; email: string } };
    }>;
  }>("/admin/shipping/ndr", { auth: true });
  if (!result.ok) return [];
  return result.data.local ?? [];
}

export type TrackingView = {
  awb: string;
  status: string;
  courierName: string | null;
  trackingUrl: string | null;
  freightCharge: number;
  estimatedDelivery?: string | null;
  orderStatus: string;
  events: {
    id: string;
    status: string;
    location?: string | null;
    message?: string | null;
    occurredAt: string;
  }[];
};

export async function trackShipment(
  awb: string,
  access: { orderNumber: string; email?: string; token?: string },
) {
  const params = new URLSearchParams({ orderNumber: access.orderNumber });
  if (access.token) params.set("token", access.token);
  else if (access.email) params.set("email", access.email);
  const result = await nestFetch<TrackingView>(
    `/shipping/track/${encodeURIComponent(awb)}?${params}`,
    { optionalAuth: true },
  );
  if (!result.ok) return null;
  return result.data;
}

export type ReturnRow = {
  id: string;
  orderId: string;
  reason: string;
  status: string;
  adminNote: string | null;
  createdAt: string | Date;
  order: {
    id: string;
    orderNumber: string;
    email: string;
    total: number;
    status: string;
    paymentStatus: string;
  };
  user: { id: string; name: string; email: string } | null;
};

export async function listReturns() {
  const result = await nestFetch<ReturnRow[]>("/admin/returns?limit=100", {
    auth: true,
  });
  if (!result.ok) return [] as ReturnRow[];
  return result.data.map((row) => ({
    ...row,
    createdAt: new Date(row.createdAt),
  }));
}

export type CmsPage = {
  slug: string;
  title: string;
  body: string;
  published: boolean;
  updatedAt?: string;
};

export async function getCmsPage(slug: string) {
  const result = await nestFetch<CmsPage>(`/pages/${encodeURIComponent(slug)}`);
  if (!result.ok) return null;
  return result.data;
}

export type NotificationRow = {
  id: string;
  channel: string;
  template: string;
  to: string;
  subject: string | null;
  body: string;
  status: string;
  createdAt: Date;
  attemptCount?: number;
  transportAttemptCount?: number;
  lastAttemptAt?: string | null;
  nextRetryAt?: string | null;
  lastErrorSafe?: string | null;
  smtpMessageId?: string | null;
  deliveryMode?: string | null;
  canPreview?: boolean;
  canRetry?: boolean;
  canResend?: boolean;
  canProcess?: boolean;
  retryDisabledReason?: string;
  resendDisabledReason?: string;
  previewDisabledReason?: string;
  processDisabledReason?: string;
  providerResponse?: { pdfAttached?: boolean; simulated?: boolean; provider?: string } | null;
  order?: { id?: string; orderNumber: string } | null;
  invoice?: { id?: string; invoiceNumber: string; pdfAttached?: boolean; emailAttempts?: number; emailStatus?: string } | null;
  attempts?: Array<{ id: string; attemptNumber: number; status: string; errorSafe?: string | null }>;
};

export async function listNotifications(params: Record<string, string | undefined> = {}) {
  const search = new URLSearchParams();
  search.set("limit", params.limit ?? "20");
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const result = await nestFetch<
    (Omit<NotificationRow, "createdAt"> & { createdAt: string })[]
  >(`/admin/notifications?${search.toString()}`, { auth: true });
  if (!result.ok) {
    return {
      notifications: [] as NotificationRow[],
      meta: undefined,
      error: result.error ?? "Notifications could not be loaded.",
    };
  }
  return {
    notifications: result.data.map((row) => ({
      ...row,
      createdAt: new Date(row.createdAt),
    })),
    meta: result.meta,
    error: null as string | null,
  };
}

export async function emailTemplateRegistry() {
  const result = await nestFetch<{
    categories?: string[];
    total?: number;
    templates?: Array<{ id: string; displayName: string }>;
  }>("/admin/notifications/email-test/templates", { auth: true });
  if (!result.ok) {
    return { templates: [] as Array<{ id: string; displayName: string }>, error: result.error };
  }
  return {
    templates: Array.isArray(result.data.templates) ? result.data.templates : [],
    error: null as string | null,
  };
}

export async function notificationDashboard() {
  const result = await nestFetch<{
    total: number;
    pending: number;
    processing?: number;
    smtpAccepted: number;
    failed: number;
    scheduledRetries: number;
    simulated: number;
    reviewRequired: number;
    queueBacklog?: number;
    oldestPendingAt?: string | null;
    oauthReauthorizationRequired?: boolean;
    oauthDiagnostic?: string;
    lastWorkerSuccessAt?: string | null;
    lastOutboxFailureSafe?: string | null;
    recentFailures: Array<{ id: string; template: string; status: string; lastErrorSafe?: string | null }>;
    canProcess?: boolean;
    processDisabledReason?: string;
    smtp?: { transport?: string; transportReady?: boolean };
  }>("/admin/notifications/dashboard", { auth: true });
  if (!result.ok) {
    return {
      total: 0,
      pending: 0,
      processing: 0,
      smtpAccepted: 0,
      failed: 0,
      scheduledRetries: 0,
      simulated: 0,
      reviewRequired: 0,
      queueBacklog: 0,
      oldestPendingAt: null,
      oauthReauthorizationRequired: false,
      oauthDiagnostic: "",
      lastWorkerSuccessAt: null,
      lastOutboxFailureSafe: null,
      recentFailures: [],
      canProcess: false,
      processDisabledReason: "Due processing is skipped while live email delivery is closed.",
      error: result.error ?? "The notification dashboard could not be loaded.",
    };
  }
  return { ...result.data, error: null as string | null };
}

export async function notificationDetail(id: string) {
  const result = await nestFetch<NotificationRow & { createdAt: string }>(
    `/admin/notifications/${encodeURIComponent(id)}`,
    { auth: true },
  );
  if (!result.ok) return null;
  return { ...result.data, createdAt: new Date(result.data.createdAt) };
}

export type LedgerView = {
  productId: string;
  sku: string;
  name: string;
  stock: number;
  reservedStock: number;
  entries: {
    id: string;
    type: string;
    qty: number;
    balance: number;
    reason: string | null;
    createdAt: Date;
  }[];
};

export async function inventoryLedger(productId: string) {
  const result = await nestFetch<{
    productId: string;
    sku: string;
    name: string;
    stock: number;
    reservedStock: number;
    entries: {
      id: string;
      type: string;
      qty: number;
      balance: number;
      reason: string | null;
      createdAt: string;
    }[];
  }>(`/admin/inventory/${productId}/ledger`, { auth: true });
  if (!result.ok) return null;
  return {
    ...result.data,
    entries: result.data.entries.map((entry) => ({
      ...entry,
      createdAt: new Date(entry.createdAt),
    })),
  } satisfies LedgerView;
}

export async function listPublishedBundles(): Promise<Bundle[]> {
  try {
    const result = await nestFetch<Bundle[]>("/bundles");
    if (!result.ok || !Array.isArray(result.data)) return [];
    return result.data.filter(
      (bundle) => bundle.active && !bundle.archivedAt,
    );
  } catch {
    return [];
  }
}

export async function getStoreSettings(): Promise<StoreSettings | null> {
  try {
    const result = await nestFetch<StoreSettings>("/store-settings");
    if (!result.ok) return null;
    return result.data;
  } catch {
    return null;
  }
}

export async function getPublishedPage(slug: string): Promise<CmsPagePublic | null> {
  try {
    const result = await nestFetch<CmsPagePublic>(
      `/pages/${encodeURIComponent(slug)}`,
    );
    if (!result.ok) return null;
    return result.data;
  } catch {
    return null;
  }
}

export async function listActiveBanners(): Promise<HeroBanner[]> {
  try {
    const result = await nestFetch<HeroBanner[]>("/banners");
    if (!result.ok || !Array.isArray(result.data)) return [];
    return result.data.filter((b) => Boolean(b.desktopImageUrl));
  } catch {
    return [];
  }
}
