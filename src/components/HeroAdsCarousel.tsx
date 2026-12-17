import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  ExternalLink,
  Instagram,
  MessageCircle,
  QrCode,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../data/i18n';
import { BEAN_OPTIONS, CONTACT_CHANNELS, getWhatsAppUrl, IMG } from '../data/seedData';

type SeasonalEventKey = 'ramadhan' | 'natal' | 'nyepi';

const SEASONAL_CAMPAIGNS: Record<
  SeasonalEventKey,
  {
    tabLabel: string;
    eventLabelId: string;
    eventLabelEn: string;
    headlineId: string;
    headlineEn: string;
    offerId: string;
    offerEn: string;
    periodId: string;
    periodEn: string;
    code: string;
  }
> = {
  ramadhan: {
    tabLabel: 'Ramadhan',
    eventLabelId: 'Ramadhan Hampers & Bundling Edition',
    eventLabelEn: 'Ramadhan Hampers & Bundling Edition',
    headlineId: 'Beli 2 Botol 1 Liter Gratis 1 Signature Chocolate Brownies',
    headlineEn: 'Buy 2 One-Liter Bottles, Get 1 Signature Chocolate Brownie Free',
    offerId: 'Nikmati sajian berbuka bersama teman & keluarga. Kode RAMADHAN1L hemat 15% untuk paket botol 1L.',
    offerEn: 'Share warm evenings with friends & family. Use RAMADHAN1L for 15% off 1L sharing bottles.',
    periodId: 'Periode Promo: 1–30 Ramadhan · Jam Spesial 08.00 – 23.00 WIB',
    periodEn: 'Promo Period: Ramadhan 1–30 · Special Hours 08:00 – 23:00 WIB',
    code: 'RAMADHAN1L',
  },
  natal: {
    tabLabel: 'Natal',
    eventLabelId: 'Christmas Cozy Hampers Edition',
    eventLabelEn: 'Christmas Cozy Hampers Edition',
    headlineId: 'Festive Gift Box: 2 Botol 1L + Croissant & Sea Salt Brownies',
    headlineEn: 'Festive Gift Box: 2 × 1L Bottles + Butter Croissant & Brownies',
    offerId: 'Hangatkan momen akhir tahun dengan hampers kopi artisan. Gunakan kode NATALRUANG untuk diskon 15%.',
    offerEn: 'Warm the holiday season with artisan coffee hampers. Apply code NATALRUANG for 15% off.',
    periodId: 'Periode Promo: 15–31 Desember · Jam Spesial Natal 08.00 – 22.00 WIB',
    periodEn: 'Promo Period: Dec 15–31 · Holiday Hours 08:00 – 22:00 WIB',
    code: 'NATALRUANG',
  },
  nyepi: {
    tabLabel: 'Nyepi',
    eventLabelId: 'Nyepi Calm Brew Edition',
    eventLabelEn: 'Nyepi Calm Brew Edition',
    headlineId: 'Stok Hening di Rumah: Decaf Ruang Tenang & Uji Matcha 1L',
    headlineEn: 'Quiet Home Stock: Ruang Tenang Decaf & Uji Matcha 1L',
    offerId: 'Pre-order tenang H-1 untuk menemani refleksi di rumah. Kode NYEPITENANG hemat 12%.',
    offerEn: 'Pre-order calm H-1 packs for peaceful reflection at home. Code NYEPITENANG saves 12%.',
    periodId: 'Periode Promo: H-3 s/d H-1 Nyepi · Pick Up & Delivery Terjadwal',
    periodEn: 'Promo Period: Pre-Nyepi H-3 to H-1 · Scheduled Pick Up & Delivery',
    code: 'NYEPITENANG',
  },
};

export const HeroAdsCarousel: React.FC = () => {
  const {
    language,
    navigate,
    setMenuCategoryFilter,
    setPendingPromoCode,
    setIsCartOpen,
    products,
  } = useStore();

  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seasonalKey, setSeasonalKey] = useState<SeasonalEventKey>('ramadhan');
  const [promoClaimFeedback, setPromoClaimFeedback] = useState('');

  // Slide 5 Modals: WhatsApp Order Composer & Instagram Gallery + QRIS Zoom
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [igModalOpen, setIgModalOpen] = useState(false);
  const [qrisPreviewOpen, setQrisPreviewOpen] = useState(false);
  const [waName, setWaName] = useState('');
  const [waItemId, setWaItemId] = useState('es-kopi-ruang');
  const [waQty, setWaQty] = useState(2);
  const [waBean, setWaBean] = useState('Ruang Klasik (Free)');
  const [copiedWa, setCopiedWa] = useState(false);

  const totalSlides = 5;

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const currentSeason = SEASONAL_CAMPAIGNS[seasonalKey];

  const handleClaimSeasonalPromo = () => {
    setPendingPromoCode(currentSeason.code);
    setPromoClaimFeedback(
      language === 'id'
        ? `Kode ${currentSeason.code} disiapkan untuk checkout!`
        : `Code ${currentSeason.code} saved for checkout!`
    );
    window.setTimeout(() => {
      setMenuCategoryFilter('Ready to Drink 1L');
      navigate('menu');
    }, 450);
  };

  const selectedWaProd = products.find((p) => p.id === waItemId) || products[0];
  const waMessage = `Halo AFTER HOUR! Saya ${waName || 'Pelanggan'} mau pesan:\n- ${waQty}x ${selectedWaProd?.name} (${waBean})\n- Pembayaran: QRIS / Transfer\nMohon konfirmasi totalnya ya, terima kasih!`;

  const handleCopyWa = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(waMessage).catch(() => {});
    }
    setCopiedWa(true);
    window.setTimeout(() => setCopiedWa(false), 2000);
  };

  const runningItems =
    language === 'id'
      ? [
          'RAMADHAN EDITION · Beli 2 Botol 1L Gratis 1 Signature Brownies (Kode: RAMADHAN1L) · Jam Buka 08.00–23.00 WIB',
          'ALL DRINKS UNDER 20K · Es Kopi Ruang 15K · Ruang Rindu Sea Salt Latte 19K',
          'CUSTOM BEANS · House Blend Ruang Klasik GRATIS · Full Arabica +2K · Decaf +3K',
          'KEMASAN 1 LITER · Mulai Rp45.000 untuk stok rumah & kantor · Bayar Instan via QRIS GoPay Merchant',
        ]
      : [
          'RAMADHAN EDITION · Buy 2 One-Liter Bottles Get 1 Signature Brownie (Code: RAMADHAN1L) · Open 08:00–23:00 WIB',
          'ALL DRINKS UNDER 20K · Es Kopi Ruang 15K · Ruang Rindu Sea Salt Latte 19K',
          'CUSTOM YOUR BEANS · Ruang Klasik FREE · 100% Arabica +2K · Decaf +3K',
          '1-LITER SHARING BOTTLES · Starting Rp45,000 for home & office · Instant QRIS Checkout',
        ];

  const slideTabs =
    language === 'id'
      ? [
          '01. Identitas & Musang Barista',
          '02. Promo Musiman',
          '03. Produk & Botol 1L',
          '04. Racik Beans Kustom',
          '05. QRIS, WA & IG',
        ]
      : [
          '01. Brand & Mascot',
          '02. Seasonal Event',
          '03. 1L Bottles & Menu',
          '04. Custom Your Beans',
          '05. QRIS, WA & IG',
        ];

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Running Text Bar (Top of Poster Ads) */}
      <div className="rounded-2xl bg-[#3A1519] text-[#FAF4EE] border border-[#5B2329] overflow-hidden py-2.5 px-3">
        <div className="animate-marquee gap-10 text-xs font-medium tracking-wide">
          {[...runningItems, ...runningItems].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
              <span className="text-[#D9B282] font-semibold">AFTER HOUR</span>
              <span aria-hidden="true">·</span>
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main 5-Slide Poster Ads Stage (Dark Maroon-Choco Velvet Canvas) */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#2B0F13] via-[#3F181D] to-[#1D090C] text-[#FAF4EE] border border-[#5E242B] shadow-xl">
        {/* Ambient soft warm radial glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#C99A6B]/12 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#8D323D]/20 blur-3xl"
          aria-hidden="true"
        />

        {/* SLIDE 1 — Identitas Brand & Signature Value */}
        {activeSlide === 0 && (
          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[430px]">
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D9B282]">
                <span>AFTER HOUR</span>
                <span aria-hidden="true">·</span>
                <span>{language === 'id' ? 'Maskot Musang Barista & Kopi Pilihan' : 'Barista Civet Mascot & Selected Coffee'}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.12] text-[#FAF4EE]">
                Crafted from Selected Beans,{' '}
                <span className="italic font-normal text-[#E6C39A]">Served with Warmth.</span>
              </h1>

              <p className="text-sm sm:text-base text-[#E5D3C7] leading-relaxed max-w-xl">
                {language === 'id'
                  ? 'Semua minuman andalan di bawah 20K dengan racikan biji kopi kustom sesuai seleramu (House Blend gratis, Full Arabica, atau Decaf) serta kemasan praktis botol 250ml dan 1 Liter.'
                  : 'All signature handcrafted drinks under 20K with custom coffee bean selection, plus ready-to-drink 250ml and 1-Liter sharing bottles.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => {
                    setMenuCategoryFilter('All');
                    navigate('menu');
                  }}
                  className="px-5 py-3 rounded-xl bg-[#D9B282] text-[#240D10] text-sm font-semibold hover:bg-[#E7C79E] transition-colors whitespace-nowrap shrink-0"
                >
                  {language === 'id' ? 'Eksplor Menu' : 'Explore Menu'}
                </button>
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="px-5 py-3 rounded-xl bg-[#7C2D36] text-[#FAF4EE] text-sm font-semibold hover:bg-[#923641] transition-colors whitespace-nowrap shrink-0"
                >
                  {language === 'id' ? 'Order Sekarang' : 'Order Now'}
                </button>
                <button
                  onClick={() => navigate('mood-maker')}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#7C4047] text-sm font-medium text-[#FAF4EE] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-[#D9B282]" />
                  <span>Find Your Mood</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[430px]">
              <img
                src={IMG.musangBarista}
                alt="Maskot musang barista AFTER HOUR di bar espresso bernuansa dark maroon-choco"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#2B0F13] via-transparent to-transparent hidden lg:block" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1D090C]/90 via-[#1D090C]/35 to-transparent p-5">
                <p className="text-xs text-[#E5D3C7]">
                  {language === 'id'
                    ? 'Meet Musang Barista AFTER HOUR · Es Kopi Ruang Rp15.000'
                    : 'Meet AFTER HOUR Barista Civet · Es Kopi Ruang Rp15,000'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 2 — Promo Event Musiman (Ramadhan / Natal / Nyepi) */}
        {activeSlide === 1 && (
          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[430px]">
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
              {/* Seasonal Event Switcher */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#D9B282] font-semibold">
                  {language === 'id' ? 'Edisi Event Musiman:' : 'Seasonal Edition:'}
                </span>
                <div className="inline-flex rounded-xl bg-[#1D090C]/70 p-1 border border-[#5E242B]">
                  {(['ramadhan', 'natal', 'nyepi'] as SeasonalEventKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setSeasonalKey(key)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        seasonalKey === key
                          ? 'bg-[#D9B282] text-[#240D10]'
                          : 'text-[#DECBC0] hover:text-white'
                      }`}
                    >
                      {SEASONAL_CAMPAIGNS[key].tabLabel}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs font-semibold tracking-wide text-[#E6C39A]">
                {language === 'id' ? currentSeason.eventLabelId : currentSeason.eventLabelEn}
              </p>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.15] text-[#FAF4EE]">
                {language === 'id' ? currentSeason.headlineId : currentSeason.headlineEn}
              </h2>

              <p className="text-sm text-[#E5D3C7] leading-relaxed">
                {language === 'id' ? currentSeason.offerId : currentSeason.offerEn}
              </p>

              <p className="text-xs font-mono text-[#D9B282]">
                {language === 'id' ? currentSeason.periodId : currentSeason.periodEn}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={handleClaimSeasonalPromo}
                  className="px-5 py-3 rounded-xl bg-[#D9B282] text-[#240D10] text-sm font-semibold hover:bg-[#E7C79E] transition-colors whitespace-nowrap shrink-0"
                >
                  {language === 'id' ? `Klaim Promo (${currentSeason.code})` : `Claim Promo (${currentSeason.code})`}
                </button>
                {promoClaimFeedback && (
                  <span className="text-xs font-semibold text-[#E6C39A]">{promoClaimFeedback}</span>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[430px]">
              <img
                src={IMG.musangSeasonal}
                alt="Maskot musang AFTER HOUR membawa hampers bundling kopi 1 liter edisi event musiman"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#2B0F13] via-transparent to-transparent hidden lg:block" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1D090C]/90 via-[#1D090C]/35 to-transparent p-5">
                <p className="text-xs text-[#E5D3C7]">
                  {language === 'id'
                    ? `Gunakan voucher ${currentSeason.code} di keranjang checkout`
                    : `Apply voucher ${currentSeason.code} at checkout`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 3 — Produk Unggulan & Kemasan 1 Liter */}
        {activeSlide === 2 && (
          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[430px]">
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D9B282]">
                <span>READY TO DRINK</span>
                <span aria-hidden="true">·</span>
                <span>250ML & 1 LITER SHARING</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.15] text-[#FAF4EE]">
                {language === 'id'
                  ? 'Stok Kopi di Rumah & Kantor — Kemasan 1 Liter Mulai Rp45.000'
                  : 'Stock Coffee at Home & Office — 1-Liter Bottles from Rp45,000'}
              </h2>

              <p className="text-sm text-[#E5D3C7] leading-relaxed">
                {language === 'id'
                  ? 'Pilih botol personal 250ml di bawah 20K (Ruang Saku 15K, Ruang Manis 16K) atau kemasan sharing 1 Liter (Ruang Bersama 55K, Ruang Pandan 58K, Ruang Hijau Matcha 62K, Ruang Hitam 45K).'
                  : 'Grab personal 250ml bottles under 20K or 1-Liter sharing bottles for studio meetings, family gatherings, and chilled weekly stock.'}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#1D090C]/65 border border-[#5E242B] p-3">
                  <p className="font-semibold text-[#FAF4EE]">Ruang Hitam 1L</p>
                  <p className="font-mono tabular-nums text-[#D9B282] mt-0.5">Rp45.000</p>
                </div>
                <div className="rounded-xl bg-[#1D090C]/65 border border-[#5E242B] p-3">
                  <p className="font-semibold text-[#FAF4EE]">Ruang Bersama 1L</p>
                  <p className="font-mono tabular-nums text-[#D9B282] mt-0.5">Rp55.000</p>
                </div>
                <div className="rounded-xl bg-[#1D090C]/65 border border-[#5E242B] p-3 col-span-2 sm:col-span-1">
                  <p className="font-semibold text-[#FAF4EE]">Botol 250ml</p>
                  <p className="font-mono tabular-nums text-[#D9B282] mt-0.5">Rp12rb – Rp17rb</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => {
                    setMenuCategoryFilter('Ready to Drink 1L');
                    navigate('menu');
                  }}
                  className="px-5 py-3 rounded-xl bg-[#D9B282] text-[#240D10] text-sm font-semibold hover:bg-[#E7C79E] transition-colors whitespace-nowrap shrink-0"
                >
                  {language === 'id' ? 'Pilih Paket 1L' : 'Choose 1L Bottles'}
                </button>
                <button
                  onClick={() => {
                    setMenuCategoryFilter('Ready to Drink 250ml');
                    navigate('menu');
                  }}
                  className="px-4 py-3 rounded-xl border border-[#7C4047] text-sm font-medium text-[#FAF4EE] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  {language === 'id' ? 'Lihat Botol 250ml' : 'View 250ml Bottles'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[430px]">
              <img
                src={IMG.bottles1L}
                alt="Jajaran botol kopi 1 Liter dan 250ml AFTER HOUR bersama croissant dan brownies"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#2B0F13] via-transparent to-transparent hidden lg:block" />
            </div>
          </div>
        )}

        {/* SLIDE 4 — Fitur Kustomisasi Biji Kopi (Custom Your Beans) */}
        {activeSlide === 3 && (
          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[430px]">
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D9B282]">
                <span>CHOOSE YOUR BEANS</span>
                <span aria-hidden="true">·</span>
                <span>{language === 'id' ? 'Kustomisasi Biji Kopi' : 'Custom Bean Selection'}</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.15] text-[#FAF4EE]">
                {language === 'id'
                  ? 'House Blend Gratis atau Upgrade ke Full Arabica & Decaf'
                  : 'Free House Blend or Upgrade to 100% Arabica & Decaf'}
              </h2>

              {/* Mini Flavor Profile Infographic */}
              <div className="space-y-2.5 text-xs">
                {BEAN_OPTIONS.map((bean) => (
                  <div
                    key={bean.id}
                    className="rounded-xl bg-[#1D090C]/70 border border-[#5E242B] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-[#FAF4EE]">
                        {bean.name}{' '}
                        <span className="font-mono text-[#D9B282]">
                          {bean.extraPrice === 0 ? '· FREE' : `· +${formatIDR(bean.extraPrice)}`}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#DECBC0] mt-0.5">{bean.blendLabel}</p>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[10px] text-[#E5D3C7] shrink-0">
                      <span>Acidity {bean.acidity}/5</span>
                      <span>Body {bean.body}/5</span>
                      <span>Sweet {bean.sweetness}/5</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => {
                    setMenuCategoryFilter('Signature Coffee');
                    navigate('menu');
                  }}
                  className="px-5 py-3 rounded-xl bg-[#D9B282] text-[#240D10] text-sm font-semibold hover:bg-[#E7C79E] transition-colors whitespace-nowrap shrink-0"
                >
                  {language === 'id' ? 'Racik Kopimu' : 'Customize Your Coffee'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[430px]">
              <img
                src={IMG.musangBeans}
                alt="Maskot musang AFTER HOUR menyortir biji kopi Arabica dan Robusta pilihan"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#2B0F13] via-transparent to-transparent hidden lg:block" />
            </div>
          </div>
        )}

        {/* SLIDE 5 — Kemudahan Order & Pembayaran Digital (QRIS, WhatsApp, Instagram) */}
        {activeSlide === 4 && (
          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[430px]">
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D9B282]">
                <span>PLACE & PROMOTION</span>
                <span aria-hidden="true">·</span>
                <span>QRIS · WHATSAPP BUSINESS · INSTAGRAM</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.15] text-[#FAF4EE]">
                {language === 'id'
                  ? 'Pesan Tanpa Antre — Bayar Instan via QRIS atau Order via WhatsApp Business'
                  : 'Skip the Line — Pay Instantly via QRIS or Order via WhatsApp Business'}
              </h2>

              <p className="text-sm text-[#E5D3C7] leading-relaxed">
                {language === 'id'
                  ? `Scan QRIS GoPay Merchant (mendukung semua bank & e-Wallet), kirim pesan langsung ke WhatsApp ${CONTACT_CHANNELS.whatsappDisplay}, dan ikuti Instagram ${CONTACT_CHANNELS.instagramHandle} untuk promo harian.`
                  : `Scan our GoPay Merchant QRIS (all banks & e-wallets supported), message us directly on WhatsApp ${CONTACT_CHANNELS.whatsappDisplay}, and follow ${CONTACT_CHANNELS.instagramHandle} on Instagram for daily drops.`}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={getWhatsAppUrl(waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D9B282] text-[#240D10] text-sm font-semibold hover:bg-[#E7C79E] transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{language === 'id' ? 'Chat WhatsApp Langsung' : 'Chat on WhatsApp'}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
                <a
                  href={CONTACT_CHANNELS.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#7C2D36] text-white text-sm font-semibold hover:bg-[#923641] transition-colors whitespace-nowrap shrink-0"
                >
                  <Instagram className="w-4 h-4" />
                  <span>{language === 'id' ? 'Kunjungi Instagram' : 'Visit Instagram'}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
                <button
                  onClick={() => setWaModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#7C4047] text-sm font-medium text-[#FAF4EE] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 text-[#D9B282]" />
                  <span>{language === 'id' ? 'Racik Pesanan WA' : 'Compose WA Order'}</span>
                </button>
                <button
                  onClick={() => setQrisPreviewOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#7C4047] text-sm font-medium text-[#FAF4EE] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <QrCode className="w-4 h-4 text-[#D9B282]" />
                  <span>Scan QRIS</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-8 flex items-center justify-center bg-[#1D090C]/65">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg items-center">
                {/* Real QRIS Merchant Card */}
                <button
                  onClick={() => setQrisPreviewOpen(true)}
                  className="group rounded-2xl bg-white p-2.5 shadow-lg text-left transition-transform hover:-translate-y-0.5"
                >
                  <img
                    src={IMG.qrisMerchant}
                    alt="QRIS GoPay Merchant AFTER HOUR, MAKANAN & MINUMAN NMID ID1025460744028"
                    className="w-full h-60 object-contain rounded-xl"
                  />
                  <p className="text-[11px] font-semibold text-[#2A1215] text-center mt-1.5">
                    {language === 'id' ? 'Klik untuk Perbesar QRIS' : 'Click to Enlarge QRIS'}
                  </p>
                </button>

                {/* WhatsApp + Instagram Quick Cards */}
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#2E1216] border border-[#5E242B] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#D9B282]">
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp Business</span>
                    </div>
                    <p className="text-xs text-[#E5D3C7] leading-relaxed">
                      {language === 'id'
                        ? `Format pesanan otomatis siap kirim ke kasir ${CONTACT_CHANNELS.whatsappDisplay}.`
                        : `Instant pre-filled order message to ${CONTACT_CHANNELS.whatsappDisplay}.`}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-0.5">
                      <a
                        href={getWhatsAppUrl(waMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#D9B282] underline underline-offset-4"
                      >
                        <span>{language === 'id' ? 'Chat Sekarang' : 'Chat Now'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        onClick={() => setWaModalOpen(true)}
                        className="text-xs font-semibold text-[#FAF4EE] underline underline-offset-4"
                      >
                        {language === 'id' ? 'Format Order →' : 'Compose Order →'}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#2E1216] border border-[#5E242B] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#D9B282]">
                      <Instagram className="w-4 h-4" />
                      <span>{CONTACT_CHANNELS.instagramHandle}</span>
                    </div>
                    <p className="text-xs text-[#E5D3C7] leading-relaxed">
                      {language === 'id'
                        ? 'Pantau promo harian, jadwal live acoustic, & menu edisi musiman.'
                        : 'Daily flash vouchers, weekend acoustic schedule, & seasonal drops.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-0.5">
                      <a
                        href={CONTACT_CHANNELS.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#D9B282] underline underline-offset-4"
                      >
                        <span>{language === 'id' ? 'Kunjungi IG' : 'Open IG'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        onClick={() => setIgModalOpen(true)}
                        className="text-xs font-semibold text-[#FAF4EE] underline underline-offset-4"
                      >
                        {language === 'id' ? 'Galeri Promo →' : 'Promo Gallery →'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Carousel Prev / Next Controls */}
        <button
          onClick={() => setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides)}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1D090C]/75 hover:bg-[#1D090C] text-[#FAF4EE] items-center justify-center border border-[#5E242B] transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setActiveSlide((prev) => (prev + 1) % totalSlides)}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1D090C]/75 hover:bg-[#1D090C] text-[#FAF4EE] items-center justify-center border border-[#5E242B] transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Slide Selector Strip */}
        <div className="bg-[#1B090B]/90 border-t border-[#5E242B] px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
          {slideTabs.map((label, idx) => (
            <button
              key={label}
              onClick={() => setActiveSlide(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeSlide === idx
                  ? 'bg-[#D9B282] text-[#240D10] font-semibold'
                  : 'text-[#DECBC0] hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Modal: QRIS Zoom Preview */}
      {qrisPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="bg-[#FAF4EE] dark:bg-[#220F12] text-[#2A1215] dark:text-[#F5EBE2] rounded-2xl max-w-md w-full p-6 border border-[#DAC2B3] dark:border-[#461D22] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">QRIS GoPay Merchant</h3>
              <button
                onClick={() => setQrisPreviewOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#F2E6DC] dark:hover:bg-[#311519]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-white rounded-xl p-3 border border-[#E5D3C7]">
              <img
                src={IMG.qrisMerchant}
                alt="QRIS Merchant Code AFTER HOUR NMID ID1025460744028"
                className="w-full max-h-[420px] object-contain mx-auto"
              />
            </div>
            <p className="text-xs text-center text-[#6B4649] dark:text-[#DECBC0]">
              AFTER HOUR, MAKANAN & MINUMAN · NMID: ID1025460744028 · GoPay, BCA, Mandiri, BNI, BRI & e-Wallet
            </p>
          </div>
        </div>
      )}

      {/* Modal: WhatsApp Business Quick Order */}
      {waModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="bg-[#FAF4EE] dark:bg-[#220F12] text-[#2A1215] dark:text-[#F5EBE2] rounded-2xl max-w-lg w-full p-6 border border-[#DAC2B3] dark:border-[#461D22] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">
                {language === 'id' ? 'Order Cepat via WhatsApp Business' : 'Quick Order via WhatsApp Business'}
              </h3>
              <button
                onClick={() => setWaModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#F2E6DC] dark:hover:bg-[#311519]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">{language === 'id' ? 'Nama Anda' : 'Your Name'}</label>
                <input
                  type="text"
                  value={waName}
                  onChange={(e) => setWaName(e.target.value)}
                  placeholder="Nama pemesan..."
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">{language === 'id' ? 'Pilihan Beans' : 'Beans Choice'}</label>
                <select
                  value={waBean}
                  onChange={(e) => setWaBean(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22]"
                >
                  <option value="Ruang Klasik (Free)">Ruang Klasik (Free)</option>
                  <option value="Ruang Cerita 100% Arabica (+2K)">Ruang Cerita Arabica (+2K)</option>
                  <option value="Ruang Tenang Decaf (+3K)">Ruang Tenang Decaf (+3K)</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">{language === 'id' ? 'Menu' : 'Menu Item'}</label>
                <select
                  value={waItemId}
                  onChange={(e) => setWaItemId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatIDR(p.price)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">{language === 'id' ? 'Jumlah' : 'Quantity'}</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={waQty}
                  onChange={(e) => setWaQty(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F2E6DC] dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] p-3.5 text-xs font-mono whitespace-pre-line">
              {waMessage}
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={handleCopyWa}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4D1B20] text-white text-xs font-semibold"
              >
                {copiedWa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedWa ? (language === 'id' ? 'Tersalin!' : 'Copied!') : (language === 'id' ? 'Salin Format Pesan WA' : 'Copy WA Message')}</span>
              </button>
              <a
                href={getWhatsAppUrl(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E6B43] hover:bg-[#185736] text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{language === 'id' ? `Buka WhatsApp (${CONTACT_CHANNELS.whatsappDisplay})` : 'Open WhatsApp'}</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Instagram Daily Promo Gallery */}
      {igModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="bg-[#FAF4EE] dark:bg-[#220F12] text-[#2A1215] dark:text-[#F5EBE2] rounded-2xl max-w-2xl w-full p-6 border border-[#DAC2B3] dark:border-[#461D22] space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {CONTACT_CHANNELS.instagramHandle} — Galeri Promo Harian
                </h3>
                <p className="text-xs text-[#6B4649] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Cuplikan kampanye visual & menu andalan kami' : 'Visual campaign highlights & signature menu'}
                </p>
              </div>
              <button
                onClick={() => setIgModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#F2E6DC] dark:hover:bg-[#311519]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  img: IMG.musangBarista,
                  title: 'Es Kopi Ruang 15K',
                  caption: 'Semua minuman andalan di bawah 20K setiap hari!',
                },
                {
                  img: IMG.bottles1L,
                  title: 'Botol Sharing 1L',
                  caption: 'Mulai 45K untuk stok kantor & kumpul keluarga.',
                },
                {
                  img: IMG.signatureDrinks,
                  title: 'Sea Salt & Blue Citrus',
                  caption: 'Ruang Rindu 19K & Atap Langit 17K.',
                },
              ].map((post) => (
                <div
                  key={post.title}
                  className="rounded-xl overflow-hidden bg-[#F2E6DC] dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22]"
                >
                  <img src={post.img} alt={post.title} className="w-full h-36 object-cover" />
                  <div className="p-3 space-y-1">
                    <p className="font-semibold text-xs">{post.title}</p>
                    <p className="text-[11px] text-[#6B4649] dark:text-[#DECBC0]">{post.caption}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <a
                href={CONTACT_CHANNELS.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4D1B20] hover:bg-[#65242B] text-white text-xs font-semibold transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#D9B282]" />
                <span>
                  {language === 'id'
                    ? `Kunjungi Instagram ${CONTACT_CHANNELS.instagramHandle}`
                    : `Visit ${CONTACT_CHANNELS.instagramHandle} on Instagram`}
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
