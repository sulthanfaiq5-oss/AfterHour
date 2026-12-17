export type Language = 'id' | 'en';
export type ThemeMode = 'light' | 'dark';
export type PovMode = 'buyer' | 'seller';

export type PageId =
  | 'home'
  | 'menu'
  | 'bundles'
  | 'mood-maker'
  | 'latte-art'
  | 'event-art'
  | 'loyalty'
  | 'about'
  | 'sustainability'
  | 'business-insights'
  | 'admin'
  | 'accounting'
  | 'business-finance'
  | 'personal-finance'
  | 'contact';

export type ProductCategory =
  | 'Signature Coffee'
  | 'Coffee'
  | 'Non-Coffee'
  | 'Mocktail & Yakult'
  | 'Tea'
  | 'Ready to Drink 250ml'
  | 'Ready to Drink 1L'
  | 'Breakfast'
  | 'Main Course'
  | 'Snacks'
  | 'Desserts';

export type BeanOptionId = 'ruang-klasik' | 'ruang-cerita' | 'ruang-tenang';

export interface BeanOption {
  id: BeanOptionId;
  name: string;
  blendLabel: string;
  extraPrice: number;
  extraCost: number;
  profileId: string;
  profileEn: string;
  bestForId: string;
  bestForEn: string;
  acidity: number; // 1-5
  body: number; // 1-5
  sweetness: number; // 1-5
}

export interface DrinkAddOn {
  id: string;
  labelId: string;
  labelEn: string;
  extraPrice: number;
  extraCost: number;
}

export interface ProductVariantOption {
  sizes?: ('Regular' | 'Large')[];
  temps?: ('Hot' | 'Iced')[];
  sugars?: ('Normal Sugar' | 'Less Sugar' | 'No Sugar')[];
  milks?: ('Fresh Milk' | 'Oat Milk (+Rp5.000)' | 'Soy Milk (+Rp4.000)')[];
  flavorChoices?: string[];
}

export interface Product {
  id: string;
  name: string;
  nameEn: string;
  category: ProductCategory;
  descriptionId: string;
  descriptionEn: string;
  price: number;
  hotPriceDelta?: number; // e.g. -2000 when Hot is cheaper than Iced
  cost: number;
  image: string;
  available: boolean;
  isBestSeller?: boolean;
  isDrink: boolean;
  supportsBeans?: boolean;
  supportsAddOns?: boolean;
  flavorTags: ('sweet' | 'creamy' | 'bitter' | 'fruity' | 'savory')[];
  moodTags: ('focus' | 'chill' | 'energized' | 'comfort' | 'celebrate')[];
  variantOptions: ProductVariantOption;
}

export interface BundleComponent {
  productId: string;
  labelId: string;
  labelEn: string;
  qty: number;
}

export interface MealBundle {
  id: string;
  period: 'Breakfast' | 'Lunch' | 'Dinner';
  name: string;
  descriptionId: string;
  descriptionEn: string;
  bundlePrice: number;
  availabilityWindowId: string;
  availabilityWindowEn: string;
  image: string;
  foodProductId: string;
  drinkOptions: string[];
  defaultDrinkId: string;
  available: boolean;
}

export interface LatteArtDesign {
  id: string;
  name: string;
  category: 'Love & Friendship' | 'Cute Characters' | 'Minimalist' | 'Seasonal' | 'Custom Design';
  templateId: 'heart' | 'flower' | 'cat' | 'bear' | 'star' | 'minimalist' | 'custom';
  customText: string;
  uploadedImageDataUrl?: string;
  foamTint: string;
  createdAt: string;
}

export interface EventCupItem {
  id: string;
  recipientName: string;
  personalText: string;
  productId: string;
  qty: number;
  customFeePerItem: number;
}

export interface EventPersonalization {
  eventType: 'Birthday' | 'Graduation' | 'Anniversary' | 'Gathering' | 'Corporate Event';
  eventTitle: string;
  eventLogoDataUrl?: string;
  items: EventCupItem[];
}

export interface SelectedVariant {
  size?: 'Regular' | 'Large';
  temp?: 'Hot' | 'Iced';
  sugar?: 'Normal Sugar' | 'Less Sugar' | 'No Sugar';
  milk?: 'Fresh Milk' | 'Oat Milk (+Rp5.000)' | 'Soy Milk (+Rp4.000)';
  beanId?: BeanOptionId;
  beanLabel?: string;
  addOns?: string[];
  flavorChoice?: string;
  selectedDrinkId?: string;
}

export interface CartItem {
  cartItemId: string;
  type: 'product' | 'bundle' | 'event-batch';
  productId?: string;
  bundleId?: string;
  title: string;
  unitPrice: number;
  unitCost: number;
  qty: number;
  variant?: SelectedVariant;
  notes?: string;
  latteArtDesign?: LatteArtDesign;
  eventBatch?: EventPersonalization;
  image: string;
}

export type OrderMethod = 'Dine In' | 'Pick Up' | 'Delivery';

export type OrderStatus =
  | 'Order Received'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Out for Delivery'
  | 'Completed';

export type SplitMethod = 'equal' | 'custom' | 'items';

export interface SplitParticipant {
  id: string;
  name: string;
  amount: number;
  assignedCartItemIds: string[];
  status: 'Pending Confirmation' | 'Simulated Ready';
}

export interface SplitBillInfo {
  method: SplitMethod;
  participants: SplitParticipant[];
  roundingAdjustment: number;
  totalMatched: number;
}

export type PaymentMethodType = 'QRIS' | 'Cashier / Tunai' | 'Split Bill';

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  method: OrderMethod;
  paymentMethod?: PaymentMethodType;
  tableNumber?: string;
  pickupTime?: string;
  deliveryAddress?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  serviceFee: number;
  tax: number;
  deliveryFee: number;
  total: number;
  totalCost: number;
  status: OrderStatus;
  paymentSimulationNote: string;
  splitBill?: SplitBillInfo;
  pointsEarned: number;
}

export type MembershipTier = 'Member' | 'Silver' | 'Gold';

export interface MembershipAccount {
  memberId: string;
  name: string;
  email: string;
  tier: MembershipTier;
  points: number;
  lifetimeSpend: number;
  birthdayMonth: number;
  joinedAt: string;
}

export interface LoyaltyTransaction {
  id: string;
  memberId: string;
  date: string;
  descriptionId: string;
  descriptionEn: string;
  pointsChange: number;
  type: 'earn' | 'redeem' | 'bonus';
}

export interface Voucher {
  id: string;
  code: string;
  titleId: string;
  titleEn: string;
  discountAmount: number;
  minSpend: number;
  pointsCost: number;
  expiresAt: string;
  minTier: MembershipTier;
  termsId: string;
  termsEn: string;
  redeemed?: boolean;
}

export interface PromoCampaign {
  id: string;
  code: string;
  titleId: string;
  titleEn: string;
  discountPercent: number;
  maxDiscount: number;
  minSpend: number;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  unit: string;
  stock: number;
  reorderLevel: number;
  unitCost: number;
  supplierId: string;
  lastUpdated: string;
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  isLocal: boolean;
  contact: string;
  leadTimeDays: number;
  ethicalNoteId: string;
  ethicalNoteEn: string;
}

export interface Employee {
  id: string;
  name: string;
  shortName?: string;
  role: 'Owner' | 'CEO' | 'Manager Operasional' | 'Head Barista' | 'HRD' | 'Manager' | 'Cashier' | 'Barista' | 'Kitchen' | 'Finance';
  roleTitleEn?: string;
  shift: string;
  hourlyOrMonthlyWage: number;
  status: 'On Duty' | 'Off Duty' | 'Leave';
  trainingCompleted: boolean;
  photoUrl?: string;
  bioId?: string;
  bioEn?: string;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: 'Bahan Baku' | 'Gaji' | 'Sewa' | 'Listrik & Air' | 'Internet' | 'Kemasan' | 'Pemeliharaan' | 'Marketing';
  description: string;
  amount: number;
  accountCode: string;
  postedToJournal: boolean;
}

export type AccountType = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';

export interface Account {
  code: string;
  nameId: string;
  nameEn: string;
  type: AccountType;
  normalBalance: 'Debit' | 'Credit';
}

export interface JournalEntryLine {
  accountCode: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  txNumber: string;
  date: string;
  descriptionId: string;
  descriptionEn: string;
  entryType: 'Regular' | 'Adjusting' | 'Closing';
  source: 'Seed' | 'POS Order' | 'Expense' | 'Manual';
  lines: JournalEntryLine[];
}

export type AdminRole = 'Owner' | 'Manager' | 'Cashier' | 'Barista/Kitchen' | 'Finance';

export interface CustomerReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  itemName: string;
  createdAt: string;
  isDemo: boolean;
}

export interface TableReservation {
  id: string;
  name: string;
  date: string;
  time: string;
  guests: number;
  zone: 'Quiet Focus' | 'Communal Table' | 'Patio Sage';
  status: 'Simulated Hold';
}

export interface CustomerFeedback {
  id: string;
  name: string;
  topic: string;
  message: string;
  createdAt: string;
}
