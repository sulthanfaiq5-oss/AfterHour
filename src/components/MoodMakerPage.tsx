import React, { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';

interface MoodResultItem {
  productId: string;
  reason: string;
}

export const MoodMakerPage: React.FC = () => {
  const { language, products, addToCart, setIsCartOpen } = useStore();
  const t = copy[language];

  const [mood, setMood] = useState('focus');
  const [purpose, setPurpose] = useState('study');
  const [beveragePref, setBeveragePref] = useState<'coffee' | 'non-coffee' | 'any'>('any');
  const [flavorPref, setFlavorPref] = useState<'sweet' | 'creamy' | 'bitter' | 'fruity'>('creamy');
  const [tempPref, setTempPref] = useState<'Hot' | 'Iced' | 'any'>('Iced');
  const [budget, setBudget] = useState(28000);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fallbackNotice, setFallbackNotice] = useState('');
  const [engineMode, setEngineMode] = useState<'ai' | 'rule-based' | null>(null);
  const [results, setResults] = useState<MoodResultItem[] | null>(null);

  const buildLocalRecommendations = (): MoodResultItem[] => {
    const eligible = products.filter((item) => {
      if (!item.available || !item.isDrink) return false;
      if (item.price > budget) return false;
      const isCoffee = item.category === 'Coffee' || item.category === 'Signature Coffee';
      if (beveragePref === 'coffee' && !isCoffee) return false;
      if (beveragePref === 'non-coffee' && isCoffee) return false;
      const temps = item.variantOptions.temps ?? [];
      if (tempPref !== 'any' && temps.length > 0 && !temps.includes(tempPref)) return false;
      return true;
    });

    const pool =
      eligible.length > 0
        ? eligible
        : products.filter((item) => item.available && item.isDrink && item.price <= Math.max(budget, 28000));

    const scored = pool.map((item) => {
      let score = 0;
      if (item.flavorTags.includes(flavorPref)) score += 4;
      if (item.moodTags.includes(mood as (typeof item.moodTags)[number])) score += 3;
      if (purpose === 'study' || purpose === 'work') {
        if (item.moodTags.includes('focus')) score += 2;
      } else if (purpose === 'relax') {
        if (item.moodTags.includes('chill') || item.moodTags.includes('comfort')) score += 2;
      } else if (purpose === 'meal') {
        if (item.flavorTags.includes('fruity') || item.category === 'Tea') score += 2;
      }
      return { item, score };
    });

    scored.sort((a, b) => b.score - a.score || a.item.price - b.item.price);
    const top = scored.slice(0, 3);
    const tempNote =
      tempPref === 'any'
        ? ''
        : tempPref === 'Hot'
        ? language === 'id'
          ? 'hangat'
          : 'warm'
        : language === 'id'
        ? 'dingin'
        : 'iced';

    return top.map(({ item }) => ({
      productId: item.id,
      reason:
        language === 'id'
          ? `Cocok untuk suasana ${mood} dan aktivitas ${purpose}: menghadirkan karakter rasa ${flavorPref}${tempNote ? ` (${tempNote})` : ''} dalam batas budget ${formatIDR(budget)}.`
          : `Matched for a ${mood} mood during ${purpose}: brings a ${flavorPref}${tempNote ? ` (${tempNote})` : ''} profile within your ${formatIDR(budget)} budget.`,
    }));
  };

  const runLocalMatcher = (notice?: string) => {
    setError('');
    setFallbackNotice(notice || '');
    setEngineMode('rule-based');
    setResults(buildLocalRecommendations());
  };

  const handleFindMood = async () => {
    setLoading(true);
    setError('');
    setFallbackNotice('');
    try {
      const payload = {
        mood,
        purpose,
        beveragePref,
        flavorPref,
        tempPref,
        budget,
        language,
        catalog: products
          .filter((p) => p.isDrink && p.available)
          .map((p) => ({
            id: p.id,
            name: language === 'id' ? p.name : p.nameEn,
            category: p.category,
            price: p.price,
            flavorTags: p.flavorTags,
            moodTags: p.moodTags,
            available: p.available,
            isDrink: p.isDrink,
            temps: p.variantOptions.temps ?? [],
          })),
      };

      const res = await fetch('/api/mood-maker', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');

      if (res.redirected && res.url.includes('cookie_check')) {
        runLocalMatcher(
          language === 'id'
            ? 'Sesi cookie browser belum terverifikasi untuk memanggil server AI (coba muat ulang halaman atau buka di tab baru dengan cookie aktif). Sementara itu, menampilkan hasil Pencocok Menu Lokal.'
            : 'Browser session cookies are not yet verified for the AI server (try refreshing or opening in a new tab with cookies enabled). Showing Local Menu Matcher results for now.'
        );
        return;
      }

      // Published static hosts return index.html (text/html) for /api/* routes —
      // show Local Menu Matcher immediately with an honest non-AI notice.
      if (!isJson || res.status === 404) {
        runLocalMatcher(
          language === 'id'
            ? 'Server AI tidak aktif di link ini (biasanya karena mode publish statis tanpa backend). Menampilkan hasil Pencocok Menu Lokal (tanpa AI).'
            : 'AI server is not active at this URL (usually static publish without backend). Showing Local Menu Matcher results (non-AI).'
        );
        return;
      }

      const data = (await res.json()) as {
        mode?: 'ai' | 'rule-based';
        recommendations?: MoodResultItem[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(
          data.error ||
            (language === 'id'
              ? `Permintaan gagal (status ${res.status}). Silakan coba lagi.`
              : `Request failed (status ${res.status}). Please try again.`)
        );
      }

      if (!Array.isArray(data.recommendations) || data.recommendations.length === 0) {
        throw new Error(
          language === 'id'
            ? 'AI tidak mengembalikan rekomendasi yang cocok. Coba ubah preferensi atau gunakan Pencocok Menu Lokal.'
            : 'AI returned no matching recommendations. Try adjusting filters or use Local Menu Matcher.'
        );
      }

      setEngineMode(data.mode === 'ai' ? 'ai' : 'rule-based');
      setResults(data.recommendations);
    } catch (err) {
      const msg =
        err instanceof Error && err.message && err.message !== 'Failed to fetch'
          ? err.message
          : language === 'id'
          ? 'Gagal terhubung ke server rekomendasi AI. Periksa koneksi atau gunakan Pencocok Menu Lokal.'
          : 'Unable to reach the AI recommendation server. Check your connection or use Local Menu Matcher.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const resetMood = () => {
    setResults(null);
    setEngineMode(null);
    setError('');
    setFallbackNotice('');
  };

  const moodOptions = [
    { id: 'focus', labelId: 'Butuh Fokus & Tenang', labelEn: 'Need Focus & Clarity' },
    { id: 'chill', labelId: 'Santai & Ringan', labelEn: 'Calm & Unhurried' },
    { id: 'energized', labelId: 'Butuh Dorongan Energi', labelEn: 'Need an Energy Lift' },
    { id: 'comfort', labelId: 'Butuh Rasa Nyaman', labelEn: 'Seeking Warm Comfort' },
    { id: 'celebrate', labelId: 'Merayakan Momen', labelEn: 'Celebrating a Moment' },
  ];

  const purposeOptions = [
    { id: 'study', labelId: 'Belajar / Nugas', labelEn: 'Studying' },
    { id: 'work', labelId: 'Bekerja / Meeting', labelEn: 'Working / Meetings' },
    { id: 'relax', labelId: 'Bersantai / Ngobrol', labelEn: 'Relaxing / Catch-up' },
    { id: 'meal', labelId: 'Menemani Makan', labelEn: 'Pairing with a Meal' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-[#5F7464] dark:text-[#96B39C]">
          Mood Maker — Find Your Coffee Mood
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
          {t.sections.findMood}
        </h1>
        <p className="text-sm sm:text-base text-[#5A473D] dark:text-[#CFC3B6]">
          {language === 'id'
            ? 'Ceritakan suasana hati, aktivitas, preferensi rasa, suhu, dan budget kamu. Kami rekomendasikan hingga 3 minuman yang tersedia hari ini.'
            : 'Share your current mood, activity, flavor, temperature, and budget to receive up to 3 tailored drink picks from today’s available menu.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 6-Question Form */}
        <div className="lg:col-span-6 rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-6">
          {/* Q1 Mood */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#231812] dark:text-[#FAF7F2]">
              1. {language === 'id' ? 'Bagaimana mood kamu saat ini?' : 'How is your mood right now?'}
            </label>
            <div className="flex flex-wrap gap-2">
              {moodOptions.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMood(m.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    mood === m.id
                      ? 'bg-[#2C1E16] text-white border-[#2C1E16] dark:bg-[#5F7464] dark:border-[#5F7464]'
                      : 'bg-[#FAF7F2] dark:bg-[#140F0C] border-[#D8CBB8] dark:border-[#382B23]'
                  }`}
                >
                  {language === 'id' ? m.labelId : m.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Q2 Purpose */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#231812] dark:text-[#FAF7F2]">
              2. {language === 'id' ? 'Apa tujuan aktivitasmu?' : 'What is your main activity?'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {purposeOptions.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPurpose(p.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border text-left ${
                    purpose === p.id
                      ? 'bg-[#2C1E16] text-white border-[#2C1E16] dark:bg-[#5F7464] dark:border-[#5F7464]'
                      : 'bg-[#FAF7F2] dark:bg-[#140F0C] border-[#D8CBB8] dark:border-[#382B23]'
                  }`}
                >
                  {language === 'id' ? p.labelId : p.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Q3 Coffee vs Non-Coffee */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#231812] dark:text-[#FAF7F2]">
              3. {language === 'id' ? 'Lebih suka Coffee atau Non-Coffee?' : 'Prefer Coffee or Non-Coffee?'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'coffee', label: 'Coffee' },
                  { id: 'non-coffee', label: 'Non-Coffee' },
                  { id: 'any', label: language === 'id' ? 'Bebas' : 'Either' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setBeveragePref(opt.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border ${
                    beveragePref === opt.id
                      ? 'bg-[#2C1E16] text-white border-[#2C1E16] dark:bg-[#5F7464] dark:border-[#5F7464]'
                      : 'bg-[#FAF7F2] dark:bg-[#140F0C] border-[#D8CBB8] dark:border-[#382B23]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q4 Flavor */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#231812] dark:text-[#FAF7F2]">
              4. {language === 'id' ? 'Profil rasa favorit?' : 'Preferred flavor profile?'}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'sweet', labelId: 'Manis', labelEn: 'Sweet' },
                  { id: 'creamy', labelId: 'Creamy', labelEn: 'Creamy' },
                  { id: 'bitter', labelId: 'Pahit/Bold', labelEn: 'Bitter/Bold' },
                  { id: 'fruity', labelId: 'Fruity', labelEn: 'Fruity' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFlavorPref(f.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-medium border ${
                    flavorPref === f.id
                      ? 'bg-[#2C1E16] text-white border-[#2C1E16] dark:bg-[#5F7464] dark:border-[#5F7464]'
                      : 'bg-[#FAF7F2] dark:bg-[#140F0C] border-[#D8CBB8] dark:border-[#382B23]'
                  }`}
                >
                  {language === 'id' ? f.labelId : f.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Q5 Hot or Iced */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#231812] dark:text-[#FAF7F2]">
              5. {language === 'id' ? 'Minuman Hot atau Iced?' : 'Hot or Iced drink?'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Iced', 'Hot', 'any'] as const).map((tp) => (
                <button
                  key={tp}
                  onClick={() => setTempPref(tp)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border ${
                    tempPref === tp
                      ? 'bg-[#2C1E16] text-white border-[#2C1E16] dark:bg-[#5F7464] dark:border-[#5F7464]'
                      : 'bg-[#FAF7F2] dark:bg-[#140F0C] border-[#D8CBB8] dark:border-[#382B23]'
                  }`}
                >
                  {tp === 'any' ? (language === 'id' ? 'Keduanya' : 'Either') : tp}
                </button>
              ))}
            </div>
          </div>

          {/* Q6 Budget */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>6. {language === 'id' ? 'Maksimal Budget Minuman' : 'Maximum Drink Budget'}</span>
              <span className="font-mono tabular-nums text-[#7C2D36] dark:text-[#D9B282]">
                {formatIDR(budget)}
              </span>
            </div>
            <input
              type="range"
              min={8000}
              max={62000}
              step={1000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-[#7C2D36]"
            />
            <div className="flex justify-between text-[11px] font-mono text-[#7B5D59] dark:text-[#BA9F98]">
              <span>Rp8.000</span>
              <span>Rp20.000</span>
              <span>Rp62.000 (1L)</span>
            </div>
          </div>

          <button
            onClick={handleFindMood}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F] text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {loading
                ? language === 'id'
                  ? 'Mencocokkan Menu...'
                  : 'Matching Menu...'
                : language === 'id'
                ? 'Temukan Rekomendasi Minuman'
                : 'Find My Drink Recommendations'}
            </span>
          </button>
        </div>

        {/* Recommendations Panel */}
        <div className="lg:col-span-6 space-y-5">
          {error && (
            <div className="rounded-xl border border-[#B94A3E] bg-[#B94A3E]/10 p-4 text-xs text-[#B94A3E] space-y-3">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => runLocalMatcher()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F] font-semibold"
              >
                {language === 'id' ? 'Gunakan Pencocok Menu Lokal' : 'Use Local Menu Matcher'}
              </button>
            </div>
          )}

          {fallbackNotice && !error && (
            <div className="rounded-xl border border-[#DAC2B3] dark:border-[#461D22] bg-[#F4EAE1] dark:bg-[#211013] px-4 py-3 text-xs text-[#6B4649] dark:text-[#DECBC0]">
              {fallbackNotice}
            </div>
          )}

          {!results ? (
            <div className="rounded-2xl border border-dashed border-[#D8CBB8] dark:border-[#382B23] p-10 text-center space-y-3">
              <p className="font-display text-xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
                {language === 'id' ? 'Siap Mencari Pasangan Kopimu?' : 'Ready to Match Your Cup?'}
              </p>
              <p className="text-sm text-[#5A473D] dark:text-[#CFC3B6] max-w-md mx-auto">
                {language === 'id'
                  ? 'Pilih jawaban pada 6 pertanyaan di samping untuk melihat hingga 3 rekomendasi terbaik sesuai ketersediaan menu.'
                  : 'Answer the 6 prompts on the left to view up to 3 curated recommendations from available menu items.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
                    {language === 'id' ? 'Rekomendasi Untukmu' : 'Your Curated Matches'}
                  </h2>
                  <p className="text-xs text-[#7A685C] dark:text-[#A39588]">
                    {engineMode === 'ai'
                      ? language === 'id'
                        ? 'Ditenagai Gemini AI melalui server aman AFTER HOUR'
                        : 'Powered by server-side Gemini AI'
                      : language === 'id'
                      ? 'Menggunakan Pencocok Menu Lokal (tanpa AI)'
                      : 'Using Local Menu Matcher (non-AI)'}
                  </p>
                </div>
                <button
                  onClick={resetMood}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#382B23] text-xs font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Try Another Mood</span>
                </button>
              </div>

              {results.map((rec) => {
                const product = products.find((p) => p.id === rec.productId);
                if (!product) return null;
                return (
                  <div
                    key={rec.productId}
                    className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-4 flex flex-col sm:flex-row gap-4"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full sm:w-28 h-28 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-base text-[#231812] dark:text-[#FAF7F2]">
                            {language === 'id' ? product.name : product.nameEn}
                          </h3>
                          <span className="font-mono tabular-nums text-sm font-semibold">
                            {formatIDR(product.price)}
                          </span>
                        </div>
                        <p className="text-xs text-[#5A473D] dark:text-[#CFC3B6] mt-1 leading-relaxed">
                          {rec.reason}
                        </p>
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={() => {
                            addToCart({
                              type: 'product',
                              productId: product.id,
                              title: language === 'id' ? product.name : product.nameEn,
                              unitPrice: product.price,
                              unitCost: product.cost,
                              qty: 1,
                              variant: {
                                size: 'Regular',
                                temp:
                                  tempPref !== 'any' && product.variantOptions.temps?.includes(tempPref)
                                    ? tempPref
                                    : product.variantOptions.temps?.[0],
                                sugar: 'Normal Sugar',
                                beanId: product.supportsBeans ? 'ruang-klasik' : undefined,
                                beanLabel: product.supportsBeans ? 'Ruang Klasik' : undefined,
                              },
                              image: product.image,
                            });
                            setIsCartOpen(true);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F] text-xs font-semibold"
                        >
                          {t.common.addToCart}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-xs text-[#7A685C] dark:text-[#A39588] leading-relaxed border-t border-[#E8DFD1] dark:border-[#2C211B] pt-4">
            {language === 'id'
              ? 'Catatan: Rekomendasi disusun untuk kesesuaian cita rasa dan suasana minum kopi. Kopi maupun minuman non-kopi tidak diklaim dapat menyembuhkan kondisi kesehatan atau gangguan mood.'
              : 'Note: Recommendations are tailored purely for taste and coffee-moment preference. Beverages are not claimed to treat or cure medical or mood conditions.'}
          </p>
        </div>
      </div>
    </div>
  );
};
