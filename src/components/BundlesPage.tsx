import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';

export const BundlesPage: React.FC = () => {
  const { language, bundles, products, getBundleSavings, addToCart, setIsCartOpen } = useStore();
  const t = copy[language];

  const [periodFilter, setPeriodFilter] = useState<'All' | 'Breakfast' | 'Lunch' | 'Dinner'>('All');
  const [selectedDrinks, setSelectedDrinks] = useState<Record<string, string>>({});

  const visible = bundles.filter((b) => periodFilter === 'All' || b.period === periodFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
          {t.nav.bundles}
        </h1>
        <p className="text-sm sm:text-base text-[#5A473D] dark:text-[#CFC3B6]">
          {language === 'id'
            ? 'Paket sarapan, makan siang, dan dinner dengan harga maksimal Rp40.000. Penghematan dihitung otomatis dari harga satuan katalog aktif.'
            : 'Breakfast, lunch, and dinner bundles capped at Rp40,000. Savings are dynamically computed from live single-item catalog prices.'}
        </p>
      </div>

      {/* Period Filter */}
      <div className="flex flex-wrap gap-2">
        {(['All', 'Breakfast', 'Lunch', 'Dinner'] as const).map((period) => (
          <button
            key={period}
            onClick={() => setPeriodFilter(period)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              periodFilter === period
                ? 'bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F]'
                : 'bg-[#F4EAE1] dark:bg-[#211013] text-[#5E3A36] dark:text-[#DECAC0]'
            }`}
          >
            {period === 'All' ? t.common.all : period}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((bundle) => {
          const chosenDrinkId = selectedDrinks[bundle.id] || bundle.defaultDrinkId;
          const food = products.find((p) => p.id === bundle.foodProductId);
          const drink = products.find((p) => p.id === chosenDrinkId);
          const { normalTotal, savings } = getBundleSavings(bundle, chosenDrinkId);
          const isBundleAvailable = Boolean(bundle.available && food?.available && drink?.available);

          return (
            <div
              key={bundle.id}
              className="rounded-3xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-square bg-[#EADBD0] dark:bg-[#2D1418] overflow-hidden">
                  <img
                    src={bundle.image}
                    alt={bundle.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#7C2D36] dark:text-[#D9B282] font-medium">
                    <span>{bundle.period}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {language === 'id' ? bundle.availabilityWindowId : bundle.availabilityWindowEn}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
                    {bundle.name}
                  </h3>

                  <p className="text-xs text-[#5E3A36] dark:text-[#DECAC0] leading-relaxed">
                    {language === 'id' ? bundle.descriptionId : bundle.descriptionEn}
                  </p>

                  {/* Component breakdown */}
                  <div className="text-xs text-[#7B5D59] dark:text-[#BA9F98] pt-1 space-y-1">
                    <div className="flex justify-between">
                      <span>{food ? (language === 'id' ? food.name : food.nameEn) : '-'}</span>
                      <span className="font-mono tabular-nums">{food ? formatIDR(food.price) : '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{drink ? (language === 'id' ? drink.name : drink.nameEn) : '-'}</span>
                      <span className="font-mono tabular-nums">{drink ? formatIDR(drink.price) : '-'}</span>
                    </div>
                  </div>

                  {/* Selectable Drink */}
                  {bundle.drinkOptions.length > 1 && (
                    <div className="pt-2 space-y-1.5">
                      <label className="text-xs font-semibold text-[#4A2528] dark:text-[#EFE2D7]">
                        {language === 'id' ? 'Pilih Minuman Paket:' : 'Choose Bundle Drink:'}
                      </label>
                      <select
                        value={chosenDrinkId}
                        onChange={(e) =>
                          setSelectedDrinks((prev) => ({ ...prev, [bundle.id]: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF4EE] dark:bg-[#170B0D] border border-[#DFCBB9] dark:border-[#492227] text-xs"
                      >
                        {bundle.drinkOptions.map((dId) => {
                          const opt = products.find((p) => p.id === dId);
                          return (
                            <option key={dId} value={dId}>
                              {opt ? `${opt.name} (${formatIDR(opt.price)})` : dId}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#E6D4C6] dark:border-[#3E1B20] flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono tabular-nums text-lg font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
                    {formatIDR(bundle.bundlePrice)}
                  </div>
                  {savings > 0 ? (
                    <div className="text-xs font-mono tabular-nums text-[#7C2D36] dark:text-[#D9B282]">
                      {language === 'id' ? `Hemat ${formatIDR(savings)}` : `Save ${formatIDR(savings)}`} ({formatIDR(normalTotal)})
                    </div>
                  ) : (
                    <div className="text-[11px] text-[#7B5D59] dark:text-[#BA9F98]">
                      {language === 'id' ? `Harga satuan ${formatIDR(normalTotal)}` : `Regular sum ${formatIDR(normalTotal)}`}
                    </div>
                  )}
                </div>

                <button
                  disabled={!isBundleAvailable}
                  onClick={() => {
                    addToCart({
                      type: 'bundle',
                      bundleId: bundle.id,
                      title: `${bundle.name} (${food?.name ?? ''} + ${drink?.name ?? ''})`,
                      unitPrice: bundle.bundlePrice,
                      unitCost: (food?.cost ?? 0) + (drink?.cost ?? 0),
                      qty: 1,
                      variant: { selectedDrinkId: chosenDrinkId },
                      image: bundle.image,
                    });
                    setIsCartOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F] text-xs font-semibold hover:bg-[#66232A] disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  {isBundleAvailable
                    ? language === 'id'
                      ? 'Pesan Paket'
                      : 'Order Bundle'
                    : t.common.outOfStock}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
