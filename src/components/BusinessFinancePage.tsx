import React, { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../data/i18n';

export const BusinessFinancePage: React.FC = () => {
  const { language } = useStore();

  // 10 Startup Capital Categories (Editable)
  const [capex, setCapex] = useState({
    rentDeposit: 36000000,
    renovation: 24000000,
    coffeeMachine: 34000000,
    kitchenEquip: 14000000,
    furniture: 15000000,
    posSystem: 5500000,
    initialStock: 14000000,
    permits: 3500000,
    launchPromo: 4000000,
    workingCapital: 25000000,
  });

  // 9 Monthly Operating Cost Categories (Editable)
  const [opex, setOpex] = useState({
    cogsRatioPercent: 34, // Bahan baku % of revenue
    salaries: 18500000,
    rent: 7500000,
    utilities: 2250000,
    internet: 600000,
    packaging: 1650000,
    maintenance: 850000,
    marketing: 1500000,
    platformFeePercent: 3, // % of revenue
  });

  const [scenario, setScenario] = useState<'optimistic' | 'moderate' | 'pessimistic'>('moderate');
  const [avgTicket, setAvgTicket] = useState(28000);

  const dailyCupsMap = {
    optimistic: 125,
    moderate: 85,
    pessimistic: 55,
  };

  const totalStartupCapital = useMemo(
    () => Object.values(capex).reduce((s, v) => s + v, 0),
    [capex]
  );

  const fixedMonthlyOpex = useMemo(
    () =>
      opex.salaries +
      opex.rent +
      opex.utilities +
      opex.internet +
      opex.packaging +
      opex.maintenance +
      opex.marketing,
    [opex]
  );

  const projections = useMemo(() => {
    const dailyCups = dailyCupsMap[scenario];
    const dailyRevenue = dailyCups * avgTicket;
    const monthlyRevenue = dailyRevenue * 30;
    const annualRevenue = monthlyRevenue * 12;

    const variableRate = (opex.cogsRatioPercent + opex.platformFeePercent) / 100;
    const monthlyVariableCost = monthlyRevenue * variableRate;
    const monthlyNetProfit = monthlyRevenue - monthlyVariableCost - fixedMonthlyOpex;
    const annualNetProfit = monthlyNetProfit * 12;

    const contributionRatio = Math.max(0.1, 1 - variableRate);
    const monthlyBreakEvenRevenue = Math.round(fixedMonthlyOpex / contributionRatio);
    const dailyBreakEvenCups = Math.ceil(monthlyBreakEvenRevenue / (avgTicket * 30));
    const paybackMonths = monthlyNetProfit > 0 ? totalStartupCapital / monthlyNetProfit : Infinity;

    return {
      dailyCups,
      dailyRevenue,
      monthlyRevenue,
      annualRevenue,
      monthlyNetProfit,
      annualNetProfit,
      monthlyBreakEvenRevenue,
      dailyBreakEvenCups,
      paybackMonths,
    };
  }, [scenario, avgTicket, opex.cogsRatioPercent, opex.platformFeePercent, fixedMonthlyOpex, totalStartupCapital]);

  const capexFields: { key: keyof typeof capex; labelId: string; labelEn: string }[] = [
    { key: 'rentDeposit', labelId: 'Sewa & Deposit', labelEn: 'Rent & Deposit' },
    { key: 'renovation', labelId: 'Renovasi Ruang', labelEn: 'Interior Renovation' },
    { key: 'coffeeMachine', labelId: 'Mesin Kopi & Grinder', labelEn: 'Espresso Machine & Grinder' },
    { key: 'kitchenEquip', labelId: 'Peralatan Dapur', labelEn: 'Kitchen Equipment' },
    { key: 'furniture', labelId: 'Furnitur & Meja Kerja', labelEn: 'Furniture & Tables' },
    { key: 'posSystem', labelId: 'Sistem POS & Tablet', labelEn: 'POS System & Hardware' },
    { key: 'initialStock', labelId: 'Persediaan Awal', labelEn: 'Initial Inventory' },
    { key: 'permits', labelId: 'Perizinan Usaha', labelEn: 'Licensing & Permits' },
    { key: 'launchPromo', labelId: 'Promosi Awal', labelEn: 'Launch Marketing' },
    { key: 'workingCapital', labelId: 'Modal Kerja Cadangan', labelEn: 'Working Capital Buffer' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold text-[#5F7464] dark:text-[#96B39C]">
          {language === 'id' ? 'Simulasi Modal & Proyeksi Tahun Pertama' : 'Startup Capital & Year-1 Financial Modeling'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
          {language === 'id' ? 'Keuangan Bisnis & Lembaga Keuangan' : 'Business Finance & Financial Institutions'}
        </h1>
        <p className="text-sm text-[#5A473D] dark:text-[#CFC3B6]">
          {language === 'id'
            ? 'Sesuaikan asumsi modal awal, biaya operasional bulanan, dan pilih skenario optimistis, moderat, atau pesimistis.'
            : 'Edit startup capital, monthly OpEx, and switch across optimistic, moderate, and pessimistic projections.'}
        </p>
      </div>

      {/* Scenario Switcher & KPI Projections */}
      <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex gap-2">
            {(
              [
                { id: 'optimistic', label: language === 'id' ? 'Optimistis (125 cup/hari)' : 'Optimistic (125/day)' },
                { id: 'moderate', label: language === 'id' ? 'Moderat (85 cup/hari)' : 'Moderate (85/day)' },
                { id: 'pessimistic', label: language === 'id' ? 'Pesimistis (55 cup/hari)' : 'Pessimistic (55/day)' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                onClick={() => setScenario(s.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                  scenario === s.id ? 'bg-[#2C1E16] text-white dark:bg-[#5F7464]' : 'bg-[#FAF7F2] dark:bg-[#140F0C]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold">{language === 'id' ? 'Rata-rata Transaksi:' : 'Avg Ticket:'}</span>
            <input
              type="number"
              min={15000}
              max={60000}
              step={1000}
              value={avgTicket}
              onChange={(e) => setAvgTicket(Number(e.target.value) || 28000)}
              className="w-28 px-2.5 py-1.5 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Modal Awal', val: formatIDR(totalStartupCapital) },
            { label: 'Penjualan Harian', val: formatIDR(projections.dailyRevenue) },
            { label: 'Pendapatan Bulanan', val: formatIDR(projections.monthlyRevenue) },
            { label: 'Pendapatan Tahun 1', val: formatIDR(projections.annualRevenue) },
            { label: 'Laba/Rugi Tahun 1', val: formatIDR(projections.annualNetProfit) },
            {
              label: 'Titik Impas (BEP)',
              val: `${projections.dailyBreakEvenCups} cup/hari`,
            },
          ].map((k) => (
            <div key={k.label} className="rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] p-4">
              <p className="text-[11px] text-[#7A685C]">{k.label}</p>
              <p className="font-mono tabular-nums text-sm font-semibold mt-1">{k.val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Editable CapEx & OpEx */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-base">
              {language === 'id' ? '10 Kategori Modal Awal (Dapat Diedit)' : '10 Startup Capital Categories (Editable)'}
            </h2>
            <span className="font-mono tabular-nums text-sm font-semibold text-[#5F7464]">
              {formatIDR(totalStartupCapital)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {capexFields.map((f) => (
              <div key={f.key} className="space-y-1">
                <label className="text-[#5A473D] dark:text-[#CFC3B6]">{language === 'id' ? f.labelId : f.labelEn}</label>
                <input
                  type="number"
                  step={500000}
                  value={capex[f.key]}
                  onChange={(e) => setCapex((prev) => ({ ...prev, [f.key]: Math.max(0, Number(e.target.value)) }))}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-base">
              {language === 'id' ? '9 Biaya Operasional Bulanan (Dapat Diedit)' : '9 Monthly Operating Costs (Editable)'}
            </h2>
            <span className="font-mono tabular-nums text-sm font-semibold text-[#5F7464]">
              {formatIDR(fixedMonthlyOpex)} + {opex.cogsRatioPercent + opex.platformFeePercent}%
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label>Bahan Baku (% dari Omzet)</label>
              <input type="number" value={opex.cogsRatioPercent} onChange={(e) => setOpex((p) => ({ ...p, cogsRatioPercent: Number(e.target.value) }))} className="w-full mt-1 px-3 py-1.5 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Biaya Platform (% dari Omzet)</label>
              <input type="number" value={opex.platformFeePercent} onChange={(e) => setOpex((p) => ({ ...p, platformFeePercent: Number(e.target.value) }))} className="w-full mt-1 px-3 py-1.5 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            {(
              [
                ['salaries', 'Gaji Tim'],
                ['rent', 'Sewa Tempat'],
                ['utilities', 'Listrik & Air'],
                ['internet', 'Internet'],
                ['packaging', 'Kemasan'],
                ['maintenance', 'Pemeliharaan Mesin'],
                ['marketing', 'Marketing'],
              ] as const
            ).map(([k, lbl]) => (
              <div key={k}>
                <label>{lbl}</label>
                <input
                  type="number"
                  step={100000}
                  value={opex[k]}
                  onChange={(e) => setOpex((p) => ({ ...p, [k]: Math.max(0, Number(e.target.value)) }))}
                  className="w-full mt-1 px-3 py-1.5 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Central Banks & Financing Alternatives */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4 text-xs">
          <h2 className="font-display text-xl font-semibold">
            {language === 'id' ? 'Peran Bank Indonesia vs Federal Reserve & Pasar Keuangan' : 'Bank Indonesia vs Federal Reserve & Money Supply'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] space-y-1.5">
              <p className="font-semibold text-sm">Bank Indonesia (Indonesia)</p>
              <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
                Menetapkan suku bunga acuan (BI-Rate), menjaga stabilitas nilai tukar Rupiah, mengendalikan inflasi domestik, serta mengatur sistem pembayaran nasional (QRIS/BI-FAST) yang langsung dipakai coffee shop.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] space-y-1.5">
              <p className="font-semibold text-sm">Federal Reserve (Amerika Serikat)</p>
              <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
                Bank sentral AS yang menetapkan Fed Funds Rate untuk stabilitas harga & tenaga kerja AS. Kebijakan The Fed memengaruhi arus modal global, nilai tukar USD/IDR, dan biaya impor mesin kopi Italia/AS.
              </p>
            </div>
          </div>
          <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
            Suplai uang & suku bunga: Saat suku bunga kredit naik, biaya pinjaman modal kerja UMKM meningkat dan konsumen cenderung lebih selektif; di sinilah menu Rp15.000–Rp40.000 menjadi bantalan daya beli.
          </p>
        </div>

        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4 text-xs">
          <h2 className="font-display text-xl font-semibold">
            {language === 'id' ? 'Perbandingan Alternatif Pembiayaan' : 'Financing Alternatives Comparison'}
          </h2>
          <div className="space-y-3">
            {[
              {
                name: 'Modal Sendiri (Bootstrapping)',
                pros: 'Bebas bunga dan kendali penuh 100% atas operasional.',
                cons: 'Kapasitas ekspansi terbatas dan menanggung seluruh risiko modal.',
                cost: 'Biaya peluang (opportunity cost), 0% bunga utang.',
              },
              {
                name: 'Pinjaman Bank / KUR UMKM',
                pros: 'Kepemilikan tidak terdilusi; suku bunga subsidi KUR relatif kompetitif.',
                cons: 'Kewajiban cicilan tetap setiap bulan meski penjualan sepi; butuh agunan/rekap kas.',
                cost: 'Bunga kredit + biaya provisi/administrasi.',
              },
              {
                name: 'Investor / Angel Equity',
                pros: 'Dana segar tanpa beban cicilan tetap plus akses jaringan mentorship.',
                cons: 'Dilusi kepemilikan saham dan kewajiban tata kelola laporan transparan.',
                cost: 'Bagi hasil dividen atau porsi ekuitas jangka panjang.',
              },
            ].map((alt) => (
              <div key={alt.name} className="p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] space-y-1">
                <p className="font-semibold text-sm">{alt.name}</p>
                <p><span className="text-[#5F7464] font-semibold">Kelebihan:</span> {alt.pros}</p>
                <p><span className="text-[#B94A3E] font-semibold">Risiko/Kekurangan:</span> {alt.cons}</p>
                <p className="text-[#7A685C]">Biaya: {alt.cost}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
