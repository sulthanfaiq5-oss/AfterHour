import React, { useState } from 'react';
import { Menu, Moon, ShoppingBag, Sun, X, ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy } from '../data/i18n';
import { PageId } from '../types';
import { Logo } from './Logo';

export const Navbar: React.FC = () => {
  const {
    language,
    setLanguage,
    theme,
    toggleTheme,
    povMode,
    setPovMode,
    currentPage,
    navigate,
    setMenuCategoryFilter,
    cart,
    setIsCartOpen,
  } = useStore();
  const t = copy[language];
  const [drawerOpen, setDrawerOpen] = useState(false);

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);

  const go = (page: PageId) => {
    if (page === 'menu') setMenuCategoryFilter('All');
    navigate(page);
    setDrawerOpen(false);
  };

  const customerPages: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'menu', label: t.nav.menu },
    { id: 'bundles', label: t.nav.bundles },
    { id: 'mood-maker', label: t.nav.moodMaker },
    { id: 'latte-art', label: t.nav.latteArt },
    { id: 'event-art', label: t.nav.eventArt },
    { id: 'loyalty', label: t.nav.loyalty },
    { id: 'about', label: t.nav.about },
    { id: 'sustainability', label: t.nav.sustainability },
    { id: 'contact', label: t.nav.contact },
  ];

  const businessPages: { id: PageId; label: string }[] = [
    { id: 'business-insights', label: t.nav.insights },
    { id: 'admin', label: t.nav.admin },
    { id: 'accounting', label: t.nav.accounting },
    { id: 'business-finance', label: t.nav.businessFinance },
    { id: 'personal-finance', label: t.nav.personalFinance },
  ];

  const isExperienceActive = ['mood-maker', 'latte-art', 'event-art', 'loyalty'].includes(currentPage);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-[#FAF4EE]/95 dark:bg-[#15090B]/95 backdrop-blur-md border-b border-[#E5D3C7] dark:border-[#36171B]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => go('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#7C2D36] rounded-md"
          >
            <Logo className="w-8 h-8 shrink-0" />
            <span className="font-display text-lg font-semibold tracking-tight text-[#3A1519] dark:text-[#FAF4EE] whitespace-nowrap shrink-0">
              AFTER HOUR
            </span>
          </button>

          {/* Zone 2: 5 concise single-line nav links tailored to active POV */}
          {povMode === 'buyer' ? (
            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#6B4649] dark:text-[#D9C2B6]">
              <button
                onClick={() => go('home')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'home'
                    ? 'border-[#5E2329] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.home}
              </button>
              <button
                onClick={() => go('menu')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'menu'
                    ? 'border-[#5E2329] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.menu}
              </button>
              <button
                onClick={() => go('bundles')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'bundles'
                    ? 'border-[#5E2329] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.bundles}
              </button>
              <button
                onClick={() => go('mood-maker')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isExperienceActive
                    ? 'border-[#7C2D36] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.studios}
              </button>
              <button
                onClick={() => go('about')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'about' || currentPage === 'sustainability'
                    ? 'border-[#7C2D36] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.about}
              </button>
            </nav>
          ) : (
            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#6B4649] dark:text-[#D9C2B6]">
              <button
                onClick={() => go('admin')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'admin'
                    ? 'border-[#7C2D36] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.admin}
              </button>
              <button
                onClick={() => go('accounting')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'accounting'
                    ? 'border-[#7C2D36] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.accounting}
              </button>
              <button
                onClick={() => go('business-finance')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'business-finance'
                    ? 'border-[#7C2D36] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.businessFinance}
              </button>
              <button
                onClick={() => go('business-insights')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'business-insights'
                    ? 'border-[#7C2D36] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.insights}
              </button>
              <button
                onClick={() => go('personal-finance')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  currentPage === 'personal-finance'
                    ? 'border-[#7C2D36] dark:border-[#D9B282] text-[#3A1519] dark:text-[#FAF4EE]'
                    : 'border-transparent hover:text-[#3A1519] dark:hover:text-[#FAF4EE]'
                }`}
              >
                {t.nav.personalFinance}
              </button>
            </nav>
          )}

          {/* Zone 3: Language ID|EN + Theme + Cart + Drawer */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              className="flex items-center border border-[#DAC2B3] dark:border-[#461D22] rounded-xl overflow-hidden text-xs font-semibold"
              role="group"
              aria-label="Language switch"
            >
              <button
                onClick={() => setLanguage('id')}
                className={`px-2.5 py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  language === 'id'
                    ? 'bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                    : 'text-[#6B4649] dark:text-[#D9C2B6] hover:bg-[#F2E6DC] dark:hover:bg-[#271114]'
                }`}
              >
                ID
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  language === 'en'
                    ? 'bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                    : 'text-[#6B4649] dark:text-[#D9C2B6] hover:bg-[#F2E6DC] dark:hover:bg-[#271114]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] text-[#4D1B20] dark:text-[#F0DFD0] hover:bg-[#F2E6DC] dark:hover:bg-[#271114] transition-colors shrink-0"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#7C2D36] dark:text-white text-xs sm:text-sm font-medium hover:bg-[#63242A] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>{t.nav.orderBag}</span>
              <span className="font-mono tabular-nums px-1.5 py-0.5 rounded bg-white/15 text-xs">
                {totalItems}
              </span>
            </button>

            <button
              onClick={() => setDrawerOpen(true)}
              aria-label={t.nav.allPages}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] text-xs font-medium text-[#3A1519] dark:text-[#FAF4EE] hover:bg-[#F2E6DC] dark:hover:bg-[#271114] transition-colors whitespace-nowrap shrink-0"
            >
              <Menu className="w-4 h-4" />
              <span className="hidden md:inline">{t.nav.allPages}</span>
              <ChevronDown className="w-3.5 h-3.5 hidden md:inline" />
            </button>
          </div>
        </div>
      </header>

      {/* Sub-navigation drawer for all 15 pages */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FAF4EE] dark:bg-[#190B0D] h-full overflow-y-auto border-l border-[#E5D3C7] dark:border-[#36171B] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E5D3C7] dark:border-[#36171B]">
                <div className="flex items-center gap-2.5">
                  <Logo className="w-7 h-7" />
                  <span className="font-display font-semibold text-base text-[#3A1519] dark:text-[#FAF4EE]">
                    AFTER HOUR
                  </span>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  aria-label={t.common.close}
                  className="p-2 rounded-xl hover:bg-[#F2E6DC] dark:hover:bg-[#271114]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setPovMode('buyer');
                      setDrawerOpen(false);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                      povMode === 'buyer'
                        ? 'bg-[#4D1B20] text-white border-[#4D1B20] dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                        : 'border-[#DAC2B3] dark:border-[#461D22]'
                    }`}
                  >
                    {language === 'id' ? 'POV Pembeli' : 'Buyer POV'}
                  </button>
                  <button
                    onClick={() => {
                      setPovMode('seller');
                      setDrawerOpen(false);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                      povMode === 'seller'
                        ? 'bg-[#7C2D36] text-white border-[#7C2D36]'
                        : 'border-[#DAC2B3] dark:border-[#461D22]'
                    }`}
                  >
                    {language === 'id' ? 'POV Penjual' : 'Seller POV'}
                  </button>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#7D585B] dark:text-[#BFA498] mb-3">
                    {language === 'id' ? 'POV Pembeli (Pelanggan)' : 'Buyer POV (Customer Experience)'}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {customerPages.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => go(p.id)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          currentPage === p.id
                            ? 'bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#7C2D36] dark:text-white'
                            : 'text-[#3A1519] dark:text-[#F0DFD0] hover:bg-[#F2E6DC] dark:hover:bg-[#271114]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5D3C7] dark:border-[#36171B]">
                  <p className="text-xs font-medium text-[#7D585B] dark:text-[#BFA498] mb-3">
                    {language === 'id' ? 'POV Penjual (Admin, Akuntansi & Bisnis)' : 'Seller POV (Admin, Accounting & Insights)'}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {businessPages.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => go(p.id)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          currentPage === p.id
                            ? 'bg-[#7C2D36] text-white'
                            : 'text-[#3A1519] dark:text-[#F0DFD0] hover:bg-[#F2E6DC] dark:hover:bg-[#271114]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#E5D3C7] dark:border-[#36171B] flex items-center justify-between">
              <button
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] text-xs font-medium"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span>{theme === 'light' ? 'Dark Maroon Mode' : 'Warm Cream Mode'}</span>
              </button>
              <span className="text-xs text-[#7D585B] dark:text-[#BFA498]">
                {t.common.prototypeTag}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
