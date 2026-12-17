import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';
import { IMG } from '../data/seedData';
import { EventCupItem, EventPersonalization } from '../types';

const CUSTOM_FEE_PER_CUP = 2000;

export const EventArtPage: React.FC = () => {
  const { language, products, addToCart, setIsCartOpen } = useStore();
  const t = copy[language];

  const drinkMenu = products.filter((p) => p.isDrink && p.available);

  const [eventType, setEventType] = useState<EventPersonalization['eventType']>('Graduation');
  const [eventTitle, setEventTitle] = useState('Wisuda Teknik Angkatan 2026');
  const [eventLogoDataUrl, setEventLogoDataUrl] = useState<string | undefined>(undefined);

  const [items, setItems] = useState<EventCupItem[]>([
    { id: 'ev-1', recipientName: 'Raka Pratama', personalText: 'Cum Laude 2026', productId: 'es-kopi-ruang', qty: 4, customFeePerItem: CUSTOM_FEE_PER_CUP },
    { id: 'ev-2', recipientName: 'Nadia Putri', personalText: 'Best Thesis', productId: 'taman-belakang', qty: 3, customFeePerItem: CUSTOM_FEE_PER_CUP },
    { id: 'ev-3', recipientName: 'Dimas Wijaya', personalText: 'Congrats!', productId: 'caffe-latte', qty: 3, customFeePerItem: CUSTOM_FEE_PER_CUP },
  ]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setEventLogoDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addRow = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        recipientName: `Tamu ${prev.length + 1}`,
        personalText: eventTitle.slice(0, 18),
        productId: drinkMenu[0]?.id ?? 'es-kopi-ruang',
        qty: 1,
        customFeePerItem: CUSTOM_FEE_PER_CUP,
      },
    ]);
  };

  const updateRow = (id: string, patch: Partial<EventCupItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeRow = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const summary = useMemo(() => {
    let totalQty = 0;
    let baseDrinksTotal = 0;
    let customFeeTotal = 0;
    let totalCost = 0;

    items.forEach((it) => {
      const prod = products.find((p) => p.id === it.productId);
      const unitPrice = prod?.price ?? 22000;
      const unitCost = prod?.cost ?? 8000;
      totalQty += it.qty;
      baseDrinksTotal += unitPrice * it.qty;
      customFeeTotal += it.customFeePerItem * it.qty;
      totalCost += (unitCost + 600) * it.qty;
    });

    return {
      totalQty,
      baseDrinksTotal,
      customFeeTotal,
      grandTotal: baseDrinksTotal + customFeeTotal,
      totalCost,
    };
  }, [items, products]);

  const handleOrderEventBatch = () => {
    if (summary.totalQty === 0) return;
    const unitAvgPrice = Math.round(summary.grandTotal / summary.totalQty);
    const unitAvgCost = Math.round(summary.totalCost / summary.totalQty);

    addToCart({
      type: 'event-batch',
      title: `Event Pack: ${eventTitle} (${eventType} · ${summary.totalQty} cups)`,
      unitPrice: summary.grandTotal,
      unitCost: summary.totalCost,
      qty: 1,
      notes: `${items.length} desain nama berbeda`,
      eventBatch: {
        eventType,
        eventTitle,
        eventLogoDataUrl,
        items: [...items],
      },
      image: IMG.kopiSusu,
    });
    void unitAvgPrice;
    void unitAvgCost;
    setIsCartOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
          Event Art Personalization
        </h1>
        <p className="text-sm sm:text-base text-[#5A473D] dark:text-[#CFC3B6]">
          {language === 'id'
            ? 'Personalisasi pesanan cup per acara (ulang tahun, wisuda, gathering, atau corporate). Gunakan satu logo acara dengan nama & pesan berbeda di tiap cup.'
            : 'Personalize group beverage orders by event (Birthday, Graduation, Anniversary, Gathering, Corporate). Pair one shared event logo with individual names on each cup.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Event Config & Per-Item Custom Rows */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-semibold text-base text-[#231812] dark:text-[#FAF7F2]">
              1. {language === 'id' ? 'Detail Acara & Logo' : 'Event Details & Logo'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">{language === 'id' ? 'Jenis Acara' : 'Event Type'}</label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as EventPersonalization['eventType'])}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] text-xs"
                >
                  {(['Birthday', 'Graduation', 'Anniversary', 'Gathering', 'Corporate Event'] as const).map((ev) => (
                    <option key={ev} value={ev}>{ev}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">{language === 'id' ? 'Judul / Tema Acara' : 'Event Title'}</label>
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-3 px-4 py-3 rounded-lg border border-dashed border-[#CDBEAA] dark:border-[#42342B] bg-[#FAF7F2] dark:bg-[#140F0C] cursor-pointer text-xs">
              <Upload className="w-4 h-4 text-[#5F7464]" />
              <span>
                {eventLogoDataUrl
                  ? language === 'id'
                    ? 'Logo acara terpasang (klik untuk ubah)'
                    : 'Event logo uploaded (click to change)'
                  : language === 'id'
                  ? 'Unggah logo/gambar event (opsional, untuk preview sleeve cup)'
                  : 'Upload event logo/graphic (optional cup sleeve preview)'}
              </span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>

          <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base text-[#231812] dark:text-[#FAF7F2]">
                2. {language === 'id' ? 'Daftar Desain & Nama per Item' : 'Per-Item Custom Names & Quantities'}
              </h2>
              <button
                onClick={addRow}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#5F7464] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'id' ? 'Tambah Baris' : 'Add Cup Line'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {items.map((it, idx) => {
                const prod = products.find((p) => p.id === it.productId);
                const lineBase = (prod?.price ?? 0) * it.qty;
                const lineCustom = it.customFeePerItem * it.qty;
                return (
                  <div
                    key={it.id}
                    className="rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#5F7464]">
                      <span>#{idx + 1} · {it.recipientName || 'Recipient'}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono tabular-nums text-[#231812] dark:text-[#FAF7F2]">
                          {formatIDR(lineBase + lineCustom)}
                        </span>
                        {items.length > 1 && (
                          <button onClick={() => removeRow(it.id)} className="text-[#7A685C] hover:text-[#B94A3E]">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                      <input
                        type="text"
                        value={it.recipientName}
                        onChange={(e) => updateRow(it.id, { recipientName: e.target.value })}
                        placeholder={language === 'id' ? 'Nama Penerima' : 'Recipient Name'}
                        className="px-2.5 py-2 rounded bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23]"
                      />
                      <input
                        type="text"
                        value={it.personalText}
                        onChange={(e) => updateRow(it.id, { personalText: e.target.value })}
                        placeholder={language === 'id' ? 'Teks Personal' : 'Personal Note'}
                        className="px-2.5 py-2 rounded bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23]"
                      />
                      <select
                        value={it.productId}
                        onChange={(e) => updateRow(it.id, { productId: e.target.value })}
                        className="px-2.5 py-2 rounded bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23]"
                      >
                        {drinkMenu.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({formatIDR(d.price)})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={it.qty}
                        onChange={(e) => updateRow(it.id, { qty: Math.max(1, Number(e.target.value)) })}
                        className="px-2.5 py-2 rounded bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Cup Preview Grid & Transparent Pricing Summary */}
        <div className="lg:col-span-5 rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="font-semibold text-base text-[#231812] dark:text-[#FAF7F2]">
              {language === 'id' ? 'Preview Sleeve & Ringkasan Acara' : 'Sleeve Preview & Order Summary'}
            </h2>
            <p className="text-xs text-[#7A685C] dark:text-[#A39588]">
              {eventType} · {eventTitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {items.slice(0, 4).map((it) => {
              const prod = products.find((p) => p.id === it.productId);
              return (
                <div
                  key={it.id}
                  className="rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] p-3 text-center space-y-2"
                >
                  <div className="mx-auto w-20 h-24 rounded-b-xl rounded-t-sm bg-[#E8DFD1] dark:bg-[#2A201A] border border-[#CDBEAA] dark:border-[#42342B] flex flex-col items-center justify-center p-1.5">
                    {eventLogoDataUrl ? (
                      <img src={eventLogoDataUrl} alt="Event logo" className="w-7 h-7 rounded-full object-cover mb-1" />
                    ) : (
                      <span className="text-[10px] font-bold text-[#7C2D36] dark:text-[#D9B282] tracking-wider">AFTER HOUR</span>
                    )}
                    <span className="text-[11px] font-semibold truncate w-full">{it.recipientName}</span>
                    <span className="text-[9px] text-[#7A685C] truncate w-full">{it.personalText}</span>
                  </div>
                  <div className="text-[11px]">
                    <p className="font-semibold truncate">{prod?.name}</p>
                    <p className="font-mono text-[#5F7464]">×{it.qty} cup</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#E8DFD1] dark:border-[#2E231C] space-y-2 text-xs">
            <div className="flex justify-between">
              <span>{language === 'id' ? 'Total Kuantitas' : 'Total Quantity'}</span>
              <span className="font-mono tabular-nums font-semibold">{summary.totalQty} cups</span>
            </div>
            <div className="flex justify-between">
              <span>{language === 'id' ? 'Subtotal Minuman' : 'Beverages Subtotal'}</span>
              <span className="font-mono tabular-nums">{formatIDR(summary.baseDrinksTotal)}</span>
            </div>
            <div className="flex justify-between text-[#5F7464] dark:text-[#96B39C]">
              <span>
                {language === 'id'
                  ? `Biaya Personalisasi Nama & Sleeve (${formatIDR(CUSTOM_FEE_PER_CUP)}/cup)`
                  : `Custom Name & Sleeve Fee (${formatIDR(CUSTOM_FEE_PER_CUP)}/cup)`}
              </span>
              <span className="font-mono tabular-nums">{formatIDR(summary.customFeeTotal)}</span>
            </div>
            <div className="pt-2 border-t border-[#D8CBB8] dark:border-[#382B23] flex justify-between text-sm font-semibold">
              <span>{language === 'id' ? 'Total Paket Acara' : 'Event Package Total'}</span>
              <span className="font-mono tabular-nums">{formatIDR(summary.grandTotal)}</span>
            </div>
          </div>

          <button
            onClick={handleOrderEventBatch}
            className="w-full py-3 rounded-xl bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F] text-sm font-semibold"
          >
            {language === 'id' ? 'Tambahkan Pesanan Acara ke Keranjang' : 'Add Event Batch to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};
