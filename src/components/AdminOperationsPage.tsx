import React, { useState } from 'react';
import { KeyRound, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';
import { AdminRole, Employee, ExpenseRecord, OrderStatus } from '../types';

type AdminTab =
  | 'analytics'
  | 'orders'
  | 'products'
  | 'inventory'
  | 'loyalty'
  | 'staff'
  | 'suppliers'
  | 'expenses'
  | 'finance';

const ROLE_PERMISSIONS: Record<AdminRole, AdminTab[]> = {
  Owner: ['orders', 'analytics', 'products', 'inventory', 'loyalty', 'staff', 'suppliers', 'expenses', 'finance'],
  Manager: ['orders', 'analytics', 'products', 'inventory', 'staff', 'suppliers'],
  Cashier: ['orders', 'loyalty'],
  'Barista/Kitchen': ['orders', 'inventory'],
  Finance: ['analytics', 'expenses', 'finance'],
};

const ORDER_STATUSES: OrderStatus[] = [
  'Order Received',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Completed',
];

export const AdminOperationsPage: React.FC = () => {
  const {
    language,
    navigate,
    setPovMode,
    adminRole,
    setAdminRole,
    orders,
    advanceOrderStatus,
    recordCounterSale,
    products,
    updateProduct,
    inventory,
    adjustInventoryStock,
    promos,
    togglePromoActive,
    pointsRulePerAmount,
    setPointsRulePerAmount,
    member,
    employees,
    updateEmployeeShift,
    suppliers,
    expenses,
    recordExpense,
    accounting,
    isOwnerUser,
    sellerPinStatus,
    changeSellerPin,
    authorizedAdmins,
    authorizeStaffUid,
    removeStaffUid,
  } = useStore();
  const t = copy[language];

  const allowedTabs = ROLE_PERMISSIONS[adminRole];
  const [activeTab, setActiveTab] = useState<AdminTab>(allowedTabs[0]);

  const currentTab = allowedTabs.includes(activeTab) ? activeTab : allowedTabs[0];

  // Seller Counter POS state
  const [posProductId, setPosProductId] = useState('es-kopi-ruang');
  const [posQty, setPosQty] = useState(1);
  const [posGuestName, setPosGuestName] = useState('');
  const [posFeedback, setPosFeedback] = useState('');
  const [inspectBuyerViewId, setInspectBuyerViewId] = useState<string | null>(null);

  // Expense form state
  const [expCat, setExpCat] = useState<ExpenseRecord['category']>('Bahan Baku');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState(250000);

  // PIN & Staff Access state
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [staffUid, setStaffUid] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<AdminRole>('Cashier');
  const [staffMsg, setStaffMsg] = useState('');

  const handleRoleChange = (role: AdminRole) => {
    setAdminRole(role);
    const nextAllowed = ROLE_PERMISSIONS[role];
    if (!nextAllowed.includes(activeTab)) {
      setActiveTab(nextAllowed[0]);
    }
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc.trim() || expAmount <= 0) return;
    const accMap: Record<ExpenseRecord['category'], string> = {
      'Bahan Baku': '1103',
      Gaji: '5202',
      Sewa: '5201',
      'Listrik & Air': '5203',
      Internet: '5203',
      Kemasan: '5205',
      Pemeliharaan: '5205',
      Marketing: '5205',
    };
    recordExpense({
      date: new Date().toISOString().slice(0, 10),
      category: expCat,
      description: expDesc.trim(),
      amount: expAmount,
      accountCode: accMap[expCat],
    });
    setExpDesc('');
    setExpAmount(250000);
  };

  const tabLabels: Record<AdminTab, { id: string; en: string }> = {
    analytics: { id: 'Analitik Toko', en: 'Store Analytics' },
    orders: { id: 'Manajemen Pesanan', en: 'Order Management' },
    products: { id: 'Produk & Harga', en: 'Products & Pricing' },
    inventory: { id: 'Inventori & Stok', en: 'Inventory' },
    loyalty: { id: 'Loyalty & Promo', en: 'Loyalty & Promos' },
    staff: { id: 'Jadwal Staf', en: 'Staff Scheduling' },
    suppliers: { id: 'Pemasok', en: 'Suppliers' },
    expenses: { id: 'Catat Pengeluaran', en: 'Expense Recording' },
    finance: { id: 'Ringkasan Keuangan', en: 'Financial Snapshot' },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header + Prototype RBAC Notice */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E8DFD1] dark:border-[#2C211B] pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5F7464] dark:text-[#96B39C]">
            <ShieldCheck className="w-4 h-4" />
            <span>{t.common.prototypeTag} · Role-Based Access Demo</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
            {t.nav.admin}
          </h1>
          <p className="text-xs text-[#7A685C] dark:text-[#A39588]">
            {language === 'id'
              ? 'Perubahan harga produk otomatis menghitung ulang penghematan paket. Pengeluaran dan pesanan otomatis masuk ke jurnal akuntansi.'
              : 'Product price updates automatically recalculate bundle savings. Expenses and orders auto-post to the accounting journal.'}
          </p>
        </div>

        {/* Role Switcher */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[#7A685C] dark:text-[#A39588]">
            {language === 'id' ? 'Simulasi Peran Pengguna:' : 'Simulate Active Staff Role:'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(['Owner', 'Manager', 'Cashier', 'Barista/Kitchen', 'Finance'] as AdminRole[]).map((role) => (
              <button
                key={role}
                onClick={() => handleRoleChange(role)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  adminRole === role
                    ? 'bg-[#2C1E16] text-white border-[#2C1E16] dark:bg-[#5F7464] dark:border-[#5F7464]'
                    : 'bg-[#F4EFE6] dark:bg-[#1D1612] border-[#D8CBB8] dark:border-[#382B23]'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Role-gated Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {allowedTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              currentTab === tab
                ? 'bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F]'
                : 'bg-[#F4EAE1] dark:bg-[#211013] text-[#5E3A36] dark:text-[#DECAC0]'
            }`}
          >
            {language === 'id' ? tabLabels[tab].id : tabLabels[tab].en}
          </button>
        ))}
      </div>

      {/* TAB: Analytics */}
      {currentTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                label: language === 'id' ? 'Total Pendapatan Buku Besar' : 'Total Ledger Revenue',
                val: formatIDR(accounting.totalRevenue),
              },
              {
                label: language === 'id' ? 'Laba Bersih Periode Berjalan' : 'Current Net Income',
                val: formatIDR(accounting.netIncome),
              },
              {
                label: language === 'id' ? 'Pesanan Website Sesi Ini' : 'Session Online Orders',
                val: `${orders.length}`,
              },
              {
                label: language === 'id' ? 'Item Stok Menipis' : 'Low Stock Alerts',
                val: `${inventory.filter((i) => i.stock <= i.reorderLevel).length}`,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-2"
              >
                <p className="text-xs text-[#7A685C] dark:text-[#A39588]">{kpi.label}</p>
                <p className="font-mono tabular-nums text-2xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-semibold text-base">
                {language === 'id' ? 'Sinkronisasi Langsung ke Dasbor Akuntansi' : 'Live Sync to Accounting Dashboard'}
              </h3>
              <p className="text-xs text-[#5A473D] dark:text-[#CFC3B6]">
                {language === 'id'
                  ? 'Lihat Jurnal Umum, Buku Besar, Neraca Saldo, Laba Rugi, Neraca, dan Arus Kas.'
                  : 'Inspect General Journal, Ledger, Trial Balance, Income Statement, Balance Sheet, and Cash Flow.'}
              </p>
            </div>
            <button
              onClick={() => navigate('accounting')}
              className="px-4 py-2.5 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {t.nav.accounting}
            </button>
          </div>
        </div>
      )}

      {/* TAB: Orders & Seller Counter POS */}
      {currentTab === 'orders' && (
        <div className="space-y-6">
          {/* Quick Counter POS (POV Penjual) */}
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold text-base">
                  {language === 'id'
                    ? 'Kasir POS Cepat (POV Penjual — Catat Pesanan Walk-in)'
                    : 'Quick Counter POS (Seller POV — Record Walk-in Sale)'}
                </h2>
                <p className="text-xs text-[#7A685C] dark:text-[#A39588]">
                  {language === 'id'
                    ? 'Otomatis masuk antrean dapur, menambah Kas (1101), Pendapatan POS (4101), dan HPP (5101).'
                    : 'Automatically enters kitchen queue and posts Cash (1101), POS Revenue (4101), and COGS (5101).'}
                </p>
              </div>
              <button
                onClick={() => {
                  setPovMode('buyer');
                  navigate('menu');
                }}
                className="px-3.5 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#382B23] text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {language === 'id' ? 'Uji Pesan sebagai Pembeli →' : 'Test Order as Buyer →'}
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const ord = recordCounterSale([{ productId: posProductId, qty: posQty }], posGuestName || 'Tamu Walk-in');
                if (ord) {
                  setPosGuestName('');
                  setPosQty(1);
                  setPosFeedback(
                    language === 'id'
                      ? `Transaksi ${ord.orderNumber} (${formatIDR(ord.total)}) tercatat ke antrean & jurnal!`
                      : `Sale ${ord.orderNumber} (${formatIDR(ord.total)}) posted to queue & journal!`
                  );
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs"
            >
              <select
                value={posProductId}
                onChange={(e) => setPosProductId(e.target.value)}
                className="sm:col-span-5 px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              >
                {products.filter((p) => p.available).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatIDR(p.price)}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={20}
                value={posQty}
                onChange={(e) => setPosQty(Math.max(1, Number(e.target.value)))}
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums"
              />
              <input
                type="text"
                value={posGuestName}
                onChange={(e) => setPosGuestName(e.target.value)}
                placeholder={language === 'id' ? 'Nama pelanggan (opsional)' : 'Guest name (optional)'}
                className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              />
              <button
                type="submit"
                className="sm:col-span-2 py-2 px-3 rounded-lg bg-[#5F7464] text-white font-semibold"
              >
                {language === 'id' ? 'Catat POS' : 'Record POS'}
              </button>
            </form>
            {posFeedback && <p className="text-xs font-semibold text-[#5F7464]">{posFeedback}</p>}
          </div>

          {/* Incoming Orders Queue (Seller vs Buyer POV Inspector) */}
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Antrean Pesanan Masuk & Kontrol Status' : 'Incoming Order Queue & Status Control'}
            </h2>
            {orders.length === 0 ? (
              <p className="text-xs text-[#7A685C] py-8 text-center">
                {language === 'id'
                  ? 'Belum ada pesanan masuk. Catat lewat Kasir POS di atas atau beralih ke POV Pembeli untuk membuat pesanan.'
                  : 'No orders yet. Record one via Counter POS above or switch to Buyer POV to place an order.'}
              </p>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => {
                  const grossMargin = ord.subtotal - ord.discount - ord.totalCost;
                  const showBuyerView = inspectBuyerViewId === ord.id;
                  return (
                    <div
                      key={ord.id}
                      className="rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] p-4 space-y-3 text-xs"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="font-mono font-semibold text-sm">
                            {ord.orderNumber} · {ord.method}
                            {ord.tableNumber ? ` (${ord.tableNumber})` : ''}
                            {ord.pickupTime ? ` (${ord.pickupTime})` : ''}
                          </div>
                          <p className="text-[#5A473D] dark:text-[#CFC3B6]">
                            {ord.customerName}
                            {ord.customerPhone && ord.customerPhone !== '-' ? ` (${ord.customerPhone})` : ''}
                            {' · '}
                            {ord.items.map((i) => `${i.title} ×${i.qty}`).join(', ')}
                          </p>
                          {ord.deliveryAddress && ord.deliveryAddress !== '-' && (
                            <p className="text-[11px] text-[#7A685C] dark:text-[#BFA498]">
                              Alamat Antar: {ord.deliveryAddress}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-3 font-mono tabular-nums pt-0.5">
                            <span className="font-semibold text-[#231812] dark:text-[#FAF7F2]">
                              Tagihan: {formatIDR(ord.total)}
                            </span>
                            <span className="text-[#7A685C]">HPP: {formatIDR(ord.totalCost)}</span>
                            <span className="text-[#5F7464] font-semibold">
                              Margin Kotor: {formatIDR(grossMargin)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => setInspectBuyerViewId(showBuyerView ? null : ord.id)}
                            className="px-3 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#382B23] text-xs font-semibold"
                          >
                            {showBuyerView
                              ? language === 'id'
                                ? 'Tutup Preview Pembeli'
                                : 'Hide Buyer Preview'
                              : language === 'id'
                              ? 'Bandingkan POV Pembeli'
                              : 'Compare Buyer POV'}
                          </button>

                          <select
                            value={ord.status}
                            onChange={(e) => advanceOrderStatus(ord.id, e.target.value as OrderStatus)}
                            className="px-3 py-2 rounded-lg bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23] text-xs font-semibold"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {showBuyerView && (
                        <div className="pt-3 border-t border-dashed border-[#D8CBB8] dark:border-[#382B23] grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="p-3 rounded-lg bg-[#F4EFE6] dark:bg-[#1D1612] space-y-1">
                            <p className="font-semibold text-[#2C1E16] dark:text-[#E8DFD1]">
                              {language === 'id' ? 'Yang Dilihat Pembeli (POV Pembeli)' : 'What Buyer Sees (Buyer POV)'}
                            </p>
                            <p>Status Pelacakan: <strong>{ord.status}</strong></p>
                            <p>Total Dibayar: <span className="font-mono">{formatIDR(ord.total)}</span></p>
                            <p>Poin Rewards Diperoleh: +{ord.pointsEarned} pts</p>
                            {ord.splitBill && (
                              <p>Split Bill ({ord.splitBill.method}): {ord.splitBill.participants.length} anggota</p>
                            )}
                          </div>
                          <div className="p-3 rounded-lg bg-[#EFE7DA] dark:bg-[#231B16] space-y-1">
                            <p className="font-semibold text-[#5F7464]">
                              {language === 'id' ? 'Yang Dilihat Penjual (POV Penjual)' : 'What Seller Sees (Seller POV)'}
                            </p>
                            <p>Pendapatan Bersih (ex-Pajak): <span className="font-mono">{formatIDR(ord.subtotal - ord.discount)}</span></p>
                            <p>HPP Bahan Baku: <span className="font-mono">{formatIDR(ord.totalCost)}</span></p>
                            <p>Pajak & Layanan Terutang (2102): <span className="font-mono">{formatIDR(ord.tax + ord.serviceFee)}</span></p>
                            <p>Jurnal Akuntansi: Terposting otomatis ke Kas & Pendapatan</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: Products & Pricing */}
      {currentTab === 'products' && (
        <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] overflow-hidden">
          <div className="p-5 border-b border-[#E8DFD1] dark:border-[#2E231C]">
            <h2 className="font-semibold text-base">
              {language === 'id'
                ? 'Kelola Katalog & Harga (Minuman <Rp20rb, Botol 1L & Makanan)'
                : 'Catalog & Price Management (Drinks <20K, 1L Bottles & Meals)'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#EFE2D7] dark:bg-[#2A1115] text-[#5E3A36] dark:text-[#DECAC0]">
                <tr>
                  <th className="px-4 py-3">Produk</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3 text-right">Harga Jual (Rp)</th>
                  <th className="px-4 py-3 text-right">HPP / Unit</th>
                  <th className="px-4 py-3">Ketersediaan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D4C6] dark:divide-[#3E1B20]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF4EE]/60 dark:hover:bg-[#2A1115]">
                    <td className="px-4 py-2.5 font-semibold">{p.name}</td>
                    <td className="px-4 py-2.5 text-[#7B5D59] dark:text-[#BA9F98]">{p.category}</td>
                    <td className="px-4 py-2.5 text-right">
                      <input
                        type="number"
                        min={6000}
                        max={80000}
                        step={1000}
                        value={p.price}
                        onChange={(e) => {
                          const val = Math.max(6000, Math.min(80000, Number(e.target.value) || 6000));
                          updateProduct(p.id, { price: val });
                        }}
                        className="w-28 px-2 py-1 rounded-lg bg-[#FAF4EE] dark:bg-[#170B0D] border border-[#DFCBB9] dark:border-[#492227] font-mono tabular-nums text-right"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#7A685C]">
                      {formatIDR(p.cost)}
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => updateProduct(p.id, { available: !p.available })}
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                          p.available
                            ? 'bg-[#5F7464]/15 text-[#4A5D4E] dark:text-[#96B39C]'
                            : 'bg-[#B94A3E]/15 text-[#B94A3E]'
                        }`}
                      >
                        {p.available ? 'Available' : 'Sold Out'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Inventory */}
      {currentTab === 'inventory' && (
        <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] overflow-hidden">
          <div className="p-5 border-b border-[#E8DFD1] dark:border-[#2E231C]">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Persediaan Bahan Baku & Kemasan' : 'Raw Ingredients & Packaging Stock'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#EFE7DA] dark:bg-[#241B16]">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Bahan / Item</th>
                  <th className="px-4 py-3 text-right">Stok</th>
                  <th className="px-4 py-3 text-right">Min. Reorder</th>
                  <th className="px-4 py-3 text-right">Nilai / Unit</th>
                  <th className="px-4 py-3 text-right">Penyesuaian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD1] dark:divide-[#2E231C]">
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-2.5 font-mono">{item.sku}</td>
                    <td className="px-4 py-2.5 font-medium">{item.name}</td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono tabular-nums font-semibold ${
                        item.stock <= item.reorderLevel ? 'text-[#B94A3E]' : ''
                      }`}
                    >
                      {item.stock} {item.unit}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#7A685C]">
                      {item.reorderLevel} {item.unit}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      {formatIDR(item.unitCost)}
                    </td>
                    <td className="px-4 py-2.5 text-right space-x-1">
                      <button
                        onClick={() => adjustInventoryStock(item.id, -1)}
                        className="px-2 py-1 rounded border border-[#D8CBB8] dark:border-[#382B23]"
                      >
                        -1
                      </button>
                      <button
                        onClick={() => adjustInventoryStock(item.id, 5)}
                        className="px-2 py-1 rounded bg-[#5F7464] text-white"
                      >
                        +5
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Loyalty & Promos */}
      {currentTab === 'loyalty' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Aturan Poin After Hour Rewards' : 'After Hour Rewards Points Rule'}
            </h2>
            <div className="space-y-2 text-xs">
              <label className="font-semibold">
                {language === 'id' ? 'Nominal transaksi untuk 1 poin (Rp):' : 'Spend required per 1 point (Rp):'}
              </label>
              <input
                type="number"
                min={5000}
                step={1000}
                value={pointsRulePerAmount}
                onChange={(e) => setPointsRulePerAmount(Math.max(5000, Number(e.target.value) || 10000))}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums"
              />
            </div>
            {member && (
              <div className="pt-3 border-t border-[#E8DFD1] dark:border-[#2E231C] text-xs space-y-1">
                <p className="font-semibold">Demo Member Aktif: {member.name}</p>
                <p className="font-mono">
                  {member.memberId} · Tier {member.tier} · {member.points} pts
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Kampanye Promo Periode' : 'Active Period Promotions'}
            </h2>
            <div className="space-y-3">
              {promos.map((pr) => (
                <div
                  key={pr.id}
                  className="rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] p-3.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-mono font-semibold">{pr.code}</p>
                    <p className="text-[#5A473D] dark:text-[#CFC3B6] mt-0.5">
                      {language === 'id' ? pr.titleId : pr.titleEn}
                    </p>
                    <p className="text-[11px] text-[#7A685C] mt-0.5">
                      {pr.startDate} – {pr.endDate}
                    </p>
                  </div>
                  <button
                    onClick={() => togglePromoActive(pr.id)}
                    className={`px-3 py-1.5 rounded font-semibold ${
                      pr.active ? 'bg-[#5F7464] text-white' : 'bg-[#E8DFD1] text-[#5A473D]'
                    }`}
                  >
                    {pr.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Staff Scheduling */}
      {currentTab === 'staff' && (
        <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] overflow-hidden">
          <div className="p-5 border-b border-[#E8DFD1] dark:border-[#2E231C]">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Penjadwalan Shift & Tim Operasional' : 'Staff Shift Scheduling'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#EFE7DA] dark:bg-[#241B16]">
                <tr>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Jabatan</th>
                  <th className="px-4 py-3">Shift</th>
                  <th className="px-4 py-3 text-right">Gaji Simulasi</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD1] dark:divide-[#2E231C]">
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="px-4 py-2.5 font-semibold">{emp.name}</td>
                    <td className="px-4 py-2.5">{emp.role}</td>
                    <td className="px-4 py-2.5">
                      <input
                        type="text"
                        value={emp.shift}
                        onChange={(e) => updateEmployeeShift(emp.id, e.target.value, emp.status)}
                        className="px-2 py-1 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] text-xs w-48"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      {formatIDR(emp.hourlyOrMonthlyWage)}
                    </td>
                    <td className="px-4 py-2.5">
                      <select
                        value={emp.status}
                        onChange={(e) =>
                          updateEmployeeShift(emp.id, emp.shift, e.target.value as Employee['status'])
                        }
                        className="px-2 py-1 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] text-xs"
                      >
                        <option value="On Duty">On Duty</option>
                        <option value="Off Duty">Off Duty</option>
                        <option value="Leave">Leave</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Seller PIN & Multi-Device Staff Authorization */}
          <div className="p-6 border-t border-[#E8DFD1] dark:border-[#2E231C] grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4D1B20] dark:text-[#D9B282]">
                <KeyRound className="w-4 h-4" />
                <span>{language === 'id' ? 'Ubah PIN Khusus Penjual' : 'Change Seller PIN'}</span>
              </div>
              {sellerPinStatus.usingEnvPin ? (
                <p className="text-xs text-[#7A685C]">
                  {language === 'id'
                    ? 'PIN saat ini dikelola melalui pengaturan Secrets (SELLER_PIN).'
                    : 'PIN is currently managed via environment secret SELLER_PIN.'}
                </p>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setPinMsg('');
                    const res = await changeSellerPin(oldPin, newPin);
                    if (res.ok) {
                      setOldPin('');
                      setNewPin('');
                      setPinMsg(language === 'id' ? 'PIN berhasil diperbarui.' : 'PIN updated.');
                    } else {
                      setPinMsg(res.error || 'Gagal mengganti PIN.');
                    }
                  }}
                  className="space-y-2.5 text-xs"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="password"
                      value={oldPin}
                      onChange={(e) => setOldPin(e.target.value)}
                      placeholder={language === 'id' ? 'PIN Lama' : 'Current PIN'}
                      required
                      className="px-3 py-2 rounded-lg bg-white dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23]"
                    />
                    <input
                      type="password"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder={language === 'id' ? 'PIN Baru (4–32)' : 'New PIN (4–32)'}
                      required
                      className="px-3 py-2 rounded-lg bg-white dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#4D1B20] text-white font-semibold"
                  >
                    {language === 'id' ? 'Simpan PIN Baru' : 'Save New PIN'}
                  </button>
                  {pinMsg && <p className="text-xs font-semibold text-[#5F7464]">{pinMsg}</p>}
                </form>
              )}
            </div>

            <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4D1B20] dark:text-[#D9B282]">
                <UserPlus className="w-4 h-4" />
                <span>
                  {language === 'id'
                    ? 'Akses Perangkat Staf Tambahan (Multi-Device Kasir)'
                    : 'Additional Staff Device Access (Multi-Device POS)'}
                </span>
              </div>
              {isOwnerUser ? (
                <>
                  <p className="text-[11px] text-[#7A685C] leading-relaxed">
                    {language === 'id'
                      ? 'Masukkan UID akun Google staf atau akun Email/Password penjual dari Firebase Console (Authentication → Users).'
                      : 'Enter the UID of a staff Google account or a seller Email/Password user from Firebase Console (Authentication → Users).'}
                  </p>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setStaffMsg('');
                      const res = await authorizeStaffUid(staffUid, staffEmail, staffRole);
                      if (res.ok) {
                        setStaffUid('');
                        setStaffEmail('');
                        setStaffMsg(language === 'id' ? 'Perangkat staf berhasil ditambahkan!' : 'Staff device added!');
                      } else {
                        setStaffMsg(res.error || 'Gagal menambahkan staf.');
                      }
                    }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs"
                  >
                    <input
                      type="text"
                      required
                      value={staffUid}
                      onChange={(e) => setStaffUid(e.target.value)}
                      placeholder="UID Akun Staf"
                      className="px-2.5 py-2 rounded-lg bg-white dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23]"
                    />
                    <input
                      type="email"
                      required
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      placeholder="Email Staf"
                      className="px-2.5 py-2 rounded-lg bg-white dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23]"
                    />
                    <div className="flex gap-1.5">
                      <select
                        value={staffRole}
                        onChange={(e) => setStaffRole(e.target.value as AdminRole)}
                        className="flex-1 px-2 py-2 rounded-lg bg-white dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23]"
                      >
                        <option value="Cashier">Cashier</option>
                        <option value="Barista/Kitchen">Barista</option>
                        <option value="Manager">Manager</option>
                      </select>
                      <button
                        type="submit"
                        className="px-3 py-2 rounded-lg bg-[#5F7464] text-white font-semibold"
                      >
                        +
                      </button>
                    </div>
                  </form>
                  {staffMsg && <p className="text-xs font-semibold text-[#5F7464]">{staffMsg}</p>}
                  {authorizedAdmins.length > 0 && (
                    <div className="space-y-1.5 pt-1 text-xs">
                      {authorizedAdmins.map((ad) => (
                        <div key={ad.uid} className="flex items-center justify-between bg-white dark:bg-[#1D1612] px-3 py-1.5 rounded-lg border border-[#E8DFD1] dark:border-[#2E231C]">
                          <span>
                            <strong>{ad.email}</strong> · {ad.role}
                          </span>
                          <button
                            onClick={() => void removeStaffUid(ad.uid)}
                            aria-label="Hapus akses staf"
                            className="text-[#B94A3E] p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-[#7A685C]">
                  {language === 'id'
                    ? 'Masuk dengan akun Google Owner untuk menambah atau mencabut perangkat staf lain.'
                    : 'Sign in with Owner Google account to add or revoke additional staff devices.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Suppliers */}
      {currentTab === 'suppliers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {suppliers.map((sup) => (
            <div
              key={sup.id}
              className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-2"
            >
              <div className="flex items-center justify-between text-xs text-[#5F7464] font-semibold">
                <span>{sup.category}</span>
                <span>{sup.isLocal ? 'Pemasok Lokal' : 'Regional'}</span>
              </div>
              <h3 className="font-semibold text-base">{sup.name}</h3>
              <p className="text-xs text-[#5A473D] dark:text-[#CFC3B6]">
                {language === 'id' ? sup.ethicalNoteId : sup.ethicalNoteEn}
              </p>
              <p className="text-[11px] font-mono text-[#7A685C]">
                {sup.contact} · Lead time {sup.leadTimeDays} hari
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB: Expenses */}
      {currentTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddExpense}
            className="lg:col-span-5 rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4"
          >
            <h2 className="font-semibold text-base">
              {language === 'id'
                ? 'Catat Beban Baru (Otomatis ke Jurnal Akuntansi)'
                : 'Record New Expense (Auto-Posts to Journal)'}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Kategori</label>
                <select
                  value={expCat}
                  onChange={(e) => setExpCat(e.target.value as ExpenseRecord['category'])}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
                >
                  {(['Bahan Baku', 'Gaji', 'Sewa', 'Listrik & Air', 'Internet', 'Kemasan', 'Pemeliharaan', 'Marketing'] as const).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Keterangan</label>
                <input
                  type="text"
                  required
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="Contoh: Beli kemasan paper cup tambahan"
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Nominal (Rp)</label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] font-semibold"
              >
                {language === 'id' ? 'Simpan & Posting Jurnal' : 'Record & Post to Ledger'}
              </button>
            </div>
          </form>

          <div className="lg:col-span-7 rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Riwayat Pengeluaran Operasional' : 'Operating Expense Log'}
            </h2>
            <div className="divide-y divide-[#E8DFD1] dark:divide-[#2E231C] text-xs">
              {expenses.map((ex) => (
                <div key={ex.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">{ex.description}</p>
                    <p className="text-[#7A685C] font-mono mt-0.5">
                      {ex.date} · {ex.category} · Akun {ex.accountCode}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums font-semibold">{formatIDR(ex.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Financial Snapshot */}
      {currentTab === 'finance' && (
        <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Ringkasan Keuangan Terpadu' : 'Integrated Financial Snapshot'}
            </h2>
            <button
              onClick={() => navigate('accounting')}
              className="px-4 py-2 rounded-lg bg-[#5F7464] text-white text-xs font-semibold"
            >
              {language === 'id' ? 'Buka Dasbor Akuntansi Lengkap' : 'Open Full Accounting Dashboard'}
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23]">
              <p className="text-[#7A685C]">Total Revenue</p>
              <p className="font-mono tabular-nums text-base font-semibold mt-1">{formatIDR(accounting.totalRevenue)}</p>
            </div>
            <div className="p-4 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23]">
              <p className="text-[#7A685C]">Gross Profit</p>
              <p className="font-mono tabular-nums text-base font-semibold mt-1">{formatIDR(accounting.grossProfit)}</p>
            </div>
            <div className="p-4 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23]">
              <p className="text-[#7A685C]">Net Income</p>
              <p className="font-mono tabular-nums text-base font-semibold mt-1">{formatIDR(accounting.netIncome)}</p>
            </div>
            <div className="p-4 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23]">
              <p className="text-[#7A685C]">Cash Balance</p>
              <p className="font-mono tabular-nums text-base font-semibold mt-1">{formatIDR(accounting.cashBalance)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
