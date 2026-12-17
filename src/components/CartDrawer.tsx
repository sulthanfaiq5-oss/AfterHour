import React, { useEffect, useMemo, useState } from 'react';
import { Banknote, CheckCircle2, ExternalLink, MessageCircle, QrCode, Receipt, Trash2, Users, X, ZoomIn } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';
import { CONTACT_CHANNELS, DRINK_ADDONS, getWhatsAppUrl, IMG } from '../data/seedData';
import { Order, OrderMethod, OrderStatus, PaymentMethodType, SplitBillInfo, SplitMethod } from '../types';

const STATUS_FLOW: OrderStatus[] = [
  'Order Received',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Completed',
];

export const CartDrawer: React.FC = () => {
  const {
    language,
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    updateCartItemNotes,
    removeFromCart,
    applyPromoCode,
    pendingPromoCode,
    setPendingPromoCode,
    placeOrder,
    orders,
    orderSyncStatus,
    advanceOrderStatus,
    member,
    isCloudAdmin,
    sellerPinStatus,
  } = useStore();
  const t = copy[language];

  const [viewMode, setViewMode] = useState<'cart' | 'review' | 'orders'>('cart');
  const [method, setMethod] = useState<OrderMethod>('Dine In');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('QRIS');
  const [showQrisZoom, setShowQrisZoom] = useState(false);
  const [tableNumber, setTableNumber] = useState('M-04');
  const [pickupTime, setPickupTime] = useState('15 menit lagi');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerName, setCustomerName] = useState(member?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState('0812-0000-2026');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ discount: number; label: string } | null>(null);
  const [promoFeedback, setPromoFeedback] = useState('');

  // Split Bill state (only enabled in review step after full bill total is computed)
  const [enableSplitBill, setEnableSplitBill] = useState(false);
  const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
  const [participantNames, setParticipantNames] = useState<string[]>(['Andi', 'Bela']);
  const [customAmounts, setCustomAmounts] = useState<number[]>([0, 0]);
  const [itemAssignments, setItemAssignments] = useState<Record<string, number>>({});

  const [latestOrder, setLatestOrder] = useState<Order | null>(null);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [cart]
  );

  useEffect(() => {
    if (!pendingPromoCode) return;
    setPromoInput(pendingPromoCode);
    const res = applyPromoCode(pendingPromoCode, subtotal);
    if (res) {
      setAppliedPromo(res);
      setPromoFeedback(
        language === 'id'
          ? `Promo ${res.label} diterapkan (-${formatIDR(res.discount)}).`
          : `Promo ${res.label} applied (-${formatIDR(res.discount)}).`
      );
    } else {
      setPromoFeedback(
        language === 'id'
          ? `Kode ${pendingPromoCode} siap dipakai setelah memenuhi minimum belanja.`
          : `Code ${pendingPromoCode} ready once minimum spend is reached.`
      );
    }
    setPendingPromoCode('');
  }, [pendingPromoCode, subtotal, applyPromoCode, language, setPendingPromoCode]);

  const discount = useMemo(() => {
    if (!appliedPromo) return 0;
    const recheck = applyPromoCode(appliedPromo.label, subtotal);
    return recheck ? recheck.discount : 0;
  }, [appliedPromo, subtotal, applyPromoCode]);

  const afterDiscount = Math.max(0, subtotal - discount);
  const serviceFee = Math.round(afterDiscount * 0.05);
  const tax = Math.round(afterDiscount * 0.1);
  const deliveryFee = method === 'Delivery' && cart.length > 0 ? 12000 : 0;
  const finalTotal = afterDiscount + serviceFee + tax + deliveryFee;

  // Split bill calculation ensuring exact match to finalTotal
  const computedSplit = useMemo<SplitBillInfo>(() => {
    const count = Math.max(2, participantNames.length);
    if (splitMethod === 'equal') {
      const base = Math.floor(finalTotal / count);
      const remainder = finalTotal - base * count;
      const participants = participantNames.map((name, idx) => ({
        id: `sp-${idx}`,
        name: name.trim() || `Member ${idx + 1}`,
        amount: idx === 0 ? base + remainder : base,
        assignedCartItemIds: [],
        status: 'Pending Confirmation' as const,
      }));
      return {
        method: 'equal',
        participants,
        roundingAdjustment: remainder,
        totalMatched: participants.reduce((s, p) => s + p.amount, 0),
      };
    }

    if (splitMethod === 'custom') {
      const participants = participantNames.map((name, idx) => ({
        id: `sp-${idx}`,
        name: name.trim() || `Member ${idx + 1}`,
        amount: Math.max(0, Math.round(customAmounts[idx] ?? 0)),
        assignedCartItemIds: [],
        status: 'Pending Confirmation' as const,
      }));
      const sum = participants.reduce((s, p) => s + p.amount, 0);
      return {
        method: 'custom',
        participants,
        roundingAdjustment: finalTotal - sum,
        totalMatched: sum,
      };
    }

    const rawPerPerson = participantNames.map(() => 0);
    const assignedLists: string[][] = participantNames.map(() => []);
    cart.forEach((item) => {
      const ownerIdx = Math.min(count - 1, Math.max(0, itemAssignments[item.cartItemId] ?? 0));
      rawPerPerson[ownerIdx] += item.unitPrice * item.qty;
      assignedLists[ownerIdx].push(item.cartItemId);
    });

    const ratio = subtotal > 0 ? finalTotal / subtotal : 1;
    const allocated = rawPerPerson.map((amt) => Math.round(amt * ratio));
    const allocatedSum = allocated.reduce((s, a) => s + a, 0);
    const diff = finalTotal - allocatedSum;
    if (allocated.length > 0) allocated[0] += diff;

    const participants = participantNames.map((name, idx) => ({
      id: `sp-${idx}`,
      name: name.trim() || `Member ${idx + 1}`,
      amount: Math.max(0, allocated[idx]),
      assignedCartItemIds: assignedLists[idx],
      status: 'Pending Confirmation' as const,
    }));

    return {
      method: 'items',
      participants,
      roundingAdjustment: diff,
      totalMatched: participants.reduce((s, p) => s + p.amount, 0),
    };
  }, [participantNames, splitMethod, finalTotal, customAmounts, cart, itemAssignments, subtotal]);

  const handleApplyPromo = () => {
    const res = applyPromoCode(promoInput, subtotal);
    if (!res) {
      setPromoFeedback(
        language === 'id'
          ? 'Kode tidak berlaku atau belum memenuhi minimum belanja.'
          : 'Code invalid or minimum spend not met.'
      );
      setAppliedPromo(null);
    } else {
      setAppliedPromo(res);
      setPromoFeedback(
        language === 'id'
          ? `Promo ${res.label} diterapkan (-${formatIDR(res.discount)}).`
          : `Promo ${res.label} applied (-${formatIDR(res.discount)}).`
      );
    }
  };

  const canPlaceOrder =
    cart.length > 0 &&
    (method !== 'Delivery' || deliveryAddress.trim().length > 3) &&
    (!enableSplitBill || computedSplit.totalMatched === finalTotal);

  const handlePlaceOrder = () => {
    if (!canPlaceOrder) return;
    const created = placeOrder({
      customerName: customerName || member?.name || 'Tamu AFTER HOUR',
      customerPhone,
      method,
      paymentMethod,
      tableNumber,
      pickupTime,
      deliveryAddress,
      promoCode: appliedPromo?.label,
      splitBill: enableSplitBill ? computedSplit : undefined,
    });
    setLatestOrder(created);
    setAppliedPromo(null);
    setPromoInput('');
    setPromoFeedback('');
    setEnableSplitBill(false);
    setViewMode('orders');
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-[#FAF4EE] dark:bg-[#170B0D] h-full flex flex-col border-l border-[#E6D4C6] dark:border-[#3E1B20]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E6D4C6] dark:border-[#3E1B20] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              {t.cart.title}
            </h2>
            <div className="flex flex-wrap gap-3 mt-1 text-xs">
              <button
                onClick={() => setViewMode('cart')}
                className={`font-semibold ${
                  viewMode === 'cart'
                    ? 'text-[#7C2D36] dark:text-[#D9B282] underline underline-offset-4'
                    : 'text-[#7B5D59] dark:text-[#BA9F98]'
                }`}
              >
                1. {language === 'id' ? 'Keranjang' : 'Bag'} ({cart.length})
              </button>
              <button
                onClick={() => cart.length > 0 && setViewMode('review')}
                disabled={cart.length === 0}
                className={`font-semibold disabled:opacity-40 ${
                  viewMode === 'review'
                    ? 'text-[#7C2D36] dark:text-[#D9B282] underline underline-offset-4'
                    : 'text-[#7B5D59] dark:text-[#BA9F98]'
                }`}
              >
                2. {language === 'id' ? 'Pembayaran QRIS & Tagihan' : 'QRIS Payment & Bill'}
              </button>
              <button
                onClick={() => setViewMode('orders')}
                className={`font-semibold ${
                  viewMode === 'orders'
                    ? 'text-[#7C2D36] dark:text-[#D9B282] underline underline-offset-4'
                    : 'text-[#7B5D59] dark:text-[#BA9F98]'
                }`}
              >
                3. {t.cart.orderHistory} ({orders.length})
              </button>
            </div>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label={t.common.close}
            className="p-2 rounded-xl hover:bg-[#EFE2D7] dark:hover:bg-[#2A1115]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {viewMode === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <p className="font-semibold text-base text-[#2A1215] dark:text-[#FAF4EE]">
                    {t.cart.emptyTitle}
                  </p>
                  <p className="text-sm text-[#7B5D59] dark:text-[#BA9F98] max-w-xs mx-auto">
                    {t.cart.emptyDesc}
                  </p>
                </div>
              ) : (
                <>
                  {/* Method Selector */}
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-[#5E3A36] dark:text-[#DECAC0]">
                      {t.cart.method}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Dine In', 'Pick Up', 'Delivery'] as OrderMethod[]).map((m) => (
                        <button
                          key={m}
                          onClick={() => setMethod(m)}
                          className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                            method === m
                              ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#D9B282] dark:text-[#230C0F] dark:border-[#D9B282]'
                              : 'border-[#DFCBB9] dark:border-[#492227]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>

                    {method === 'Dine In' && (
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          className="px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227] text-xs"
                        >
                          {['M-01 (Window)', 'M-02 (Window)', 'M-04 (Quiet Zone)', 'M-08 (Communal)', 'P-02 (Patio)'].map((tb) => (
                            <option key={tb} value={tb}>{tb}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          placeholder={t.cart.tableNumber}
                          className="px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227] text-xs"
                        />
                      </div>
                    )}

                    {method === 'Pick Up' && (
                      <select
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227] text-xs"
                      >
                        <option value="15 menit lagi">15 menit lagi / In 15 mins</option>
                        <option value="30 menit lagi">30 menit lagi / In 30 mins</option>
                        <option value="1 jam lagi">1 jam lagi / In 1 hour</option>
                      </select>
                    )}

                    {method === 'Delivery' && (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder={t.cart.deliveryAddress}
                          className="w-full px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227] text-xs"
                        />
                        <p className="text-[11px] text-[#7B5D59] dark:text-[#BA9F98]">
                          {language === 'id'
                            ? 'Estimasi ongkir tetap Rp12.000 (simulasi kurir lokal).'
                            : 'Flat estimated courier fee Rp12,000 (simulated local delivery).'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-3">
                    {cart.map((item) => {
                      const addOnLabels = (item.variant?.addOns ?? [])
                        .map((id) => {
                          const found = DRINK_ADDONS.find((a) => a.id === id);
                          return found ? (language === 'id' ? found.labelId : found.labelEn) : id;
                        })
                        .join(', ');

                      return (
                        <div
                          key={item.cartItemId}
                          className="rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex gap-3">
                              <img
                                src={item.image}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="w-14 h-14 rounded-xl object-cover shrink-0"
                              />
                              <div className="space-y-1">
                                <h4 className="font-semibold text-sm text-[#2A1215] dark:text-[#FAF4EE]">
                                  {item.title}
                                </h4>
                                {item.variant && (
                                  <p className="text-[11px] text-[#7B5D59] dark:text-[#BA9F98]">
                                    {[
                                      item.variant.flavorChoice,
                                      item.variant.size,
                                      item.variant.temp,
                                      item.variant.sugar,
                                      item.variant.milk,
                                      item.variant.beanLabel,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                )}
                                {addOnLabels && (
                                  <p className="text-[11px] text-[#7C2D36] dark:text-[#D9B282]">
                                    Add-on: {addOnLabels}
                                  </p>
                                )}
                                {item.latteArtDesign && (
                                  <p className="text-[11px] text-[#7C2D36] dark:text-[#D9B282]">
                                    Latte Art Preview: {item.latteArtDesign.name} (“{item.latteArtDesign.customText}”)
                                  </p>
                                )}
                                {item.eventBatch && (
                                  <p className="text-[11px] text-[#7C2D36] dark:text-[#D9B282]">
                                    {item.eventBatch.eventType}: {item.eventBatch.eventTitle} ({item.eventBatch.items.length} baris personalisasi)
                                  </p>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.cartItemId)}
                              aria-label="Remove item"
                              className="p-1.5 text-[#7B5D59] hover:text-[#B94A3E]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-1">
                            <input
                              type="text"
                              value={item.notes ?? ''}
                              onChange={(e) => updateCartItemNotes(item.cartItemId, e.target.value)}
                              placeholder={language === 'id' ? 'Catatan item...' : 'Item note...'}
                              className="flex-1 px-2.5 py-1 rounded-lg bg-[#FAF4EE] dark:bg-[#170B0D] border border-[#E6D4C6] dark:border-[#492227] text-xs"
                            />

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateCartQty(item.cartItemId, -1)}
                                className="w-7 h-7 rounded-lg border border-[#DFCBB9] dark:border-[#492227] text-xs font-semibold"
                              >
                                -
                              </button>
                              <span className="font-mono tabular-nums text-xs w-5 text-center">{item.qty}</span>
                              <button
                                onClick={() => updateCartQty(item.cartItemId, 1)}
                                className="w-7 h-7 rounded-lg border border-[#DFCBB9] dark:border-[#492227] text-xs font-semibold"
                              >
                                +
                              </button>
                            </div>

                            <span className="font-mono tabular-nums text-xs font-semibold w-20 text-right">
                              {formatIDR(item.unitPrice * item.qty)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Promo Code */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#5E3A36] dark:text-[#DECAC0]">
                      {t.cart.promoCode}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="RAMADHAN1L / NATALRUANG / SEMANGATPAGI"
                        className="flex-1 px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227] text-xs font-mono uppercase"
                      />
                      <button
                        onClick={handleApplyPromo}
                        className="px-4 py-2 rounded-xl bg-[#7C2D36] text-white text-xs font-semibold"
                      >
                        {t.cart.applyPromo}
                      </button>
                    </div>
                    {promoFeedback && <p className="text-xs text-[#7C2D36] dark:text-[#D9B282]">{promoFeedback}</p>}
                  </div>
                </>
              )}
            </>
          )}

          {viewMode === 'review' && cart.length > 0 && (
            <div className="space-y-6">
              {/* Customer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">{language === 'id' ? 'Nama Pemesan' : 'Customer Name'}</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama / Name"
                    className="w-full px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">{language === 'id' ? 'No. Kontak (WhatsApp)' : 'Contact Phone'}</label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227] text-xs font-mono"
                  />
                </div>
              </div>

              {/* Transparent Full Bill Breakdown */}
              <div className="rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>{t.cart.subtotal}</span>
                  <span className="font-mono tabular-nums">{formatIDR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#7C2D36] dark:text-[#D9B282]">
                    <span>{t.cart.discount} ({appliedPromo?.label})</span>
                    <span className="font-mono tabular-nums">-{formatIDR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{t.cart.serviceFee}</span>
                  <span className="font-mono tabular-nums">{formatIDR(serviceFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t.cart.tax}</span>
                  <span className="font-mono tabular-nums">{formatIDR(tax)}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>{t.cart.deliveryFee}</span>
                    <span className="font-mono tabular-nums">{formatIDR(deliveryFee)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#DFCBB9] dark:border-[#492227] flex justify-between text-sm font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
                  <span>{t.cart.total}</span>
                  <span className="font-mono tabular-nums">{formatIDR(finalTotal)}</span>
                </div>
              </div>

              {/* Payment Method: QRIS GoPay Merchant or Cashier */}
              <div className="rounded-2xl border border-[#DFCBB9] dark:border-[#492227] p-4 space-y-4 bg-[#FAF4EE] dark:bg-[#1A0C0E]">
                <p className="text-xs font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
                  {language === 'id' ? 'Metode Pembayaran' : 'Payment Method'}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => setPaymentMethod('QRIS')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                      paymentMethod === 'QRIS'
                        ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#D9B282] dark:text-[#230C0F] dark:border-[#D9B282]'
                        : 'border-[#DFCBB9] dark:border-[#492227]'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>QRIS Instan</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('Cashier / Tunai')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                      paymentMethod === 'Cashier / Tunai'
                        ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#D9B282] dark:text-[#230C0F] dark:border-[#D9B282]'
                        : 'border-[#DFCBB9] dark:border-[#492227]'
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>{language === 'id' ? 'Bayar di Kasir' : 'Pay at Cashier'}</span>
                  </button>
                </div>

                {paymentMethod === 'QRIS' && (
                  <div className="rounded-2xl bg-[#F4EAE1] dark:bg-[#231013] border border-[#E6D4C6] dark:border-[#492227] p-4 flex flex-col sm:flex-row items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setShowQrisZoom(true)}
                      className="relative group shrink-0 rounded-xl overflow-hidden bg-white p-1.5 shadow-sm border border-[#DFCBB9]"
                      title={language === 'id' ? 'Klik untuk perbesar QRIS' : 'Click to zoom QRIS'}
                    >
                      <img
                        src={IMG.qrisMerchant}
                        alt="QRIS AFTER HOUR MAKANAN & MINUMAN"
                        referrerPolicy="no-referrer"
                        className="w-32 h-40 object-contain rounded-lg"
                      />
                      <span className="absolute bottom-2 right-2 p-1 rounded-md bg-[#4D1B20]/90 text-white">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </button>
                    <div className="space-y-1.5 text-xs text-center sm:text-left">
                      <p className="font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
                        AFTER HOUR, MAKANAN & MINUMAN
                      </p>
                      <p className="font-mono text-[11px] text-[#7B5D59] dark:text-[#D9B282]">
                        NMID: ID1025460744028
                      </p>
                      <p className="text-[#5E3A36] dark:text-[#DECAC0]">
                        {language === 'id' ? 'Nominal scan:' : 'Scan amount:'}{' '}
                        <strong className="font-mono tabular-nums text-[#4D1B20] dark:text-[#D9B282]">
                          {formatIDR(finalTotal)}
                        </strong>
                      </p>
                      <p className="text-[11px] text-[#7B5D59] dark:text-[#BA9F98] leading-relaxed">
                        {language === 'id'
                          ? 'Mendukung GoPay, BCA, Mandiri, BNI, BRI & seluruh aplikasi QRIS. Klik kode untuk memperbesar.'
                          : 'Supports GoPay, BCA, Mandiri, BNI, BRI & all QRIS apps. Click code to enlarge.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Split Bill Toggle — appears ONLY after bill is finalized here */}
              <div className="rounded-2xl border border-[#DFCBB9] dark:border-[#492227] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#7C2D36] dark:text-[#D9B282]" />
                    <span className="text-sm font-semibold">Split Bill</span>
                  </div>
                  <button
                    onClick={() => setEnableSplitBill((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      enableSplitBill
                        ? 'bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F]'
                        : 'bg-[#EFE2D7] dark:bg-[#2A1115]'
                    }`}
                  >
                    {enableSplitBill
                      ? language === 'id'
                        ? 'Aktif'
                        : 'Enabled'
                      : t.cart.splitBillBtn}
                  </button>
                </div>

                {enableSplitBill && (
                  <div className="space-y-4 pt-2 border-t border-[#E6D4C6] dark:border-[#3E1B20]">
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'equal', label: 'Equal Split' },
                          { id: 'custom', label: 'Custom Amount' },
                          { id: 'items', label: 'Item Assignment' },
                        ] as const
                      ).map((sm) => (
                        <button
                          key={sm.id}
                          onClick={() => setSplitMethod(sm.id)}
                          className={`py-2 px-2 rounded-xl text-[11px] font-semibold border ${
                            splitMethod === sm.id
                              ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#D9B282] dark:text-[#230C0F] dark:border-[#D9B282]'
                              : 'border-[#DFCBB9] dark:border-[#492227]'
                          }`}
                        >
                          {sm.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">
                          {language === 'id' ? 'Anggota Pembayaran' : 'Split Participants'}
                        </span>
                        <button
                          onClick={() => {
                            setParticipantNames((p) => [...p, `Teman ${p.length + 1}`]);
                            setCustomAmounts((c) => [...c, 0]);
                          }}
                          className="text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]"
                        >
                          + {language === 'id' ? 'Tambah Orang' : 'Add Person'}
                        </button>
                      </div>

                      {participantNames.map((name, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs">
                          <input
                            type="text"
                            value={name}
                            onChange={(e) =>
                              setParticipantNames((prev) =>
                                prev.map((n, i) => (i === idx ? e.target.value : n))
                              )
                            }
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227]"
                          />
                          {splitMethod === 'custom' ? (
                            <input
                              type="number"
                              min={0}
                              step={500}
                              value={customAmounts[idx] ?? 0}
                              onChange={(e) =>
                                setCustomAmounts((prev) =>
                                  prev.map((a, i) => (i === idx ? Number(e.target.value) : a))
                                )
                              }
                              className="w-28 px-2.5 py-1.5 rounded-lg bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227] font-mono tabular-nums text-right"
                            />
                          ) : (
                            <span className="font-mono tabular-nums font-semibold w-28 text-right">
                              {formatIDR(computedSplit.participants[idx]?.amount ?? 0)}
                            </span>
                          )}
                          {participantNames.length > 2 && (
                            <button
                              onClick={() => {
                                setParticipantNames((prev) => prev.filter((_, i) => i !== idx));
                                setCustomAmounts((prev) => prev.filter((_, i) => i !== idx));
                              }}
                              className="p-1 text-[#7B5D59] hover:text-[#B94A3E]"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {splitMethod === 'items' && (
                      <div className="space-y-2 pt-2 border-t border-[#E6D4C6] dark:border-[#3E1B20]">
                        <p className="text-[11px] font-semibold text-[#7B5D59]">
                          {language === 'id'
                            ? 'Tentukan pembayar setiap item (pajak & layanan dibagi proporsional):'
                            : 'Assign each item to a member (fees/tax prorated):'}
                        </p>
                        {cart.map((item) => (
                          <div key={item.cartItemId} className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate">{item.title} ×{item.qty}</span>
                            <select
                              value={itemAssignments[item.cartItemId] ?? 0}
                              onChange={(e) =>
                                setItemAssignments((prev) => ({
                                  ...prev,
                                  [item.cartItemId]: Number(e.target.value),
                                }))
                              }
                              className="px-2 py-1 rounded-lg bg-[#F4EAE1] dark:bg-[#211013] border border-[#DFCBB9] dark:border-[#492227]"
                            >
                              {participantNames.map((n, idx) => (
                                <option key={idx} value={idx}>
                                  {n || `Member ${idx + 1}`}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="rounded-xl bg-[#EFE2D7] dark:bg-[#2A1115] p-3 text-xs space-y-1">
                      <div className="flex justify-between font-semibold">
                        <span>{language === 'id' ? 'Total Terbagi' : 'Allocated Sum'}</span>
                        <span
                          className={`font-mono tabular-nums ${
                            computedSplit.totalMatched === finalTotal
                              ? 'text-[#3F6B4E] dark:text-[#96C7A3]'
                              : 'text-[#B94A3E]'
                          }`}
                        >
                          {formatIDR(computedSplit.totalMatched)} / {formatIDR(finalTotal)}
                        </span>
                      </div>
                      {computedSplit.roundingAdjustment !== 0 && (
                        <p className="text-[11px] text-[#7B5D59] dark:text-[#BA9F98]">
                          {splitMethod === 'custom'
                            ? language === 'id'
                              ? `Selisih belum pas: ${formatIDR(computedSplit.roundingAdjustment)}. Sesuaikan nominal agar sama dengan total tagihan.`
                              : `Remaining difference: ${formatIDR(computedSplit.roundingAdjustment)}. Adjust amounts to match final total.`
                            : language === 'id'
                            ? `Penyesuaian pembulatan rupiah: ${formatIDR(computedSplit.roundingAdjustment)} dialokasikan ke anggota pertama.`
                            : `Rupiah rounding adjustment: ${formatIDR(computedSplit.roundingAdjustment)} applied to first participant.`}
                        </p>
                      )}
                      <p className="text-[11px] text-[#7B5D59] dark:text-[#BA9F98]">
                        {language === 'id'
                          ? 'Status pembagian: Pending Confirmation (belum ada pembayaran otomatis anggota).'
                          : 'Split status: Pending Confirmation (no live member payment gateway connected).'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-xs text-[#7B5D59] dark:text-[#BA9F98] leading-relaxed">
                {t.cart.paymentNotice}
              </p>
            </div>
          )}

          {viewMode === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-sm text-center py-12 text-[#7B5D59]">{t.common.empty}</p>
              ) : (
                orders.map((ord) => {
                  const isExpanded = latestOrder?.id === ord.id || orders[0].id === ord.id;
                  return (
                    <div
                      key={ord.id}
                      className="rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#7C2D36] dark:text-[#D9B282] font-semibold">
                            <Receipt className="w-3.5 h-3.5" />
                            <span className="font-mono">{ord.orderNumber}</span>
                            <span aria-hidden="true">·</span>
                            <span>{ord.method}</span>
                            {ord.paymentMethod && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{ord.paymentMethod}</span>
                              </>
                            )}
                          </div>
                          <p className="text-xs text-[#7B5D59] dark:text-[#BA9F98] mt-0.5">
                            {ord.createdAt} · {ord.customerName}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-sm font-semibold">
                          {formatIDR(ord.total)}
                        </span>
                      </div>

                      {/* Order Status Timeline */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
                            Status: {ord.status}
                          </span>
                          {ord.status !== 'Completed' && (
                            isCloudAdmin && sellerPinStatus.pinUnlocked ? (
                              <button
                                onClick={() => {
                                  const idx = STATUS_FLOW.indexOf(ord.status);
                                  const next = STATUS_FLOW[Math.min(STATUS_FLOW.length - 1, idx + 1)];
                                  advanceOrderStatus(ord.id, next);
                                }}
                                className="text-[11px] font-semibold text-[#7C2D36] dark:text-[#D9B282] underline underline-offset-2"
                              >
                                {language === 'id' ? 'Lanjutkan Tahap (Penjual)' : 'Advance Stage (Seller)'}
                              </button>
                            ) : orderSyncStatus[ord.id]?.status === 'error' ? (
                              <span className="text-[11px] text-[#B94A3E] font-semibold">
                                {language === 'id' ? '● Gagal kirim ke server' : '● Cloud sync failed'}
                              </span>
                            ) : orderSyncStatus[ord.id]?.status === 'syncing' ? (
                              <span className="text-[11px] text-[#8C4A19] dark:text-[#E5B883] font-medium">
                                {language === 'id' ? '● Mengirim ke kasir...' : '● Sending to kitchen...'}
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#1E6B43] dark:text-[#7CE0A8] font-medium">
                                {language === 'id' ? '● Tersinkron ke kasir' : '● Live synced with kitchen'}
                              </span>
                            )
                          )}
                        </div>
                        {orderSyncStatus[ord.id]?.status === 'error' && (
                          <p className="text-[11px] text-[#B94A3E] bg-[#B94A3E]/10 px-2.5 py-1.5 rounded-lg">
                            {orderSyncStatus[ord.id]?.error}
                          </p>
                        )}
                        <div className="grid grid-cols-6 gap-1">
                          {STATUS_FLOW.map((st, idx) => {
                            const activeIdx = STATUS_FLOW.indexOf(ord.status);
                            return (
                              <div
                                key={st}
                                title={st}
                                className={`h-1.5 rounded-full ${
                                  idx <= activeIdx
                                    ? 'bg-[#7C2D36] dark:bg-[#D9B282]'
                                    : 'bg-[#DFCBB9] dark:bg-[#492227]'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pt-2 border-t border-[#E6D4C6] dark:border-[#3E1B20] text-xs space-y-1.5">
                          <p className="font-semibold">{t.cart.invoiceTitle}</p>
                          {ord.items.map((it) => (
                            <div key={it.cartItemId} className="flex justify-between text-[#5E3A36] dark:text-[#DECAC0]">
                              <span>{it.title} ×{it.qty}</span>
                              <span className="font-mono tabular-nums">{formatIDR(it.unitPrice * it.qty)}</span>
                            </div>
                          ))}
                          {ord.paymentMethod === 'QRIS' && (
                            <div className="pt-2 flex items-center justify-between gap-2">
                              <span className="text-[11px] text-[#7B5D59] dark:text-[#BA9F98]">
                                Merchant: AFTER HOUR, MAKANAN & MINUMAN
                              </span>
                              <button
                                onClick={() => setShowQrisZoom(true)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#4D1B20] text-white text-[11px] font-semibold"
                              >
                                <QrCode className="w-3 h-3" />
                                <span>{language === 'id' ? 'Lihat QRIS' : 'View QRIS'}</span>
                              </button>
                            </div>
                          )}
                          {ord.splitBill && (
                            <div className="pt-2 border-t border-dashed border-[#DFCBB9] dark:border-[#492227] space-y-1">
                              <p className="font-semibold">Split Bill ({ord.splitBill.method}):</p>
                              {ord.splitBill.participants.map((p) => (
                                <div key={p.id} className="flex justify-between">
                                  <span>{p.name} ({p.status})</span>
                                  <span className="font-mono tabular-nums">{formatIDR(p.amount)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                            <a
                              href={getWhatsAppUrl(
                                `Halo AFTER HOUR! Konfirmasi pesanan ${ord.orderNumber}:\n` +
                                  `Nama: ${ord.customerName}\n` +
                                  `Metode: ${ord.method} (${ord.paymentMethod ?? '-'})\n` +
                                  `Item:\n` +
                                  ord.items
                                    .map((it) => `- ${it.title} x${it.qty} (${formatIDR(it.unitPrice * it.qty)})`)
                                    .join('\n') +
                                  `\nTotal: ${formatIDR(ord.total)}`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E6B43] hover:bg-[#185736] text-white text-[11px] font-semibold transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>
                                {language === 'id'
                                  ? `Kirim ke WhatsApp (${CONTACT_CHANNELS.whatsappDisplay})`
                                  : `Send to WhatsApp (${CONTACT_CHANNELS.whatsappDisplay})`}
                              </span>
                              <ExternalLink className="w-3 h-3 opacity-80" />
                            </a>
                          </div>
                          <p className="text-[11px] text-[#7B5D59] dark:text-[#BA9F98] pt-1 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#7C2D36] dark:text-[#D9B282]" />
                            <span>{ord.paymentSimulationNote}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Footer Action */}
        {viewMode === 'cart' && cart.length > 0 && (
          <div className="p-6 border-t border-[#E6D4C6] dark:border-[#3E1B20] bg-[#F4EAE1] dark:bg-[#211013] space-y-3">
            <div className="flex justify-between text-sm font-semibold">
              <span>{t.cart.subtotal}</span>
              <span className="font-mono tabular-nums">{formatIDR(subtotal)}</span>
            </div>
            <button
              onClick={() => setViewMode('review')}
              className="w-full py-3 rounded-xl bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F] text-sm font-semibold"
            >
              {t.cart.proceedCheckout}
            </button>
          </div>
        )}

        {viewMode === 'review' && cart.length > 0 && (
          <div className="p-6 border-t border-[#E6D4C6] dark:border-[#3E1B20] bg-[#F4EAE1] dark:bg-[#211013] space-y-3">
            <div className="flex justify-between text-sm font-semibold">
              <span>{t.cart.total}</span>
              <span className="font-mono tabular-nums">{formatIDR(finalTotal)}</span>
            </div>
            <button
              onClick={handlePlaceOrder}
              disabled={!canPlaceOrder}
              className="w-full py-3 rounded-xl bg-[#7C2D36] text-white dark:bg-[#D9B282] dark:text-[#230C0F] text-sm font-semibold disabled:opacity-40"
            >
              {t.cart.confirmOrder}
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen QRIS Zoom Overlay */}
      {showQrisZoom && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#FAF4EE] dark:bg-[#231013] border border-[#E6D4C6] dark:border-[#492227] p-6 space-y-4 text-center">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
                QRIS GoPay Merchant
              </span>
              <button
                onClick={() => setShowQrisZoom(false)}
                className="p-1.5 rounded-lg hover:bg-[#EFE2D7] dark:hover:bg-[#3A1519]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-[#E6D4C6]">
              <img
                src={IMG.qrisMerchant}
                alt="QRIS AFTER HOUR, MAKANAN & MINUMAN"
                referrerPolicy="no-referrer"
                className="w-full max-h-[60vh] object-contain mx-auto"
              />
            </div>
            <p className="text-xs text-[#5E3A36] dark:text-[#DECAC0]">
              AFTER HOUR, MAKANAN & MINUMAN · NMID: ID1025460744028
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
