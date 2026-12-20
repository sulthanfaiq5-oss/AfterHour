import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Account,
  AdminRole,
  CartItem,
  CustomerFeedback,
  CustomerReview,
  Employee,
  ExpenseRecord,
  InventoryItem,
  JournalEntry,
  Language,
  LatteArtDesign,
  LoyaltyTransaction,
  MealBundle,
  MembershipAccount,
  MembershipTier,
  Order,
  OrderMethod,
  OrderStatus,
  PageId,
  PaymentMethodType,
  PovMode,
  Product,
  ProductCategory,
  PromoCampaign,
  SelectedVariant,
  SplitBillInfo,
  Supplier,
  TableReservation,
  ThemeMode,
  Voucher,
} from '../types';
import {
  BEAN_OPTIONS,
  CHART_OF_ACCOUNTS,
  DRINK_ADDONS,
  INITIAL_BUNDLES,
  INITIAL_DEMO_MEMBER,
  INITIAL_EMPLOYEES,
  INITIAL_EXPENSES,
  INITIAL_INVENTORY,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_LOYALTY_TX,
  INITIAL_PRODUCTS,
  INITIAL_PROMOS,
  INITIAL_REVIEWS,
  INITIAL_SUPPLIERS,
  INITIAL_VOUCHERS,
} from '../data/seedData';
import {
  auth,
  collection,
  db,
  deleteDoc,
  doc,
  getDoc,
  googleProvider,
  handleFirestoreError,
  limit,
  onAuthStateChanged,
  onSnapshot,
  OperationType,
  orderBy,
  OWNER_ADMIN_EMAIL,
  query,
  serverTimestamp,
  setDoc,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateDoc,
  where,
  writeBatch,
  type User,
} from '../firebase';

interface AccountingMetrics {
  totalRevenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  netIncome: number;
  cashBalance: number;
  inventoryValue: number;
  netEquipment: number;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  currentRatio: number;
  grossProfitMargin: number;
  netProfitMargin: number;
  breakEvenSales: number;
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  accountBalances: Record<string, { debit: number; credit: number; balance: number }>;
  totalJournalDebits: number;
  totalJournalCredits: number;
}

export interface SellerPinStatus {
  loading: boolean;
  pinConfigured: boolean;
  usingEnvPin: boolean;
  pinUnlocked: boolean;
  apiAvailable: boolean;
}

export interface AuthorizedAdminDoc {
  uid: string;
  email: string;
  role: AdminRole;
  addedBy: string;
}

export function computeProductPriceAndCost(
  product: Product,
  variant?: SelectedVariant
): { unitPrice: number; unitCost: number } {
  let price = product.price;
  let cost = product.cost;

  if (variant?.temp === 'Hot' && product.hotPriceDelta) {
    price += product.hotPriceDelta;
  }
  if (variant?.size === 'Large') {
    price += 4000;
    cost += 1500;
  }
  if (variant?.beanId) {
    const bean = BEAN_OPTIONS.find((b) => b.id === variant.beanId);
    if (bean) {
      price += bean.extraPrice;
      cost += bean.extraCost;
    }
  }
  if (variant?.addOns && variant.addOns.length > 0) {
    variant.addOns.forEach((addId) => {
      const addon = DRINK_ADDONS.find((a) => a.id === addId);
      if (addon) {
        price += addon.extraPrice;
        cost += addon.extraCost;
      }
    });
  }
  return { unitPrice: Math.max(1000, price), unitCost: cost };
}

interface StoreContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  povMode: PovMode;
  setPovMode: (mode: PovMode) => void;
  currentPage: PageId;
  navigate: (page: PageId) => void;
  menuCategoryFilter: 'All' | ProductCategory;
  setMenuCategoryFilter: (cat: 'All' | ProductCategory) => void;
  pendingPromoCode: string;
  setPendingPromoCode: (code: string) => void;

  // Real-time Cloud & Seller PIN Auth
  authReady: boolean;
  firebaseUser: User | null;
  isCloudAdmin: boolean;
  isOwnerUser: boolean;
  cloudSyncError: string;
  sellerPinStatus: SellerPinStatus;
  setupSellerPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  verifySellerPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  ownerResetSellerPin: (newPin: string) => Promise<{ ok: boolean; error?: string }>;
  unlockWithOwnerGoogle: () => Promise<{ ok: boolean; error?: string }>;
  changeSellerPin: (currentPin: string, newPin: string) => Promise<{ ok: boolean; error?: string }>;
  lockSellerPov: () => void;
  signInSellerPassword: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; needsOwnerApproval?: boolean; uid?: string }>;
  signInSellerGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOutSellerGoogle: () => Promise<void>;
  authorizedAdmins: AuthorizedAdminDoc[];
  authorizeStaffUid: (uid: string, email: string, role: AdminRole) => Promise<{ ok: boolean; error?: string }>;
  removeStaffUid: (uid: string) => Promise<void>;

  // Storefront Catalog & Wishlist
  products: Product[];
  updateProduct: (id: string, patch: Partial<Product>) => void;
  addProduct: (product: Product) => void;
  bundles: MealBundle[];
  getBundleSavings: (bundle: MealBundle, selectedDrinkId?: string) => { normalTotal: number; savings: number };
  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // Cart & Orders
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  updateCartItemNotes: (cartItemId: string, notes: string) => void;
  updateCartItemVariant: (cartItemId: string, variantPatch: NonNullable<CartItem['variant']>) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  orders: Order[];
  orderSyncStatus: Record<string, { status: 'syncing' | 'synced' | 'error'; error?: string }>;
  placeOrder: (params: {
    customerName: string;
    customerPhone: string;
    method: OrderMethod;
    paymentMethod?: PaymentMethodType;
    tableNumber?: string;
    pickupTime?: string;
    deliveryAddress?: string;
    promoCode?: string;
    splitBill?: SplitBillInfo;
  }) => Order;
  advanceOrderStatus: (orderId: string, status: OrderStatus) => void;
  recordCounterSale: (items: { productId: string; qty: number }[], customerName?: string) => Order | null;
  applyPromoCode: (code: string, subtotal: number) => { discount: number; label: string } | null;

  // Latte Art Studio
  savedLatteDesigns: LatteArtDesign[];
  saveLatteDesign: (design: LatteArtDesign) => void;

  // Loyalty & Rewards
  member: MembershipAccount | null;
  loginDemoMember: (name?: string, email?: string) => void;
  logoutMember: () => void;
  loyaltyTx: LoyaltyTransaction[];
  vouchers: Voucher[];
  redeemVoucher: (voucherId: string) => { ok: boolean; message: string };
  pointsRulePerAmount: number;
  setPointsRulePerAmount: (amount: number) => void;

  // Admin & Operations
  adminRole: AdminRole;
  setAdminRole: (role: AdminRole) => void;
  promos: PromoCampaign[];
  togglePromoActive: (id: string) => void;
  inventory: InventoryItem[];
  adjustInventoryStock: (id: string, delta: number) => void;
  suppliers: Supplier[];
  employees: Employee[];
  updateEmployeeShift: (id: string, shift: string, status: Employee['status']) => void;
  expenses: ExpenseRecord[];
  recordExpense: (exp: Omit<ExpenseRecord, 'id' | 'postedToJournal'>) => void;

  // Accounting Engine
  accounts: Account[];
  journalEntries: JournalEntry[];
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'txNumber'>) => { ok: boolean; error?: string };
  accounting: AccountingMetrics;

  // Community & Support
  reviews: CustomerReview[];
  addReview: (review: Omit<CustomerReview, 'id' | 'createdAt' | 'isDemo'>) => void;
  reservations: TableReservation[];
  addReservation: (res: Omit<TableReservation, 'id' | 'status'>) => void;
  feedbackList: CustomerFeedback[];
  addFeedback: (fb: Omit<CustomerFeedback, 'id' | 'createdAt'>) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_LANG_KEY = 'after_hour_lang';
const STORAGE_THEME_KEY = 'after_hour_theme';
const STORAGE_MY_ORDERS_KEY = 'after_hour_my_order_ids';

function generateSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function readStoredOrderIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_MY_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && /^[a-zA-Z0-9_-]{4,128}$/.test(id)).slice(0, 10);
  } catch {
    return [];
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const [povMode, setPovModeState] = useState<PovMode>('buyer');
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState<'All' | ProductCategory>('All');
  const [pendingPromoCode, setPendingPromoCode] = useState<string>('');

  const navigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sellerPages: PageId[] = ['admin', 'accounting', 'business-finance', 'business-insights', 'personal-finance'];
  const setPovMode = (mode: PovMode) => {
    setPovModeState(mode);
    if (mode === 'seller' && !sellerPages.includes(currentPage)) {
      navigate('admin');
    } else if (mode === 'buyer' && sellerPages.includes(currentPage)) {
      navigate('home');
    }
  };

  // -------------------------------------------------------------------------
  // Firebase Auth & Server-Verified Seller PIN State
  // -------------------------------------------------------------------------
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isAdminListed, setIsAdminListed] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState('');
  const [sellerToken, setSellerTokenState] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('after_hour_seller_token');
    } catch {
      return null;
    }
  });
  const setSellerToken = useCallback((tok: string | null) => {
    setSellerTokenState(tok);
    try {
      if (tok) sessionStorage.setItem('after_hour_seller_token', tok);
      else sessionStorage.removeItem('after_hour_seller_token');
    } catch {
      // ignore storage errors
    }
  }, []);

  const [sellerPinStatus, setSellerPinStatus] = useState<SellerPinStatus>({
    loading: true,
    pinConfigured: true,
    usingEnvPin: false,
    pinUnlocked: false,
    apiAvailable: true,
  });
  const [authorizedAdmins, setAuthorizedAdmins] = useState<AuthorizedAdminDoc[]>([]);

  const isOwnerUser = Boolean(
    firebaseUser?.emailVerified && firebaseUser.email === OWNER_ADMIN_EMAIL
  );
  const isCloudAdmin = isOwnerUser || Boolean(firebaseUser && isAdminListed);

  const parseJsonResponse = async <T,>(res: Response): Promise<T | null> => {
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    try {
      return (await res.json()) as T;
    } catch {
      return null;
    }
  };

  // Check initial Seller PIN config from Express server ONCE on mount (avoids race on login)
  const refreshPinStatus = useCallback(async (tokenOverride?: string | null) => {
    try {
      const tok =
        tokenOverride !== undefined
          ? tokenOverride
          : (() => {
              try {
                return sessionStorage.getItem('after_hour_seller_token');
              } catch {
                return null;
              }
            })();
      const res = await fetch('/api/seller/status', {
        headers: tok ? { Authorization: `Bearer ${tok}` } : {},
      });
      if (!res.ok) throw new Error('Status check failed');
      const data = await parseJsonResponse<{
        pinConfigured: boolean;
        usingEnvPin: boolean;
        authenticated: boolean;
      }>(res);
      if (!data) throw new Error('Non-JSON response');
      setSellerPinStatus((prev) => ({
        loading: false,
        pinConfigured: Boolean(data.pinConfigured),
        usingEnvPin: Boolean(data.usingEnvPin),
        pinUnlocked: prev.pinUnlocked || Boolean(data.authenticated),
        apiAvailable: true,
      }));
    } catch {
      setSellerPinStatus((prev) => ({
        ...prev,
        loading: false,
        apiAvailable: false,
      }));
    }
  }, []);

  useEffect(() => {
    void refreshPinStatus();
  }, [refreshPinStatus]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user && user.email !== OWNER_ADMIN_EMAIL) {
        try {
          const snap = await getDoc(doc(db, 'admins', user.uid));
          setIsAdminListed(snap.exists());
        } catch {
          setIsAdminListed(false);
        }
      } else {
        setIsAdminListed(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const setupSellerPin = async (pin: string) => {
    try {
      const res = await fetch('/api/seller/setup-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pin.trim() }),
      });
      const data = await parseJsonResponse<{
        ok?: boolean;
        token?: string;
        error?: string;
        pinConfigured?: boolean;
      }>(res);
      if (!data) {
        return { ok: false, error: 'Server PIN tidak merespons. Coba masuk dengan Google Owner di bawah.' };
      }
      if (!res.ok || !data.ok || !data.token) {
        return { ok: false, error: data.error || 'Gagal membuat PIN penjual.' };
      }
      setSellerToken(data.token);
      setSellerPinStatus({
        loading: false,
        pinConfigured: true,
        usingEnvPin: false,
        pinUnlocked: true,
        apiAvailable: true,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Gagal terhubung ke server PIN. Gunakan login Google Owner di bawah.' };
    }
  };

  const verifySellerPin = async (pin: string) => {
    try {
      const res = await fetch('/api/seller/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pin.trim() }),
      });
      const data = await parseJsonResponse<{ ok?: boolean; token?: string; error?: string }>(res);
      if (!data) {
        return { ok: false, error: 'Server verifikasi PIN tidak merespons di link ini. Silakan login menggunakan Google Owner.' };
      }
      if (!res.ok || !data.ok || !data.token) {
        return { ok: false, error: data.error || 'PIN penjual salah.' };
      }
      setSellerToken(data.token);
      setSellerPinStatus((prev) => ({
        ...prev,
        pinConfigured: true,
        pinUnlocked: true,
        apiAvailable: true,
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Gagal memverifikasi PIN. Coba login dengan Google Owner.' };
    }
  };

  const changeSellerPin = async (currentPin: string, newPin: string) => {
    if (!sellerToken) {
      return { ok: false, error: 'Sesi penjual terkunci.' };
    }
    try {
      const res = await fetch('/api/seller/change-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sellerToken}`,
        },
        body: JSON.stringify({ currentPin: currentPin.trim(), newPin: newPin.trim() }),
      });
      const data = await parseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (!data) {
        return { ok: false, error: 'Server penggantian PIN tidak tersedia.' };
      }
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error || 'Gagal mengganti PIN.' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Gagal menghubungi server.' };
    }
  };

  const ownerResetSellerPin = async (newPin: string) => {
    try {
      let user = auth.currentUser;
      if (!user || !user.emailVerified || user.email !== OWNER_ADMIN_EMAIL) {
        googleProvider.setCustomParameters({ prompt: 'select_account' });
        const cred = await signInWithPopup(auth, googleProvider);
        user = cred.user;
      }
      if (!user || !user.emailVerified || user.email !== OWNER_ADMIN_EMAIL) {
        return {
          ok: false,
          error: `Akun harus menggunakan Google Owner (${OWNER_ADMIN_EMAIL}) untuk mengatur ulang PIN.`,
        };
      }
      const idToken = await user.getIdToken(true);
      const res = await fetch('/api/seller/owner-reset-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, newPin: newPin.trim() }),
      });
      const data = await parseJsonResponse<{ ok?: boolean; token?: string; error?: string }>(res);
      if (!data) {
        // Owner Google already verified via Firebase Auth — unlock Seller POV cleanly even if backend PIN endpoint isn't reachable
        setSellerPinStatus((prev) => ({ ...prev, loading: false, pinUnlocked: true }));
        setCloudSyncError('');
        return { ok: true };
      }
      if (!res.ok || !data.ok || !data.token) {
        return { ok: false, error: data.error || 'Gagal mengatur ulang PIN penjual.' };
      }
      setSellerToken(data.token);
      setSellerPinStatus({
        loading: false,
        pinConfigured: true,
        usingEnvPin: false,
        pinUnlocked: true,
        apiAvailable: true,
      });
      setCloudSyncError('');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Verifikasi Google Owner gagal atau dibatalkan.';
      return { ok: false, error: msg };
    }
  };

  const unlockWithOwnerGoogle = async () => {
    try {
      let user = auth.currentUser;
      if (!user || !user.emailVerified || user.email !== OWNER_ADMIN_EMAIL) {
        googleProvider.setCustomParameters({ prompt: 'select_account' });
        const cred = await signInWithPopup(auth, googleProvider);
        user = cred.user;
      }
      if (!user || !user.emailVerified || user.email !== OWNER_ADMIN_EMAIL) {
        return {
          ok: false,
          error: `Hanya akun Google Owner (${OWNER_ADMIN_EMAIL}) yang dapat membuka langsung tanpa PIN.`,
        };
      }
      setSellerPinStatus((prev) => ({
        ...prev,
        loading: false,
        pinUnlocked: true,
      }));
      setCloudSyncError('');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login Google Owner dibatalkan atau popup diblokir.';
      return { ok: false, error: msg };
    }
  };

  const lockSellerPov = () => {
    setSellerToken(null);
    setSellerPinStatus((prev) => ({ ...prev, pinUnlocked: false }));
  };

  const signInSellerPassword = async (email: string, password: string) => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return {
        ok: false,
        error:
          language === 'id'
            ? 'Masukkan email akun penjual yang valid.'
            : 'Please enter a valid seller email address.',
      };
    }
    if (!password) {
      return {
        ok: false,
        error: language === 'id' ? 'Password penjual wajib diisi.' : 'Seller password is required.',
      };
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      try {
        localStorage.setItem('after_hour_seller_email', cleanEmail);
      } catch {
        // ignore storage errors
      }
      let approved = Boolean(
        cred.user.emailVerified && cred.user.email === OWNER_ADMIN_EMAIL
      );
      if (!approved) {
        try {
          const snap = await getDoc(doc(db, 'admins', cred.user.uid));
          approved = snap.exists();
        } catch {
          approved = false;
        }
      }
      setIsAdminListed(approved && cred.user.email !== OWNER_ADMIN_EMAIL);
      setSellerPinStatus((prev) => ({
        ...prev,
        loading: false,
        pinUnlocked: true,
      }));
      setCloudSyncError('');
      return {
        ok: true,
        needsOwnerApproval: !approved,
        uid: cred.user.uid,
      };
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/operation-not-allowed') {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Login Email/Password belum diaktifkan di Firebase Console (Authentication → Sign-in method → Email/Password).'
              : 'Email/Password sign-in is not enabled yet in Firebase Console (Authentication → Sign-in method → Email/Password).',
        };
      }
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Email atau password penjual salah. Pastikan akun sudah dibuat di Firebase Console (Authentication → Users).'
              : 'Incorrect seller email or password. Make sure the user exists in Firebase Console (Authentication → Users).',
        };
      }
      if (code === 'auth/invalid-email') {
        return {
          ok: false,
          error: language === 'id' ? 'Format email tidak valid.' : 'Invalid email format.',
        };
      }
      if (code === 'auth/too-many-requests') {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Terlalu banyak percobaan login gagal. Tunggu sebentar lalu coba lagi.'
              : 'Too many failed attempts. Please wait a moment and try again.',
        };
      }
      const msg = err instanceof Error ? err.message : 'Login Email/Password gagal.';
      return { ok: false, error: msg };
    }
  };

  const signInSellerGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user && cred.user.email !== OWNER_ADMIN_EMAIL) {
        try {
          const snap = await getDoc(doc(db, 'admins', cred.user.uid));
          setIsAdminListed(snap.exists());
        } catch {
          setIsAdminListed(false);
        }
      }
      setCloudSyncError('');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In dibatalkan.';
      return { ok: false, error: msg };
    }
  };

  const signOutSellerGoogle = async () => {
    await signOut(auth);
    setIsAdminListed(false);
    setAuthorizedAdmins([]);
  };

  const authorizeStaffUid = async (uid: string, email: string, role: AdminRole) => {
    if (!isOwnerUser || !firebaseUser?.email) {
      return { ok: false, error: 'Hanya akun Owner yang dapat mendaftarkan perangkat staf.' };
    }
    const cleanUid = uid.trim();
    const cleanEmail = email.trim();
    if (!/^[a-zA-Z0-9_-]{6,128}$/.test(cleanUid)) {
      return { ok: false, error: 'Format UID staf tidak valid.' };
    }
    if (cleanEmail.length < 3 || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Masukkan email staf yang valid.' };
    }
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: cleanEmail.slice(0, 160),
        role,
        addedBy: firebaseUser.email.slice(0, 160),
        createdAt: serverTimestamp(),
      });
      return { ok: true };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admins/${cleanUid}`);
    }
  };

  const removeStaffUid = async (uid: string) => {
    if (!isOwnerUser) return;
    try {
      await deleteDoc(doc(db, 'admins', uid));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
    }
  };

  // -------------------------------------------------------------------------
  // Catalog & Bundles (Real-time synced overrides from Firestore)
  // -------------------------------------------------------------------------
  const [catalogOverrides, setCatalogOverrides] = useState<Record<string, Partial<Product> & { isCustom?: boolean }>>({});
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [localCosts, setLocalCosts] = useState<Record<string, number>>({});
  const [bundles] = useState<MealBundle[]>(INITIAL_BUNDLES);
  const [wishlist, setWishlist] = useState<string[]>(['es-kopi-ruang', 'taman-belakang', 'ruang-bersama-1l']);

  useEffect(() => {
    const q = query(collection(db, 'catalog_overrides'), where('isPublic', '==', true), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const nextOverrides: Record<string, Partial<Product> & { isCustom?: boolean }> = {};
        const nextCustom: Product[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Partial<Product> & { isCustom?: boolean; isPublic?: boolean };
          if (!d.id) return;
          if (d.isCustom && d.name && d.category) {
            nextCustom.push({
              id: d.id,
              name: d.name,
              nameEn: d.nameEn || d.name,
              category: d.category as ProductCategory,
              price: Number(d.price) || 15000,
              cost: 7000,
              available: d.available ?? true,
              isBestSeller: Boolean(d.isBestSeller),
              descriptionId: d.descriptionId || '',
              descriptionEn: d.descriptionEn || d.descriptionId || '',
              image: d.image || INITIAL_PRODUCTS[0].image,
              isDrink: d.isDrink ?? true,
              supportsBeans: d.supportsBeans ?? false,
              variantOptions: { temps: ['Iced'] },
              flavorTags: ['sweet'],
              moodTags: ['comfort'],
            });
          } else {
            nextOverrides[d.id] = d;
          }
        });
        setCatalogOverrides(nextOverrides);
        setCustomProducts(nextCustom);
      },
      (error) => {
        setCloudSyncError(error.message);
      }
    );
    return unsub;
  }, []);

  const products = useMemo<Product[]>(() => {
    const mergedBase = INITIAL_PRODUCTS.map((p) => {
      const ov = catalogOverrides[p.id];
      const costOverride = localCosts[p.id];
      if (!ov && costOverride === undefined) return p;
      return {
        ...p,
        ...(ov?.price !== undefined ? { price: Number(ov.price) } : {}),
        ...(ov?.available !== undefined ? { available: Boolean(ov.available) } : {}),
        ...(ov?.name ? { name: ov.name } : {}),
        ...(costOverride !== undefined ? { cost: costOverride } : {}),
      };
    });
    return [...customProducts, ...mergedBase];
  }, [catalogOverrides, customProducts, localCosts]);

  const updateProduct = (id: string, patch: Partial<Product>) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;

    if (patch.cost !== undefined) {
      setLocalCosts((prev) => ({ ...prev, [id]: Math.max(0, Number(patch.cost)) }));
    }

    const nextPrice = Math.max(1000, Math.min(2000000, Number(patch.price ?? target.price)));
    const nextAvailable = patch.available ?? target.available;

    setCatalogOverrides((prev) => ({
      ...prev,
      [id]: { ...prev[id], id, price: nextPrice, available: nextAvailable },
    }));

    if (isCloudAdmin) {
      const payload: Record<string, unknown> = {
        id,
        price: nextPrice,
        available: nextAvailable,
        isPublic: true,
        updatedAt: serverTimestamp(),
      };
      if (target.name) payload.name = target.name.slice(0, 120);
      if (target.nameEn) payload.nameEn = target.nameEn.slice(0, 120);
      if (target.category) payload.category = String(target.category).slice(0, 40);
      void setDoc(doc(db, 'catalog_overrides', id), payload, { merge: true }).catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, `catalog_overrides/${id}`);
      });
    }
  };

  const addProduct = (product: Product) => {
    setCustomProducts((prev) => [product, ...prev]);
    if (isCloudAdmin) {
      void setDoc(doc(db, 'catalog_overrides', product.id), {
        id: product.id,
        name: product.name.slice(0, 120),
        nameEn: product.nameEn.slice(0, 120),
        category: String(product.category).slice(0, 40),
        price: Math.max(1000, Math.min(2000000, product.price)),
        available: product.available,
        isBestSeller: product.isBestSeller,
        descriptionId: product.descriptionId.slice(0, 400),
        descriptionEn: product.descriptionEn.slice(0, 400),
        image: product.image.slice(0, 300),
        isDrink: product.isDrink,
        supportsBeans: Boolean(product.supportsBeans),
        isCustom: true,
        isPublic: true,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.CREATE, `catalog_overrides/${product.id}`);
      });
    }
  };

  const getBundleSavings = (bundle: MealBundle, selectedDrinkId?: string) => {
    const food = products.find((p) => p.id === bundle.foodProductId);
    const drink = products.find((p) => p.id === (selectedDrinkId || bundle.defaultDrinkId));
    const normalTotal = (food?.price ?? 0) + (drink?.price ?? 0);
    const savings = Math.max(0, normalTotal - bundle.bundlePrice);
    return { normalTotal, savings };
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // -------------------------------------------------------------------------
  // Cart & Orders (Cross-Device Real-Time Sync!)
  // -------------------------------------------------------------------------
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [myOrderIds, setMyOrderIds] = useState<string[]>(() => readStoredOrderIds());
  const [buyerOrdersMap, setBuyerOrdersMap] = useState<Record<string, Order>>({});
  const [orderSyncStatus, setOrderSyncStatus] = useState<
    Record<string, { status: 'syncing' | 'synced' | 'error'; error?: string }>
  >({});
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [orderContactsMap, setOrderContactsMap] = useState<
    Record<string, { customerPhone?: string; deliveryAddress?: string }>
  >({});

  const persistMyOrderId = (orderId: string) => {
    setMyOrderIds((prev) => {
      const next = [orderId, ...prev.filter((x) => x !== orderId)].slice(0, 10);
      try {
        localStorage.setItem(STORAGE_MY_ORDERS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Buyer device live tracking of their own order(s) (up to 3 most recent to keep reads bounded)
  useEffect(() => {
    if (isCloudAdmin) return;
    const trackedIds = myOrderIds.slice(0, 3);
    if (trackedIds.length === 0) return;

    const unsubs = trackedIds.map((oid) =>
      onSnapshot(
        doc(db, 'orders', oid),
        (snap) => {
          if (!snap.exists()) return;
          const d = snap.data() as Record<string, unknown>;
          const mapped: Order = {
            id: String(d.id || oid),
            orderNumber: String(d.orderNumber || oid),
            createdAt: String(d.createdAtDisplay || ''),
            customerName: String(d.customerLabel || 'Tamu AFTER HOUR'),
            customerPhone: '-',
            method: (d.method as OrderMethod) || 'Dine In',
            paymentMethod: (d.paymentMethod as PaymentMethodType) || 'QRIS',
            tableNumber: typeof d.tableNumber === 'string' ? d.tableNumber : undefined,
            pickupTime: typeof d.pickupTime === 'string' ? d.pickupTime : undefined,
            items: Array.isArray(d.items) ? (d.items as CartItem[]) : [],
            subtotal: Number(d.subtotal || 0),
            discount: Number(d.discount || 0),
            promoCode: typeof d.promoCode === 'string' ? d.promoCode : undefined,
            serviceFee: Number(d.serviceFee || 0),
            tax: Number(d.tax || 0),
            deliveryFee: Number(d.deliveryFee || 0),
            total: Number(d.total || 0),
            totalCost: Number(d.totalCost || 0),
            status: (d.status as OrderStatus) || 'Order Received',
            paymentSimulationNote: String(d.paymentSimulationNote || ''),
            pointsEarned: Number(d.pointsEarned || 0),
          };
          setBuyerOrdersMap((prev) => ({ ...prev, [oid]: mapped }));
        },
        () => {
          // ignore if missing or unauthorized
        }
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [isCloudAdmin, myOrderIds]);

  // Seller real-time listeners (ONLY when PIN unlocked AND verified Cloud Admin)
  useEffect(() => {
    if (!authReady || !isCloudAdmin || !sellerPinStatus.pinUnlocked) {
      return;
    }

    const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list: Order[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          list.push({
            id: String(d.id || docSnap.id),
            orderNumber: String(d.orderNumber || docSnap.id),
            createdAt: String(d.createdAtDisplay || ''),
            customerName: String(d.customerLabel || 'Tamu AFTER HOUR'),
            customerPhone: '-',
            method: (d.method as OrderMethod) || 'Dine In',
            paymentMethod: (d.paymentMethod as PaymentMethodType) || 'QRIS',
            tableNumber: typeof d.tableNumber === 'string' ? d.tableNumber : undefined,
            pickupTime: typeof d.pickupTime === 'string' ? d.pickupTime : undefined,
            items: Array.isArray(d.items) ? (d.items as CartItem[]) : [],
            subtotal: Number(d.subtotal || 0),
            discount: Number(d.discount || 0),
            promoCode: typeof d.promoCode === 'string' ? d.promoCode : undefined,
            serviceFee: Number(d.serviceFee || 0),
            tax: Number(d.tax || 0),
            deliveryFee: Number(d.deliveryFee || 0),
            total: Number(d.total || 0),
            totalCost: Number(d.totalCost || 0),
            status: (d.status as OrderStatus) || 'Order Received',
            paymentSimulationNote: String(d.paymentSimulationNote || ''),
            pointsEarned: Number(d.pointsEarned || 0),
          });
        });
        setSellerOrders(list);
        setCloudSyncError('');
      },
      (err) => {
        setCloudSyncError(`Firestore orders sync error: ${err.message}`);
      }
    );

    const contactsQuery = query(collection(db, 'order_contacts'), orderBy('createdAt', 'desc'), limit(50));
    const unsubContacts = onSnapshot(
      contactsQuery,
      (snap) => {
        const map: Record<string, { customerPhone?: string; deliveryAddress?: string }> = {};
        snap.forEach((docSnap) => {
          const d = docSnap.data() as { orderId?: string; customerPhone?: string; deliveryAddress?: string };
          map[docSnap.id] = {
            customerPhone: d.customerPhone,
            deliveryAddress: d.deliveryAddress,
          };
        });
        setOrderContactsMap(map);
      },
      (err) => {
        setCloudSyncError(`Firestore contacts sync error: ${err.message}`);
      }
    );

    return () => {
      unsubOrders();
      unsubContacts();
    };
  }, [authReady, isCloudAdmin, sellerPinStatus.pinUnlocked]);

  const orders = useMemo<Order[]>(() => {
    if (isCloudAdmin && sellerPinStatus.pinUnlocked) {
      return sellerOrders.map((o) => {
        const contact = orderContactsMap[o.id];
        return {
          ...o,
          customerPhone: contact?.customerPhone || o.customerPhone,
          deliveryAddress: contact?.deliveryAddress || o.deliveryAddress,
        };
      });
    }
    return myOrderIds
      .map((id) => buyerOrdersMap[id])
      .filter((o): o is Order => Boolean(o));
  }, [isCloudAdmin, sellerPinStatus.pinUnlocked, sellerOrders, orderContactsMap, myOrderIds, buyerOrdersMap]);

  // -------------------------------------------------------------------------
  // Latte Art, Loyalty, Promos, Admin, Accounting, Community
  // -------------------------------------------------------------------------
  const [savedLatteDesigns, setSavedLatteDesigns] = useState<LatteArtDesign[]>([
    {
      id: 'la-default-heart',
      name: 'Classic Ruang Heart',
      category: 'Love & Friendship',
      templateId: 'heart',
      customText: 'AH',
      foamTint: '#E9DCC9',
      createdAt: '2026-12-10',
    },
  ]);

  const saveLatteDesign = (design: LatteArtDesign) => {
    setSavedLatteDesigns((prev) => [design, ...prev]);
  };

  const [member, setMember] = useState<MembershipAccount | null>(INITIAL_DEMO_MEMBER);
  const [loyaltyTx, setLoyaltyTx] = useState<LoyaltyTransaction[]>(INITIAL_LOYALTY_TX);
  const [vouchers, setVouchers] = useState<Voucher[]>(INITIAL_VOUCHERS);
  const [promoOverrides, setPromoOverrides] = useState<Record<string, boolean>>({});
  const [pointsRulePerAmount, setPointsRulePerAmountState] = useState<number>(10000);

  // Sync public promos & points rule in real time
  useEffect(() => {
    const q = query(collection(db, 'store_promos'), where('isPublic', '==', true), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const nextMap: Record<string, boolean> = {};
        snap.forEach((docSnap) => {
          const d = docSnap.data() as { id?: string; active?: boolean; pointsRulePerAmount?: number };
          if (docSnap.id === 'loyalty-points-rule' && typeof d.pointsRulePerAmount === 'number') {
            setPointsRulePerAmountState(d.pointsRulePerAmount);
          } else if (typeof d.active === 'boolean') {
            nextMap[docSnap.id] = d.active;
          }
        });
        setPromoOverrides(nextMap);
      },
      () => {
        // ignore non-fatal public read errors
      }
    );
    return unsub;
  }, []);

  const promos = useMemo<PromoCampaign[]>(() => {
    return INITIAL_PROMOS.map((p) =>
      promoOverrides[p.id] !== undefined ? { ...p, active: promoOverrides[p.id] } : p
    );
  }, [promoOverrides]);

  const setPointsRulePerAmount = (amount: number) => {
    const bounded = Math.max(1000, Math.min(1000000, Number(amount) || 10000));
    setPointsRulePerAmountState(bounded);
    if (isCloudAdmin) {
      void setDoc(doc(db, 'store_promos', 'loyalty-points-rule'), {
        id: 'loyalty-points-rule',
        pointsRulePerAmount: bounded,
        isPublic: true,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, 'store_promos/loyalty-points-rule');
      });
    }
  };

  const [adminRole, setAdminRole] = useState<AdminRole>('Owner');
  const [inventoryOverrides, setInventoryOverrides] = useState<Record<string, { stock: number; lastUpdated: string }>>({});
  const [suppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [localExpenses, setLocalExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [cloudExpenses, setCloudExpenses] = useState<ExpenseRecord[]>([]);
  const [accounts] = useState<Account[]>(CHART_OF_ACCOUNTS);
  const [cloudJournals, setCloudJournals] = useState<JournalEntry[]>([]);

  // Seller-only listeners for inventory, ledger/expenses, reservations, and staff admins
  const [reservations, setReservations] = useState<TableReservation[]>([
    {
      id: 'res-1',
      name: 'Farhan M. (Demo)',
      date: '2026-12-15',
      time: '14:00',
      guests: 3,
      zone: 'Quiet Focus',
      status: 'Simulated Hold',
    },
  ]);

  useEffect(() => {
    if (!authReady || !isCloudAdmin || !sellerPinStatus.pinUnlocked) return;

    const invQuery = query(collection(db, 'store_inventory'), limit(50));
    const unsubInv = onSnapshot(
      invQuery,
      (snap) => {
        const next: Record<string, { stock: number; lastUpdated: string }> = {};
        snap.forEach((d) => {
          const val = d.data() as { stock?: number; lastUpdated?: string };
          if (typeof val.stock === 'number') {
            next[d.id] = { stock: val.stock, lastUpdated: val.lastUpdated || new Date().toISOString().slice(0, 10) };
          }
        });
        setInventoryOverrides(next);
      },
      (err) => setCloudSyncError(`Inventory sync error: ${err.message}`)
    );

    const ledgerQuery = query(collection(db, 'seller_ledger'), orderBy('createdAt', 'desc'), limit(100));
    const unsubLedger = onSnapshot(
      ledgerQuery,
      (snap) => {
        const nextJ: JournalEntry[] = [];
        const nextE: ExpenseRecord[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          if (d.kind === 'expense') {
            nextE.push({
              id: String(d.id || docSnap.id),
              date: String(d.date || ''),
              category: (d.category as ExpenseRecord['category']) || 'Bahan Baku',
              description: String(d.descriptionId || ''),
              amount: Number(d.amount || 0),
              accountCode: String(d.accountCode || '5205'),
              postedToJournal: true,
            });
          } else {
            nextJ.push({
              id: String(d.id || docSnap.id),
              txNumber: String(d.txNumber || 'TRX-2026'),
              date: String(d.date || ''),
              descriptionId: String(d.descriptionId || ''),
              descriptionEn: String(d.descriptionEn || ''),
              entryType: (d.entryType as JournalEntry['entryType']) || 'Regular',
              source: (d.source as JournalEntry['source']) || 'Manual',
              lines: Array.isArray(d.lines) ? (d.lines as JournalEntry['lines']) : [],
            });
          }
        });
        setCloudJournals(nextJ);
        setCloudExpenses(nextE);
      },
      (err) => setCloudSyncError(`Ledger sync error: ${err.message}`)
    );

    const resQuery = query(collection(db, 'reservations'), orderBy('createdAt', 'desc'), limit(30));
    const unsubRes = onSnapshot(
      resQuery,
      (snap) => {
        const list: TableReservation[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          list.push({
            id: String(d.id || docSnap.id),
            name: String(d.name || ''),
            date: String(d.date || ''),
            time: String(d.time || ''),
            guests: Number(d.guests || 1),
            zone: (d.zone as TableReservation['zone']) || 'Quiet Focus',
            status: (d.status as TableReservation['status']) || 'Simulated Hold',
          });
        });
        if (list.length > 0) setReservations(list);
      },
      (err) => setCloudSyncError(`Reservations sync error: ${err.message}`)
    );

    const adminsQuery = query(collection(db, 'admins'), limit(30));
    const unsubAdmins = onSnapshot(
      adminsQuery,
      (snap) => {
        const list: AuthorizedAdminDoc[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data() as AuthorizedAdminDoc;
          list.push({
            uid: d.uid || docSnap.id,
            email: d.email,
            role: d.role,
            addedBy: d.addedBy,
          });
        });
        setAuthorizedAdmins(list);
      },
      () => {
        // ignore if not allowed
      }
    );

    return () => {
      unsubInv();
      unsubLedger();
      unsubRes();
      unsubAdmins();
    };
  }, [authReady, isCloudAdmin, sellerPinStatus.pinUnlocked]);

  const inventory = useMemo<InventoryItem[]>(() => {
    return INITIAL_INVENTORY.map((item) =>
      inventoryOverrides[item.id]
        ? { ...item, stock: inventoryOverrides[item.id].stock, lastUpdated: inventoryOverrides[item.id].lastUpdated }
        : item
    );
  }, [inventoryOverrides]);

  const expenses = useMemo<ExpenseRecord[]>(() => {
    return [...cloudExpenses, ...localExpenses];
  }, [cloudExpenses, localExpenses]);

  // Derive automatic accounting journal entries from live synced orders + cloud manual journals + initial journals
  const journalEntries = useMemo<JournalEntry[]>(() => {
    const orderJournals: JournalEntry[] = [];
    orders.forEach((ord, idx) => {
      const afterDiscount = Math.max(0, ord.subtotal - ord.discount);
      const netRevenue = afterDiscount + ord.deliveryFee;
      const taxAndService = ord.serviceFee + ord.tax;
      const dateStr = ord.createdAt?.slice(0, 10) || new Date().toISOString().slice(0, 10);
      orderJournals.push({
        id: `je-sync-${ord.id}`,
        txNumber: `ORD-${String(orders.length - idx).padStart(3, '0')}`,
        date: dateStr,
        descriptionId: `Penjualan ${ord.orderNumber} (${ord.method} · ${ord.paymentMethod ?? 'QRIS'})`,
        descriptionEn: `Sales ${ord.orderNumber} (${ord.method} · ${ord.paymentMethod ?? 'QRIS'})`,
        entryType: 'Regular',
        source: 'POS Order',
        lines: [
          { accountCode: '1101', debit: ord.total, credit: 0 },
          { accountCode: ord.orderNumber.startsWith('POS') ? '4101' : '4102', debit: 0, credit: netRevenue },
          ...(taxAndService > 0 ? [{ accountCode: '2102', debit: 0, credit: taxAndService }] : []),
        ],
      });
      if (ord.totalCost > 0) {
        orderJournals.push({
          id: `je-sync-cogs-${ord.id}`,
          txNumber: `HPP-${String(orders.length - idx).padStart(3, '0')}`,
          date: dateStr,
          descriptionId: `Pengakuan HPP Pesanan ${ord.orderNumber}`,
          descriptionEn: `COGS Recognition ${ord.orderNumber}`,
          entryType: 'Adjusting',
          source: 'POS Order',
          lines: [
            { accountCode: '5101', debit: ord.totalCost, credit: 0 },
            { accountCode: '1103', debit: 0, credit: ord.totalCost },
          ],
        });
      }
    });
    return [...orderJournals, ...cloudJournals, ...INITIAL_JOURNAL_ENTRIES];
  }, [orders, cloudJournals]);

  // Community
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [feedbackList, setFeedbackList] = useState<CustomerFeedback[]>([]);

  const addToCart = (item: Omit<CartItem, 'cartItemId'>) => {
    const cartItemId = `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setCart((prev) => {
      if (item.type === 'product' && !item.latteArtDesign && !item.notes) {
        const existingIdx = prev.findIndex(
          (c) =>
            c.type === 'product' &&
            c.productId === item.productId &&
            !c.latteArtDesign &&
            !c.notes &&
            JSON.stringify(c.variant) === JSON.stringify(item.variant)
        );
        if (existingIdx >= 0) {
          return prev.map((c, idx) => (idx === existingIdx ? { ...c, qty: c.qty + item.qty } : c));
        }
      }
      return [...prev, { ...item, cartItemId }];
    });
  };

  const updateCartQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.cartItemId === cartItemId ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const updateCartItemNotes = (cartItemId: string, notes: string) => {
    setCart((prev) => prev.map((c) => (c.cartItemId === cartItemId ? { ...c, notes } : c)));
  };

  const updateCartItemVariant = (cartItemId: string, variantPatch: NonNullable<CartItem['variant']>) => {
    setCart((prev) =>
      prev.map((c) => {
        if (c.cartItemId !== cartItemId) return c;
        const baseProduct = c.productId ? products.find((p) => p.id === c.productId) : undefined;
        const nextVariant = { ...c.variant, ...variantPatch };
        if (!baseProduct) return { ...c, variant: nextVariant };
        const { unitPrice, unitCost } = computeProductPriceAndCost(baseProduct, nextVariant);
        return { ...c, variant: nextVariant, unitPrice, unitCost };
      })
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((c) => c.cartItemId !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const applyPromoCode = (code: string, subtotal: number) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return null;

    const voucher = vouchers.find((v) => v.code === clean && !v.redeemed);
    if (voucher && subtotal >= voucher.minSpend) {
      return { discount: Math.min(voucher.discountAmount, subtotal), label: voucher.code };
    }

    const promo = promos.find((p) => p.code === clean && p.active);
    if (promo && subtotal >= promo.minSpend) {
      const calc = Math.round((subtotal * promo.discountPercent) / 100);
      return { discount: Math.min(calc, promo.maxDiscount, subtotal), label: promo.code };
    }
    return null;
  };

  const placeOrder: StoreContextValue['placeOrder'] = ({
    customerName,
    customerPhone,
    method,
    paymentMethod = 'QRIS',
    tableNumber,
    pickupTime,
    deliveryAddress,
    promoCode,
    splitBill,
  }) => {
    const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
    const totalCost = cart.reduce((acc, item) => acc + item.unitCost * item.qty, 0);
    const promoResult = promoCode ? applyPromoCode(promoCode, subtotal) : null;
    const discount = promoResult ? promoResult.discount : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const serviceFee = Math.round(afterDiscount * 0.05);
    const tax = Math.round(afterDiscount * 0.1);
    const deliveryFee = method === 'Delivery' ? 12000 : 0;
    const total = afterDiscount + serviceFee + tax + deliveryFee;

    const pointsEarned = member ? Math.floor(afterDiscount / Math.max(1000, pointsRulePerAmount)) : 0;
    const orderId = generateSafeId('ord');
    const orderNumber = `AH-${String(Math.floor(1000 + (Date.now() % 9000)))}`;
    const createdAtDisplay = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const customerLabel = (customerName.trim() || 'Tamu AFTER HOUR').slice(0, 80);
    const cleanPhone = (customerPhone.trim() || '-').slice(0, 40);
    const cleanAddress = (
      method === 'Delivery' ? deliveryAddress?.trim() || 'Area Kampus / Kota (Simulasi)' : '-'
    ).slice(0, 240);
    const finalPaymentMethod: PaymentMethodType = splitBill ? 'Split Bill' : paymentMethod;
    const initialStatus: OrderStatus = paymentMethod === 'QRIS' ? 'Confirmed' : 'Order Received';
    const paymentNote =
      paymentMethod === 'QRIS'
        ? 'Pembayaran QRIS GoPay Merchant (NMID ID1025460744028) — Simulasi'
        : 'Simulasi checkout kasir / tunai';

    const compactItems = cart.slice(0, 30).map((it) => ({
      cartItemId: it.cartItemId,
      title: it.title.slice(0, 100),
      qty: it.qty,
      unitPrice: it.unitPrice,
      unitCost: it.unitCost,
      ...(it.notes ? { notes: it.notes.slice(0, 120) } : {}),
    }));

    const itemsSummary = compactItems.map((it) => `${it.title} x${it.qty}`).join(', ').slice(0, 1000) || 'Menu AFTER HOUR';

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      createdAt: createdAtDisplay,
      customerName: customerLabel,
      customerPhone: cleanPhone,
      method,
      paymentMethod: finalPaymentMethod,
      tableNumber: method === 'Dine In' ? (tableNumber || 'M-04').slice(0, 40) : undefined,
      pickupTime: method === 'Pick Up' ? (pickupTime || '15 menit lagi').slice(0, 40) : undefined,
      deliveryAddress: method === 'Delivery' ? cleanAddress : undefined,
      items: [...cart],
      subtotal,
      discount,
      promoCode: promoResult?.label,
      serviceFee,
      tax,
      deliveryFee,
      total,
      totalCost,
      status: initialStatus,
      paymentSimulationNote: paymentNote,
      splitBill,
      pointsEarned,
    };

    // Optimistic update + track on this buyer device
    persistMyOrderId(orderId);
    setBuyerOrdersMap((prev) => ({ ...prev, [orderId]: newOrder }));
    setOrderSyncStatus((prev) => ({ ...prev, [orderId]: { status: 'syncing' } }));

    // Atomic batch write to Firestore (/orders + PII-isolated /order_contacts)
    const orderPayload: Record<string, unknown> = {
      id: orderId,
      orderNumber,
      createdAtDisplay,
      customerLabel,
      method,
      paymentMethod: finalPaymentMethod,
      itemsSummary,
      items: compactItems,
      subtotal,
      discount,
      serviceFee,
      tax,
      deliveryFee,
      total,
      totalCost,
      status: initialStatus,
      paymentSimulationNote: paymentNote.slice(0, 180),
      pointsEarned,
      source: 'web',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (newOrder.tableNumber) orderPayload.tableNumber = newOrder.tableNumber;
    if (newOrder.pickupTime) orderPayload.pickupTime = newOrder.pickupTime;
    if (newOrder.promoCode) orderPayload.promoCode = newOrder.promoCode.slice(0, 32);

    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), orderPayload);
    batch.set(doc(db, 'order_contacts', orderId), {
      orderId,
      customerPhone: cleanPhone,
      deliveryAddress: cleanAddress,
      createdAt: serverTimestamp(),
    });
    void batch
      .commit()
      .then(() => {
        setOrderSyncStatus((prev) => ({ ...prev, [orderId]: { status: 'synced' } }));
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : String(err);
        setOrderSyncStatus((prev) => ({ ...prev, [orderId]: { status: 'error', error: msg } }));
        setCloudSyncError(`Gagal mengirim pesanan ${orderNumber} ke database: ${msg}`);
      });

    if (promoResult) {
      setVouchers((prev) =>
        prev.map((v) => (v.code === promoResult.label ? { ...v, redeemed: true } : v))
      );
    }

    if (member && pointsEarned > 0) {
      setMember((prev) => {
        if (!prev) return prev;
        const nextSpend = prev.lifetimeSpend + afterDiscount;
        let nextTier: MembershipTier = prev.tier;
        if (nextSpend >= 1500000) nextTier = 'Gold';
        else if (nextSpend >= 500000) nextTier = 'Silver';
        return {
          ...prev,
          points: prev.points + pointsEarned,
          lifetimeSpend: nextSpend,
          tier: nextTier,
        };
      });
      setLoyaltyTx((prev) => [
        {
          id: `ltx-${Date.now()}`,
          memberId: member.memberId,
          date: new Date().toISOString().slice(0, 10),
          descriptionId: `Transaksi Simulasi ${orderNumber}`,
          descriptionEn: `Simulated Order ${orderNumber}`,
          pointsChange: pointsEarned,
          type: 'earn',
        },
        ...prev,
      ]);
    }

    clearCart();
    setPendingPromoCode('');
    return newOrder;
  };

  const advanceOrderStatus = (orderId: string, status: OrderStatus) => {
    setSellerOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    setBuyerOrdersMap((prev) => (prev[orderId] ? { ...prev, [orderId]: { ...prev[orderId], status } } : prev));
    if (isCloudAdmin) {
      void updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      });
    }
  };

  const recordCounterSale = (
    saleItems: { productId: string; qty: number }[],
    customerName = 'Pelanggan Kasir (Walk-in)'
  ): Order | null => {
    const validLines = saleItems
      .map((si) => {
        const prod = products.find((p) => p.id === si.productId);
        if (!prod || si.qty <= 0) return null;
        return { prod, qty: si.qty };
      })
      .filter((x): x is { prod: Product; qty: number } => Boolean(x));

    if (validLines.length === 0) return null;

    const subtotal = validLines.reduce((s, l) => s + l.prod.price * l.qty, 0);
    const totalCost = validLines.reduce((s, l) => s + l.prod.cost * l.qty, 0);
    const serviceFee = Math.round(subtotal * 0.05);
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + serviceFee + tax;
    const orderId = generateSafeId('pos');
    const orderNumber = `POS-${String(Math.floor(1000 + (Date.now() % 9000)))}`;
    const createdAtDisplay = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const customerLabel = (customerName.trim() || 'Pelanggan Kasir').slice(0, 80);

    const itemsList: CartItem[] = validLines.slice(0, 30).map((l, idx) => ({
      cartItemId: `pos-ci-${Date.now()}-${idx}`,
      type: 'product',
      productId: l.prod.id,
      title: language === 'id' ? l.prod.name : l.prod.nameEn,
      unitPrice: l.prod.price,
      unitCost: l.prod.cost,
      qty: l.qty,
      image: l.prod.image,
    }));

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      createdAt: createdAtDisplay,
      customerName: customerLabel,
      customerPhone: '-',
      method: 'Dine In',
      paymentMethod: 'QRIS',
      tableNumber: 'Counter POS',
      items: itemsList,
      subtotal,
      discount: 0,
      serviceFee,
      tax,
      deliveryFee: 0,
      total,
      totalCost,
      status: 'Confirmed',
      paymentSimulationNote: 'Transaksi Kasir POS / QRIS Simulasi (POV Penjual)',
      pointsEarned: 0,
    };

    setSellerOrders((prev) => [newOrder, ...prev]);

    if (isCloudAdmin) {
      const compactItems = itemsList.map((it) => ({
        cartItemId: it.cartItemId,
        title: it.title.slice(0, 100),
        qty: it.qty,
        unitPrice: it.unitPrice,
        unitCost: it.unitCost,
      }));
      const batch = writeBatch(db);
      batch.set(doc(db, 'orders', orderId), {
        id: orderId,
        orderNumber,
        createdAtDisplay,
        customerLabel,
        method: 'Dine In',
        paymentMethod: 'QRIS',
        tableNumber: 'Counter POS',
        itemsSummary: compactItems.map((it) => `${it.title} x${it.qty}`).join(', ').slice(0, 1000),
        items: compactItems,
        subtotal,
        discount: 0,
        serviceFee,
        tax,
        deliveryFee: 0,
        total,
        totalCost,
        status: 'Confirmed',
        paymentSimulationNote: 'Transaksi Kasir POS / QRIS Simulasi (POV Penjual)',
        pointsEarned: 0,
        source: 'pos',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'order_contacts', orderId), {
        orderId,
        customerPhone: '-',
        deliveryAddress: '-',
        createdAt: serverTimestamp(),
      });
      void batch.commit().catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
      });
    }

    return newOrder;
  };

  const loginDemoMember = (name?: string, email?: string) => {
    if (!name && !email) {
      setMember(INITIAL_DEMO_MEMBER);
      return;
    }
    setMember({
      memberId: `AH-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      name: `${name?.trim() || 'Tamu Baru'} (Demo)`,
      email: email?.trim() || 'tamu.demo@afterhour.sim',
      tier: 'Member',
      points: 10,
      lifetimeSpend: 0,
      birthdayMonth: 12,
      joinedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const logoutMember = () => setMember(null);

  const redeemVoucher = (voucherId: string) => {
    if (!member) return { ok: false, message: 'Silakan masuk dengan akun demo terlebih dahulu.' };
    const v = vouchers.find((x) => x.id === voucherId);
    if (!v) return { ok: false, message: 'Voucher tidak ditemukan.' };
    if (v.redeemed) return { ok: false, message: 'Voucher sudah digunakan.' };
    const tierOrder: Record<MembershipTier, number> = { Member: 1, Silver: 2, Gold: 3 };
    if (tierOrder[member.tier] < tierOrder[v.minTier]) {
      return { ok: false, message: `Memerlukan tier ${v.minTier}.` };
    }
    if (member.points < v.pointsCost) {
      return { ok: false, message: 'Poin belum mencukupi.' };
    }
    if (v.pointsCost > 0) {
      setMember({ ...member, points: member.points - v.pointsCost });
      setLoyaltyTx((prev) => [
        {
          id: `ltx-rdm-${Date.now()}`,
          memberId: member.memberId,
          date: new Date().toISOString().slice(0, 10),
          descriptionId: `Klaim Voucher ${v.code}`,
          descriptionEn: `Claimed Voucher ${v.code}`,
          pointsChange: -v.pointsCost,
          type: 'redeem',
        },
        ...prev,
      ]);
    }
    return {
      ok: true,
      message:
        language === 'id'
          ? `Kode ${v.code} siap digunakan di keranjang checkout!`
          : `Code ${v.code} is ready to apply at checkout!`,
    };
  };

  const togglePromoActive = (id: string) => {
    const current = promos.find((p) => p.id === id);
    const nextActive = current ? !current.active : true;
    setPromoOverrides((prev) => ({ ...prev, [id]: nextActive }));
    if (isCloudAdmin) {
      void setDoc(doc(db, 'store_promos', id), {
        id,
        active: nextActive,
        isPublic: true,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, `store_promos/${id}`);
      });
    }
  };

  const adjustInventoryStock = (id: string, delta: number) => {
    const current = inventory.find((x) => x.id === id);
    if (!current) return;
    const nextStock = Math.max(0, Math.min(1000000, current.stock + delta));
    const lastUpdated = new Date().toISOString().slice(0, 10);
    setInventoryOverrides((prev) => ({ ...prev, [id]: { stock: nextStock, lastUpdated } }));
    if (isCloudAdmin) {
      void setDoc(doc(db, 'store_inventory', id), {
        id,
        stock: nextStock,
        lastUpdated,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, `store_inventory/${id}`);
      });
    }
  };

  const updateEmployeeShift = (id: string, shift: string, status: Employee['status']) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, shift, status } : e)));
  };

  const recordExpense = (exp: Omit<ExpenseRecord, 'id' | 'postedToJournal'>) => {
    const expId = generateSafeId('exp');
    const jeId = generateSafeId('je-exp');
    const newExp: ExpenseRecord = { ...exp, id: expId, postedToJournal: true };
    const txIdx = String(journalEntries.length + 1).padStart(3, '0');
    const descId = `Beban Operasional (${exp.category}): ${exp.description}`.slice(0, 240);
    const descEn = `Operating Expense (${exp.category}): ${exp.description}`.slice(0, 240);

    if (isCloudAdmin) {
      const batch = writeBatch(db);
      batch.set(doc(db, 'seller_ledger', expId), {
        id: expId,
        kind: 'expense',
        date: exp.date.slice(0, 20),
        category: exp.category.slice(0, 40),
        descriptionId: exp.description.slice(0, 240),
        amount: Math.max(0, Number(exp.amount)),
        accountCode: exp.accountCode.slice(0, 20),
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, 'seller_ledger', jeId), {
        id: jeId,
        kind: 'journal',
        txNumber: `TRX-2026-${txIdx}`.slice(0, 40),
        date: exp.date.slice(0, 20),
        descriptionId: descId,
        descriptionEn: descEn,
        entryType: 'Regular',
        source: 'Expense',
        lines: [
          { accountCode: exp.accountCode, debit: exp.amount, credit: 0 },
          { accountCode: '1101', debit: 0, credit: exp.amount },
        ],
        createdAt: serverTimestamp(),
      });
      void batch.commit().catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, `seller_ledger/${expId}`);
      });
    } else {
      setLocalExpenses((prev) => [newExp, ...prev]);
    }
  };

  const addJournalEntry = (entry: Omit<JournalEntry, 'id' | 'txNumber'>) => {
    const totalDebit = entry.lines.reduce((s, l) => s + Number(l.debit || 0), 0);
    const totalCredit = entry.lines.reduce((s, l) => s + Number(l.credit || 0), 0);
    if (totalDebit <= 0 || totalDebit !== totalCredit) {
      return {
        ok: false,
        error:
          language === 'id'
            ? 'Total Debit harus sama dengan Total Kredit dan lebih dari 0.'
            : 'Total Debit must equal Total Credit and be greater than 0.',
      };
    }
    const jeId = generateSafeId('je-man');
    const txNumber = `TRX-2026-${String(journalEntries.length + 1).padStart(3, '0')}`.slice(0, 40);
    const fullEntry: JournalEntry = { ...entry, id: jeId, txNumber };
    setCloudJournals((prev) => [fullEntry, ...prev]);

    if (isCloudAdmin) {
      void setDoc(doc(db, 'seller_ledger', jeId), {
        id: jeId,
        kind: 'journal',
        txNumber,
        date: entry.date.slice(0, 20),
        descriptionId: entry.descriptionId.slice(0, 240),
        descriptionEn: entry.descriptionEn.slice(0, 240),
        entryType: entry.entryType.slice(0, 30),
        source: entry.source.slice(0, 40),
        lines: entry.lines.slice(0, 20),
        createdAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.CREATE, `seller_ledger/${jeId}`);
      });
    }
    return { ok: true };
  };

  const accounting = useMemo<AccountingMetrics>(() => {
    const accountBalances: Record<string, { debit: number; credit: number; balance: number }> = {};
    for (const acc of accounts) {
      accountBalances[acc.code] = { debit: 0, credit: 0, balance: 0 };
    }

    let totalJournalDebits = 0;
    let totalJournalCredits = 0;

    for (const je of journalEntries) {
      if (je.entryType === 'Closing') continue;
      for (const line of je.lines) {
        if (!accountBalances[line.accountCode]) {
          accountBalances[line.accountCode] = { debit: 0, credit: 0, balance: 0 };
        }
        accountBalances[line.accountCode].debit += line.debit;
        accountBalances[line.accountCode].credit += line.credit;
        totalJournalDebits += line.debit;
        totalJournalCredits += line.credit;
      }
    }

    for (const acc of accounts) {
      const b = accountBalances[acc.code];
      b.balance = acc.normalBalance === 'Debit' ? b.debit - b.credit : b.credit - b.debit;
    }

    const totalRevenue = (accountBalances['4101']?.balance ?? 0) + (accountBalances['4102']?.balance ?? 0);
    const cogs = accountBalances['5101']?.balance ?? 0;
    const grossProfit = totalRevenue - cogs;
    const operatingExpenses =
      (accountBalances['5201']?.balance ?? 0) +
      (accountBalances['5202']?.balance ?? 0) +
      (accountBalances['5203']?.balance ?? 0) +
      (accountBalances['5204']?.balance ?? 0) +
      (accountBalances['5205']?.balance ?? 0);
    const netIncome = grossProfit - operatingExpenses;

    const cashBalance = accountBalances['1101']?.balance ?? 0;
    const ar = accountBalances['1102']?.balance ?? 0;
    const inventoryValue = accountBalances['1103']?.balance ?? 0;
    const equipGross = accountBalances['1201']?.balance ?? 0;
    const accumDep = accountBalances['1202']?.balance ?? 0;
    const netEquipment = equipGross - accumDep;
    const totalAssets = cashBalance + ar + inventoryValue + netEquipment;

    const ap = accountBalances['2101']?.balance ?? 0;
    const taxPayable = accountBalances['2102']?.balance ?? 0;
    const totalLiabilities = ap + taxPayable;

    const ownerCap = accountBalances['3101']?.balance ?? 0;
    const retained = accountBalances['3102']?.balance ?? 0;
    const totalEquity = ownerCap + retained + netIncome;

    const currentAssets = cashBalance + ar + inventoryValue;
    const currentRatio = totalLiabilities > 0 ? currentAssets / totalLiabilities : currentAssets > 0 ? 99 : 0;
    const grossProfitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
    const netProfitMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;

    const fixedExpenses =
      (accountBalances['5201']?.balance ?? 0) +
      (accountBalances['5202']?.balance ?? 0) +
      (accountBalances['5203']?.balance ?? 0) +
      (accountBalances['5204']?.balance ?? 0);
    const variableRatio = totalRevenue > 0 ? (cogs + (accountBalances['5205']?.balance ?? 0)) / totalRevenue : 0.35;
    const cmRatio = Math.max(0.1, 1 - variableRatio);
    const breakEvenSales = Math.round(fixedExpenses / cmRatio);

    const depreciation = accountBalances['5204']?.balance ?? 0;
    const operatingCashFlow = netIncome + depreciation - inventoryValue - ar + ap + taxPayable;
    const investingCashFlow = -equipGross;
    const financingCashFlow = ownerCap;

    return {
      totalRevenue,
      cogs,
      grossProfit,
      operatingExpenses,
      netIncome,
      cashBalance,
      inventoryValue,
      netEquipment,
      totalAssets,
      totalLiabilities,
      totalEquity,
      currentRatio,
      grossProfitMargin,
      netProfitMargin,
      breakEvenSales,
      operatingCashFlow,
      investingCashFlow,
      financingCashFlow,
      accountBalances,
      totalJournalDebits,
      totalJournalCredits,
    };
  }, [accounts, journalEntries]);

  const addReview = (review: Omit<CustomerReview, 'id' | 'createdAt' | 'isDemo'>) => {
    setReviews((prev) => [
      { ...review, id: `rev-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10), isDemo: true },
      ...prev,
    ]);
  };

  const addReservation = (res: Omit<TableReservation, 'id' | 'status'>) => {
    const resId = generateSafeId('res');
    const newRes: TableReservation = { ...res, id: resId, status: 'Simulated Hold' };
    setReservations((prev) => [newRes, ...prev]);
    void setDoc(doc(db, 'reservations', resId), {
      id: resId,
      name: res.name.slice(0, 80),
      date: res.date.slice(0, 20),
      time: res.time.slice(0, 12),
      guests: Math.max(1, Math.min(20, Number(res.guests) || 1)),
      zone: res.zone,
      status: 'Simulated Hold',
      createdAt: serverTimestamp(),
    }).catch((err) => {
      handleFirestoreError(err, OperationType.CREATE, `reservations/${resId}`);
    });
  };

  const addFeedback = (fb: Omit<CustomerFeedback, 'id' | 'createdAt'>) => {
    setFeedbackList((prev) => [
      { ...fb, id: `fb-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) },
      ...prev,
    ]);
  };

  return (
    <StoreContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        toggleTheme,
        povMode,
        setPovMode,
        currentPage,
        navigate,
        menuCategoryFilter,
        setMenuCategoryFilter,
        pendingPromoCode,
        setPendingPromoCode,
        authReady,
        firebaseUser,
        isCloudAdmin,
        isOwnerUser,
        cloudSyncError,
        sellerPinStatus,
        setupSellerPin,
        verifySellerPin,
        ownerResetSellerPin,
        unlockWithOwnerGoogle,
        changeSellerPin,
        lockSellerPov,
        signInSellerPassword,
        signInSellerGoogle,
        signOutSellerGoogle,
        authorizedAdmins,
        authorizeStaffUid,
        removeStaffUid,
        products,
        updateProduct,
        addProduct,
        bundles,
        getBundleSavings,
        wishlist,
        toggleWishlist,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        updateCartItemNotes,
        updateCartItemVariant,
        removeFromCart,
        clearCart,
        orders,
        orderSyncStatus,
        placeOrder,
        advanceOrderStatus,
        recordCounterSale,
        applyPromoCode,
        savedLatteDesigns,
        saveLatteDesign,
        member,
        loginDemoMember,
        logoutMember,
        loyaltyTx,
        vouchers,
        redeemVoucher,
        pointsRulePerAmount,
        setPointsRulePerAmount,
        adminRole,
        setAdminRole,
        promos,
        togglePromoActive,
        inventory,
        adjustInventoryStock,
        suppliers,
        employees,
        updateEmployeeShift,
        expenses,
        recordExpense,
        accounts,
        journalEntries,
        addJournalEntry,
        accounting,
        reviews,
        addReview,
        reservations,
        addReservation,
        feedbackList,
        addFeedback,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};
