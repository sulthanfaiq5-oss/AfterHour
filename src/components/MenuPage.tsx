import React, { useMemo, useState } from 'react';
import { Coffee, Heart, Palette, Search, X } from 'lucide-react';
import { useStore, computeProductPriceAndCost } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';
import { BEAN_OPTIONS, DRINK_ADDONS } from '../data/seedData';
import { BeanOptionId, LatteArtDesign, Product, ProductCategory, SelectedVariant } from '../types';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Signature Coffee',
  'Coffee',
  'Non-Coffee',
  'Mocktail & Yakult',
  'Tea',
  'Ready to Drink 250ml',
  'Ready to Drink 1L',
  'Breakfast',
  'Main Course',
  'Snacks',
  'Desserts',
];

export const MenuPage: React.FC = () => {
  const {
    language,
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
    savedLatteDesigns,
    menuCategoryFilter,
    setMenuCategoryFilter,
    pendingPromoCode,
  } = useStore();
  const t = copy[language];

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'low-high' | 'high-low'>('default');
  const [bestSellerOnly, setBestSellerOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [variant, setVariant] = useState<SelectedVariant>({});
  const [notes, setNotes] = useState('');
  const [qty, setQty] = useState(1);
  const [selectedLatteArtId, setSelectedLatteArtId] = useState<string>('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (menuCategoryFilter !== 'All' && p.category !== menuCategoryFilter) return false;
      if (bestSellerOnly && !p.isBestSeller) return false;
      if (wishlistOnly && !wishlist.includes(p.id)) return false;
      if (q) {
        const hay = `${p.name} ${p.nameEn} ${p.descriptionId} ${p.descriptionEn} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'low-high') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'high-low') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, menuCategoryFilter, bestSellerOnly, wishlistOnly, wishlist, search, sortBy]);

  const openModal = (p: Product) => {
    setSelectedProduct(p);
    setVariant({
      temp: p.variantOptions.temps?.[0],
      sugar: p.variantOptions.sugars?.[0],
      flavorChoice: p.variantOptions.flavorChoices?.[0],
      beanId: p.supportsBeans ? 'ruang-klasik' : undefined,
      beanLabel: p.supportsBeans ? 'Ruang Klasik (Free)' : undefined,
      addOns: [],
    });
    setNotes('');
    setQty(1);
    setSelectedLatteArtId('');
  };

  const toggleAddOn = (addOnId: string) => {
    setVariant((prev) => {
      const current = prev.addOns ?? [];
      const next = current.includes(addOnId)
        ? current.filter((id) => id !== addOnId)
        : [...current, addOnId];
      return { ...prev, addOns: next };
    });
  };

  const handleConfirmAdd = () => {
    if (!selectedProduct) return;
    const { unitPrice, unitCost } = computeProductPriceAndCost(selectedProduct, variant);
    const chosenArt: LatteArtDesign | undefined = savedLatteDesigns.find(
      (d) => d.id === selectedLatteArtId
    );
    addToCart({
      type: 'product',
      productId: selectedProduct.id,
      title: language === 'id' ? selectedProduct.name : selectedProduct.nameEn,
      unitPrice,
      unitCost,
      qty,
      variant,
      notes: notes.trim() || undefined,
      latteArtDesign: chosenArt,
      image: selectedProduct.image,
    });
    setSelectedProduct(null);
    setIsCartOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3A1519] dark:text-[#FAF4EE]">
            {t.nav.menu}
          </h1>
          <p className="text-sm sm:text-base text-[#6B4649] dark:text-[#DECBC0]">
            {language === 'id'
              ? 'Semua minuman reguler di bawah 20K (Rp6.000–Rp19.000), botol 250ml & 1L Ready to Drink, dan bebas pilih biji kopi.'
              : 'All regular handcrafted drinks under 20K, 250ml & 1L Ready to Drink bottles, plus custom coffee bean selection.'}
          </p>
        </div>

        {pendingPromoCode && (
          <div className="rounded-xl bg-[#4D1B20] text-[#FAF4EE] px-4 py-2.5 text-xs flex items-center gap-3">
            <span>
              {language === 'id' ? 'Kode promo aktif siap di keranjang:' : 'Active promo ready at checkout:'}{' '}
              <strong className="font-mono text-[#D9B282]">{pendingPromoCode}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Choose Your Beans Reference Strip */}
      <div className="rounded-2xl bg-[#3A1519] text-[#FAF4EE] border border-[#5E242B] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#D9B282]">
            <Coffee className="w-4 h-4" />
            <span>
              {language === 'id'
                ? 'Choose Your Beans — Pilih Karakter Biji Kopimu'
                : 'Choose Your Beans — Custom Coffee Roast Options'}
            </span>
          </div>
          <span className="text-xs text-[#E5D3C7]">
            {language === 'id'
              ? 'Tersedia pada setiap pesanan Signature Coffee & Classic Coffee'
              : 'Available on every Signature & Classic Coffee order'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {BEAN_OPTIONS.map((bean) => (
            <div key={bean.id} className="rounded-xl bg-[#240D10]/80 border border-[#5E242B] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between font-semibold">
                <span>{bean.name}</span>
                <span className="font-mono text-[#D9B282]">
                  {bean.extraPrice === 0 ? 'FREE' : `+${formatIDR(bean.extraPrice)}`}
                </span>
              </div>
              <p className="text-[11px] text-[#DECBC0]">{bean.blendLabel}</p>
              <p className="text-[11px] text-[#E5D3C7] leading-relaxed">
                {language === 'id' ? bean.profileId : bean.profileEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Controls: Search, Sort, Quick Toggles */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7D585B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.common.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DAC2B3] dark:border-[#461D22] text-sm focus:outline-2 focus:outline-[#7C2D36]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setBestSellerOnly((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              bestSellerOnly
                ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#7C2D36] dark:border-[#7C2D36]'
                : 'border-[#DAC2B3] dark:border-[#461D22] text-[#4D1B20] dark:text-[#F0DFD0]'
            }`}
          >
            {t.common.bestSeller}
          </button>

          <button
            onClick={() => setWishlistOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              wishlistOnly
                ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#7C2D36] dark:border-[#7C2D36]'
                : 'border-[#DAC2B3] dark:border-[#461D22] text-[#4D1B20] dark:text-[#F0DFD0]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>
              {t.common.wishlistOnly} ({wishlist.length})
            </span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'low-high' | 'high-low')}
            aria-label="Sort products"
            className="px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DAC2B3] dark:border-[#461D22] text-xs font-semibold"
          >
            <option value="default">{t.common.sortDefault}</option>
            <option value="low-high">{t.common.sortLowHigh}</option>
            <option value="high-low">{t.common.sortHighLow}</option>
          </select>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setMenuCategoryFilter(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              menuCategoryFilter === cat
                ? 'bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                : 'bg-[#F4EAE1] dark:bg-[#211013] text-[#6B4649] dark:text-[#DECBC0] hover:bg-[#EBD9CC] dark:hover:bg-[#2E161A]'
            }`}
          >
            {cat === 'All' ? t.common.all : cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DAC2B3] dark:border-[#461D22] p-12 text-center space-y-3">
          <p className="text-sm text-[#6B4649] dark:text-[#DECBC0]">{t.common.empty}</p>
          <button
            onClick={() => {
              setSearch('');
              setMenuCategoryFilter('All');
              setBestSellerOnly(false);
              setWishlistOnly(false);
            }}
            className="px-4 py-2 rounded-xl bg-[#4D1B20] text-white text-xs font-semibold"
          >
            {t.common.reset}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((item) => {
            const isFav = wishlist.includes(item.id);
            return (
              <div
                key={item.id}
                className="group rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="relative aspect-square bg-[#E5D3C7] dark:bg-[#2F1519] overflow-hidden">
                    <img
                      src={item.image}
                      alt={language === 'id' ? item.name : item.nameEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <button
                      onClick={() => toggleWishlist(item.id)}
                      aria-label="Toggle wishlist"
                      className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-[#FAF4EE]/90 dark:bg-[#15090B]/90 flex items-center justify-center text-[#3A1519] dark:text-[#FAF4EE]"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current text-[#9B2C38]' : ''}`} />
                    </button>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#7D585B] dark:text-[#BFA498]">
                      <span>{item.category}</span>
                      {item.isBestSeller && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#7C2D36] dark:text-[#D9B282] font-medium">
                            {t.common.bestSeller}
                          </span>
                        </>
                      )}
                      {item.supportsBeans && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Custom Beans</span>
                        </>
                      )}
                      {!item.available && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B94A3E] font-medium">{t.common.outOfStock}</span>
                        </>
                      )}
                    </div>

                    <h3 className="font-semibold text-base text-[#2A1215] dark:text-[#FAF4EE]">
                      {language === 'id' ? item.name : item.nameEn}
                    </h3>

                    <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] leading-relaxed line-clamp-2">
                      {language === 'id' ? item.descriptionId : item.descriptionEn}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-[#E5D3C7]/80 dark:border-[#3A181D] flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono tabular-nums text-sm font-semibold text-[#4D1B20] dark:text-[#D9B282]">
                      {formatIDR(item.price)}
                    </span>
                    {item.hotPriceDelta && (
                      <span className="block text-[10px] font-mono text-[#7D585B] dark:text-[#BFA498]">
                        Hot: {formatIDR(item.price + item.hotPriceDelta)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => openModal(item)}
                    disabled={!item.available}
                    className="px-3.5 py-2 rounded-xl bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#7C2D36] dark:text-white text-xs font-semibold hover:bg-[#63242A] disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    {item.available ? t.common.addToCart : t.common.outOfStock}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Variant, Beans & Add-On Customization Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-[#FAF4EE] dark:bg-[#220F12] border border-[#DAC2B3] dark:border-[#461D22] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#7C2D36] dark:text-[#D9B282] font-medium">
                  {selectedProduct.category}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
                  {language === 'id' ? selectedProduct.name : selectedProduct.nameEn}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="p-2 rounded-xl hover:bg-[#F2E6DC] dark:hover:bg-[#311519]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Flavor Choice (e.g. Red Velvet vs Taro, Mango vs Lychee) */}
            {selectedProduct.variantOptions.flavorChoices && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#5E3A3D] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Pilihan Varian Rasa' : 'Flavor Choice'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.variantOptions.flavorChoices.map((fc) => (
                    <button
                      key={fc}
                      onClick={() => setVariant((v) => ({ ...v, flavorChoice: fc }))}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                        variant.flavorChoice === fc
                          ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                          : 'border-[#DAC2B3] dark:border-[#461D22]'
                      }`}
                    >
                      {fc}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Temperature (shows Hot discounted price if hotPriceDelta exists) */}
            {selectedProduct.variantOptions.temps && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#5E3A3D] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Penyajian' : 'Temperature'}
                </label>
                <div className="flex gap-2">
                  {selectedProduct.variantOptions.temps.map((temp) => (
                    <button
                      key={temp}
                      onClick={() => setVariant((v) => ({ ...v, temp }))}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                        variant.temp === temp
                          ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                          : 'border-[#DAC2B3] dark:border-[#461D22]'
                      }`}
                    >
                      {temp}
                      {temp === 'Hot' && selectedProduct.hotPriceDelta
                        ? ` (${formatIDR(selectedProduct.price + selectedProduct.hotPriceDelta)})`
                        : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Choose Your Beans (+Fee) */}
            {selectedProduct.supportsBeans && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#5E3A3D] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Pilih Biji Kopimu (Choose Your Beans)' : 'Choose Your Beans'}
                </label>
                <div className="space-y-2">
                  {BEAN_OPTIONS.map((bean) => {
                    const active = (variant.beanId ?? 'ruang-klasik') === bean.id;
                    return (
                      <button
                        key={bean.id}
                        type="button"
                        onClick={() =>
                          setVariant((v) => ({
                            ...v,
                            beanId: bean.id as BeanOptionId,
                            beanLabel: `${bean.name} (${bean.extraPrice === 0 ? 'Free' : `+${formatIDR(bean.extraPrice)}`})`,
                          }))
                        }
                        className={`w-full text-left p-3 rounded-xl border text-xs transition-colors ${
                          active
                            ? 'bg-[#4D1B20] text-[#FAF4EE] border-[#4D1B20] dark:bg-[#7C2D36] dark:border-[#D9B282]'
                            : 'bg-[#F4EAE1] dark:bg-[#15090B] border-[#DAC2B3] dark:border-[#461D22]'
                        }`}
                      >
                        <div className="flex justify-between font-semibold">
                          <span>{bean.name}</span>
                          <span className="font-mono">
                            {bean.extraPrice === 0 ? 'FREE' : `+${formatIDR(bean.extraPrice)}`}
                          </span>
                        </div>
                        <p className={`text-[11px] mt-0.5 ${active ? 'text-[#E5D3C7]' : 'text-[#7D585B] dark:text-[#BFA498]'}`}>
                          {bean.blendLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sugar Level */}
            {selectedProduct.variantOptions.sugars && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#5E3A3D] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Tingkat Gula' : 'Sugar Level'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.variantOptions.sugars.map((sugar) => (
                    <button
                      key={sugar}
                      onClick={() => setVariant((v) => ({ ...v, sugar }))}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                        variant.sugar === sugar
                          ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                          : 'border-[#DAC2B3] dark:border-[#461D22]'
                      }`}
                    >
                      {sugar}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Add-Ons Minuman (+Extra Shot, Oat Milk, Ice Cream / Sea Salt Cream) */}
            {selectedProduct.supportsAddOns && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#5E3A3D] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Add-On Minuman (Opsional)' : 'Drink Add-Ons (Optional)'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {DRINK_ADDONS.map((addon) => {
                    const checked = variant.addOns?.includes(addon.id) ?? false;
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddOn(addon.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                          checked
                            ? 'bg-[#7C2D36] text-white border-[#7C2D36]'
                            : 'border-[#DAC2B3] dark:border-[#461D22]'
                        }`}
                      >
                        {language === 'id' ? addon.labelId : addon.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Digital Latte Art Attachment */}
            {selectedProduct.isDrink &&
              selectedProduct.category !== 'Ready to Drink 1L' &&
              selectedProduct.category !== 'Ready to Drink 250ml' &&
              savedLatteDesigns.length > 0 && (
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#5E3A3D] dark:text-[#DECBC0]">
                    <Palette className="w-3.5 h-3.5 text-[#7C2D36] dark:text-[#D9B282]" />
                    <span>
                      {language === 'id'
                        ? 'Sertakan Desain Digital Latte Art (Opsional)'
                        : 'Attach Saved Digital Latte Art (Optional)'}
                    </span>
                  </label>
                  <select
                    value={selectedLatteArtId}
                    onChange={(e) => setSelectedLatteArtId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-xs"
                  >
                    <option value="">
                      {language === 'id' ? 'Tanpa desain latte art' : 'No latte art attached'}
                    </option>
                    {savedLatteDesigns.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.category}) — "{d.customText || d.templateId}"
                      </option>
                    ))}
                  </select>
                </div>
              )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#5E3A3D] dark:text-[#DECBC0]">
                {language === 'id' ? 'Catatan Tambahan' : 'Special Notes'}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={language === 'id' ? 'Contoh: Sedikit es / less ice' : 'Example: Less ice / extra hot'}
                className="w-full px-3 py-2 rounded-xl bg-[#F4EAE1] dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-sm"
              />
            </div>

            <div className="pt-4 border-t border-[#E5D3C7] dark:border-[#36171B] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 border border-[#DAC2B3] dark:border-[#461D22] rounded-xl px-2 py-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-lg hover:bg-[#F2E6DC] dark:hover:bg-[#311519] font-semibold"
                >
                  -
                </button>
                <span className="font-mono tabular-nums text-sm w-6 text-center">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="w-7 h-7 rounded-lg hover:bg-[#F2E6DC] dark:hover:bg-[#311519] font-semibold"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleConfirmAdd}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#4D1B20] text-white dark:bg-[#7C2D36] text-sm font-semibold font-mono tabular-nums"
              >
                {t.common.addToCart} · {formatIDR(computeProductPriceAndCost(selectedProduct, variant).unitPrice * qty)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
