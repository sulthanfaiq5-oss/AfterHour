import React from 'react';
import { ArrowRight, Coffee, Sparkles, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';
import { BEAN_OPTIONS, IMG } from '../data/seedData';
import { HeroAdsCarousel } from './HeroAdsCarousel';

export const HomePage: React.FC = () => {
  const {
    language,
    navigate,
    setMenuCategoryFilter,
    products,
    bundles,
    getBundleSavings,
    addToCart,
    setIsCartOpen,
    reviews,
  } = useStore();
  const t = copy[language];

  const signatureDrinks = products.filter(
    (p) => p.isBestSeller && p.isDrink && p.category !== 'Ready to Drink 1L' && p.category !== 'Ready to Drink 250ml'
  ).slice(0, 4);

  const bottleHighlights = products.filter((p) => p.category === 'Ready to Drink 1L').slice(0, 4);

  const featuredBundles = [
    bundles.find((b) => b.id === 'morning-start'),
    bundles.find((b) => b.id === 'lunch-saver'),
    bundles.find((b) => b.id === 'dinner-comfort'),
  ].filter(Boolean);

  return (
    <div className="space-y-16 pb-10">
      {/* 5-Slide Poster Ads Carousel + Running Text */}
      <HeroAdsCarousel />

      {/* Section 1: Signature Drinks — All Under 20K */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3A1519] dark:text-[#FAF4EE]">
              {t.sections.signatureCoffee}
            </h2>
            <p className="text-sm sm:text-base text-[#6B4649] dark:text-[#DECBC0]">
              {t.sections.signatureSub}
            </p>
          </div>
          <button
            onClick={() => {
              setMenuCategoryFilter('Signature Coffee');
              navigate('menu');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E2329] dark:text-[#D9B282] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.sections.viewAllMenu}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {signatureDrinks.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <div className="aspect-square bg-[#E5D3C7] dark:bg-[#2F1519] overflow-hidden">
                  <img
                    src={item.image}
                    alt={language === 'id' ? item.name : item.nameEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#7D585B] dark:text-[#BFA498]">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#7C2D36] dark:text-[#D9B282] font-medium">{t.common.bestSeller}</span>
                  </div>
                  <h3 className="font-semibold text-base text-[#2A1215] dark:text-[#FAF4EE]">
                    {language === 'id' ? item.name : item.nameEn}
                  </h3>
                  <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] line-clamp-2 leading-relaxed">
                    {language === 'id' ? item.descriptionId : item.descriptionEn}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4 pt-3 flex items-center justify-between border-t border-[#E5D3C7]/80 dark:border-[#3A181D]">
                <span className="font-mono tabular-nums text-sm font-semibold text-[#4D1B20] dark:text-[#D9B282]">
                  {formatIDR(item.price)}
                </span>
                <button
                  onClick={() => {
                    addToCart({
                      type: 'product',
                      productId: item.id,
                      title: language === 'id' ? item.name : item.nameEn,
                      unitPrice: item.price,
                      unitCost: item.cost,
                      qty: 1,
                      variant: {
                        temp: item.variantOptions.temps?.[0] ?? 'Iced',
                        sugar: 'Normal Sugar',
                        beanId: item.supportsBeans ? 'ruang-klasik' : undefined,
                        beanLabel: item.supportsBeans ? 'Ruang Klasik (Free)' : undefined,
                      },
                      image: item.image,
                    });
                    setIsCartOpen(true);
                  }}
                  disabled={!item.available}
                  className="px-3.5 py-2 rounded-xl bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#7C2D36] dark:text-white text-xs font-medium hover:bg-[#63242A] disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  {item.available ? t.common.addToCart : t.common.outOfStock}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Ready to Drink (Botol 1 Liter & 250ml) + Choose Your Beans Interactive Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Ready to Drink 1L Showcase */}
        <div className="lg:col-span-7 rounded-3xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
              READY TO DRINK · 250ML & 1 LITER
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3A1519] dark:text-[#FAF4EE]">
              {t.sections.readyToDrink}
            </h2>
            <p className="text-sm text-[#6B4649] dark:text-[#DECBC0]">
              {t.sections.readyToDrinkSub}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bottleHighlights.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl bg-[#FAF4EE] dark:bg-[#15090B] border border-[#E5D3C7] dark:border-[#36171B] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#2A1215] dark:text-[#FAF4EE] truncate">{b.name}</p>
                  <p className="font-mono tabular-nums text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282] mt-0.5">
                    {formatIDR(b.price)}
                  </p>
                </div>
                <button
                  onClick={() => {
                    addToCart({
                      type: 'product',
                      productId: b.id,
                      title: b.name,
                      unitPrice: b.price,
                      unitCost: b.cost,
                      qty: 1,
                      image: b.image,
                    });
                    setIsCartOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#4D1B20] text-white dark:bg-[#7C2D36] text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  + Cart
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                setMenuCategoryFilter('Ready to Drink 1L');
                navigate('menu');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#1F0B0D] text-xs font-semibold"
            >
              {language === 'id' ? 'Lihat Semua Botol 1L' : 'Browse All 1L Bottles'}
            </button>
            <button
              onClick={() => {
                setMenuCategoryFilter('Ready to Drink 250ml');
                navigate('menu');
              }}
              className="px-4 py-2.5 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] text-xs font-semibold"
            >
              {language === 'id' ? 'Botol 250ml (Under 20K)' : '250ml Bottles (Under 20K)'}
            </button>
          </div>
        </div>

        {/* Right: Choose Your Beans Custom Card */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#341216] to-[#1E0A0D] text-[#FAF4EE] border border-[#5E242B] p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#D9B282]">
              <Coffee className="w-4 h-4" />
              <span>CHOOSE YOUR BEANS</span>
            </div>
            <h2 className="font-display text-2xl font-semibold">
              {t.sections.chooseBeans}
            </h2>
            <p className="text-xs text-[#DECBC0] leading-relaxed">
              {t.sections.chooseBeansSub}
            </p>
          </div>

          <div className="space-y-3">
            {BEAN_OPTIONS.map((bean) => (
              <div
                key={bean.id}
                className="rounded-2xl bg-[#1D090C]/70 border border-[#5E242B] p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#FAF4EE]">{bean.name}</span>
                  <span className="font-mono text-[#D9B282]">
                    {bean.extraPrice === 0 ? 'FREE / Default' : `+${formatIDR(bean.extraPrice)}`}
                  </span>
                </div>
                <p className="text-[11px] text-[#E5D3C7]">
                  {language === 'id' ? bean.profileId : bean.profileEn}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              setMenuCategoryFilter('Signature Coffee');
              navigate('menu');
            }}
            className="w-full py-2.5 rounded-xl bg-[#D9B282] text-[#240D10] text-xs font-semibold hover:bg-[#E7C79E] transition-colors"
          >
            {language === 'id' ? 'Racik Kopimu di Menu →' : 'Customize Beans on Menu →'}
          </button>
        </div>
      </section>

      {/* Section 3: Meals for Every Moment */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3A1519] dark:text-[#FAF4EE]">
              {t.sections.mealsMoment}
            </h2>
            <p className="text-sm sm:text-base text-[#6B4649] dark:text-[#DECBC0]">
              {t.sections.mealsSub}
            </p>
          </div>
          <button
            onClick={() => navigate('bundles')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E2329] dark:text-[#D9B282] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>{t.sections.viewBundles}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredBundles.map((bundle) => {
            if (!bundle) return null;
            const { normalTotal, savings } = getBundleSavings(bundle);
            const drink = products.find((p) => p.id === bundle.defaultDrinkId);
            const food = products.find((p) => p.id === bundle.foodProductId);
            return (
              <div
                key={bundle.id}
                className="rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-square bg-[#E5D3C7] dark:bg-[#2F1519] overflow-hidden">
                    <img
                      src={bundle.image}
                      alt={bundle.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-[#7C2D36] dark:text-[#D9B282] font-medium">
                      <span>{bundle.period}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {language === 'id' ? bundle.availabilityWindowId : bundle.availabilityWindowEn}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg text-[#2A1215] dark:text-[#FAF4EE]">
                      {bundle.name}
                    </h3>
                    <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] leading-relaxed">
                      {language === 'id' ? bundle.descriptionId : bundle.descriptionEn}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-[#E5D3C7]/80 dark:border-[#3A181D] flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono tabular-nums text-base font-semibold text-[#4D1B20] dark:text-[#D9B282]">
                      {formatIDR(bundle.bundlePrice)}
                    </div>
                    {savings > 0 && (
                      <div className="text-[11px] font-mono tabular-nums text-[#7C2D36] dark:text-[#E6C39A]">
                        {language === 'id' ? `Hemat ${formatIDR(savings)}` : `Save ${formatIDR(savings)}`} ({formatIDR(normalTotal)})
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      addToCart({
                        type: 'bundle',
                        bundleId: bundle.id,
                        title: `${bundle.name} (${drink?.name ?? ''})`,
                        unitPrice: bundle.bundlePrice,
                        unitCost: (food?.cost ?? 0) + (drink?.cost ?? 0),
                        qty: 1,
                        variant: { selectedDrinkId: bundle.defaultDrinkId },
                        image: bundle.image,
                      });
                      setIsCartOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#7C2D36] dark:text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    {language === 'id' ? 'Pesan Paket' : 'Order Bundle'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: Interactive Experiences + Space & Community */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
              <Sparkles className="w-4 h-4" />
              <span>{language === 'id' ? 'Pengalaman Digital Interaktif' : 'Interactive Digital Concierge'}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3A1519] dark:text-[#FAF4EE]">
              {t.sections.findMood}
            </h2>
            <p className="text-sm text-[#6B4649] dark:text-[#DECBC0] leading-relaxed">
              {t.sections.findMoodSub}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('mood-maker')}
              className="px-5 py-2.5 rounded-xl bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#D9B282] dark:text-[#1F0B0D] text-sm font-semibold whitespace-nowrap shrink-0"
            >
              {t.sections.launchMoodMaker}
            </button>
            <button
              onClick={() => navigate('latte-art')}
              className="px-4 py-2.5 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] text-sm font-medium text-[#3A1519] dark:text-[#FAF4EE] whitespace-nowrap shrink-0"
            >
              {t.nav.latteArt}
            </button>
            <button
              onClick={() => navigate('event-art')}
              className="px-4 py-2.5 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] text-sm font-medium text-[#3A1519] dark:text-[#FAF4EE] whitespace-nowrap shrink-0"
            >
              {t.nav.eventArt}
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-[#2B0F13] text-[#FAF4EE] border border-[#5E242B] p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-[#D9B282]">
              Member · Silver · Gold
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#FAF4EE]">
              {t.sections.rewards}
            </h2>
            <p className="text-sm text-[#DECBC0] leading-relaxed">
              {t.sections.rewardsSub}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={() => navigate('loyalty')}
              className="px-5 py-2.5 rounded-xl bg-[#D9B282] text-[#240D10] text-sm font-semibold hover:bg-[#E7C79E] transition-colors whitespace-nowrap shrink-0"
            >
              {t.sections.openRewards}
            </button>
            <span className="text-xs text-[#E5D3C7]">
              {language === 'id' ? 'Aturan simulasi: Rp10.000 = 1 poin' : 'Simulated rule: Rp10,000 = 1 point'}
            </span>
          </div>
        </div>
      </section>

      {/* Section 4b: Dago, Bandung Semi-Outdoor Space Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
              {language === 'id' ? 'DAGO ATAS · BANDUNG · SEMI-OUTDOOR' : 'DAGO HILLS · BANDUNG · SEMI-OUTDOOR'}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3A1519] dark:text-[#FAF4EE]">
              {t.sections.spaceWork}
            </h2>
            <p className="text-sm sm:text-base text-[#6B4649] dark:text-[#DECBC0]">
              {language === 'id'
                ? 'Suasana sejuk khas Dago Bandung dengan konsep semi-outdoor terbuka ke hutan pinus—nyaman untuk nongkrong bareng teman, WFC produktif, maupun nugas santai.'
                : 'Cool highland vibes inspired by Dago, Bandung—an airy semi-outdoor pavilion opening to pine trees, built for hanging out, focused WFC, and quiet study sessions.'}
            </p>
          </div>
          <button
            onClick={() => navigate('contact')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E2329] dark:text-[#D9B282] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>{language === 'id' ? 'Reservasi Meja' : 'Reserve a Table'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <figure className="lg:col-span-7 group rounded-3xl overflow-hidden bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] flex flex-col">
            <div className="aspect-[16/9] overflow-hidden bg-[#2D1418]">
              <img
                src={IMG.dagoExterior}
                alt={language === 'id' ? 'Paviliun semi-outdoor AFTER HOUR di perbukitan pinus Dago Bandung' : 'AFTER HOUR semi-outdoor pavilion in Dago Bandung pine hills'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
              />
            </div>
            <figcaption className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-base text-[#2A1215] dark:text-[#FAF4EE]">
                  {language === 'id' ? 'Dek Kayu Semi-Outdoor — Dago Atas' : 'Semi-Outdoor Timber Deck — Dago Hills'}
                </h3>
                <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] mt-0.5">
                  {language === 'id'
                    ? 'Angin sejuk pegunungan, deretan pohon pinus, dan cahaya sore hangat untuk melepas penat.'
                    : 'Crisp highland breeze, pine trees, and golden-hour warmth right off the deck.'}
                </p>
              </div>
              <span className="text-xs font-mono text-[#7C2D36] dark:text-[#D9B282] whitespace-nowrap shrink-0">
                07.00 – 22.00 WIB
              </span>
            </figcaption>
          </figure>

          <figure className="lg:col-span-5 group rounded-3xl overflow-hidden bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] flex flex-col">
            <div className="aspect-[16/9] lg:aspect-auto lg:flex-1 min-h-[240px] overflow-hidden bg-[#2D1418]">
              <img
                src={IMG.dagoNongkrong}
                alt={language === 'id' ? 'Area courtyard semi-outdoor untuk nongkrong sore dan malam di Dago Bandung' : 'Semi-outdoor courtyard hangout area at dusk in Dago Bandung'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
              />
            </div>
            <figcaption className="p-5">
              <h3 className="font-semibold text-base text-[#2A1215] dark:text-[#FAF4EE]">
                {language === 'id' ? 'Courtyard Nongkrong Sore–Malam' : 'Twilight Courtyard Hangout'}
              </h3>
              <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] mt-0.5">
                {language === 'id'
                  ? 'Lampu string hangat dan meja lesehan santai untuk ngobrol ramai-ramai sambil menikmati sharing platter.'
                  : 'Warm string lights and relaxed garden seating made for catching up over coffee and platters.'}
              </p>
            </figcaption>
          </figure>

          <figure className="lg:col-span-6 group rounded-3xl overflow-hidden bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] flex flex-col">
            <div className="aspect-[16/9] overflow-hidden bg-[#2D1418]">
              <img
                src={IMG.dagoWfc}
                alt={language === 'id' ? 'Teras kayu WFC dengan colokan dan pemandangan hutan pinus Dago Bandung' : 'WFC wooden terrace with power outlets overlooking Dago Bandung hills'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
              />
            </div>
            <figcaption className="p-5">
              <h3 className="font-semibold text-base text-[#2A1215] dark:text-[#FAF4EE]">
                {language === 'id' ? 'Teras WFC Produktif' : 'Productive WFC Terrace'}
              </h3>
              <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] mt-0.5">
                {language === 'id'
                  ? 'Meja kayu panjang dilengkapi stopkontak di setiap sisi, kursi empuk, dan pemandangan lembah hijau.'
                  : 'Long teak communal table with built-in power outlets, cushioned seating, and lush valley views.'}
              </p>
            </figcaption>
          </figure>

          <figure className="lg:col-span-6 group rounded-3xl overflow-hidden bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] flex flex-col">
            <div className="aspect-[16/9] overflow-hidden bg-[#2D1418]">
              <img
                src={IMG.dagoNugas}
                alt={language === 'id' ? 'Sudut nugas tenang menghadap taman berkabut Dago Bandung' : 'Quiet study corner opening to misty Dago Bandung garden'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
              />
            </div>
            <figcaption className="p-5">
              <h3 className="font-semibold text-base text-[#2A1215] dark:text-[#FAF4EE]">
                {language === 'id' ? 'Sudut Nugas & Fokus' : 'Quiet Study & Focus Nook'}
              </h3>
              <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] mt-0.5">
                {language === 'id'
                  ? 'Pintu kaca lipat menghadap taman pakis berkabut—suasana tenang untuk skripsi, coding, atau membaca.'
                  : 'Folding glass doors opening straight to misty ferns—ideal for studying, coding, or deep reading.'}
              </p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Customer Reviews (Demo Data) + Team Link */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-[#3A1519] dark:text-[#FAF4EE]">
            {t.sections.reviewsTitle}
          </h2>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <button
              onClick={() => navigate('about')}
              className="text-[#5E2329] dark:text-[#D9B282] underline underline-offset-4"
            >
              {language === 'id' ? 'Kenali Tim AFTER HOUR' : 'Meet Our Leadership Team'}
            </button>
            <button
              onClick={() => navigate('contact')}
              className="text-[#7C2D36] dark:text-[#E6C39A] underline underline-offset-4"
            >
              {language === 'id' ? 'Tulis Ulasan / Reservasi' : 'Leave Review / Reserve Table'}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] p-5 space-y-3"
            >
              <div className="flex items-center justify-between text-xs text-[#7D585B] dark:text-[#BFA498]">
                <span className="flex items-center gap-1 text-[#4D1B20] dark:text-[#D9B282]">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="font-mono tabular-nums">{rev.rating}/5</span>
                </span>
                <span>{rev.itemName}</span>
              </div>
              <p className="text-sm text-[#3A1519] dark:text-[#F0DFD0] leading-relaxed">
                “{rev.comment}”
              </p>
              <p className="text-xs font-medium text-[#7D585B] dark:text-[#BFA498]">{rev.author}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
