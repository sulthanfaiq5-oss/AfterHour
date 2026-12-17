import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';

type InsightModule =
  | 'swot'
  | 'economics'
  | 'global'
  | 'ethics'
  | 'legal'
  | 'management'
  | 'marketing'
  | 'it';

export const BusinessInsightsHub: React.FC = () => {
  const { language, navigate } = useStore();
  const t = copy[language];

  const [activeModule, setActiveModule] = useState<InsightModule>('swot');

  // Economics Interactive Supply & Demand Simulation (Hypothetical)
  const [demandIntercept, setDemandIntercept] = useState(48000); // max willingness to pay
  const [supplyIntercept, setSupplyIntercept] = useState(10000); // min marginal cost
  const [testPrice, setTestPrice] = useState(25000);
  const [inflationRate, setInflationRate] = useState(3.2);
  const [rawMaterialIncrease, setRawMaterialIncrease] = useState(10);

  // Qd = (demandIntercept - P) / 150, Qs = (P - supplyIntercept) / 150
  const econ = useMemo(() => {
    const slope = 150;
    const eqPrice = Math.round((demandIntercept + supplyIntercept) / 2);
    const eqQty = Math.max(0, Math.round((eqPrice - supplyIntercept) / slope));
    const qDemandAtP = Math.max(0, Math.round((demandIntercept - testPrice) / slope));
    const qSupplyAtP = Math.max(0, Math.round((testPrice - supplyIntercept) / slope));
    const unitCostAdjusted = Math.round(8500 * (1 + rawMaterialIncrease / 100));
    const contributionMargin = testPrice - unitCostAdjusted;
    return {
      eqPrice,
      eqQty,
      qDemandAtP,
      qSupplyAtP,
      unitCostAdjusted,
      contributionMargin,
      elasticityNote:
        testPrice > 32000
          ? language === 'id'
            ? 'Elastis (konsumen mahasiswa sensitif kenaikan harga)'
            : 'Elastic (student segment sensitive above Rp32,000)'
          : language === 'id'
          ? 'Moderat (zona daya beli kompetitif Rp15rb–Rp30rb)'
          : 'Moderate (competitive affordability zone)',
    };
  }, [demandIntercept, supplyIntercept, testPrice, rawMaterialIncrease, language]);

  // Ethics Dilemma interactive choice
  const [dilemmaChoice, setDilemmaChoice] = useState<number>(2);

  const modules: { id: InsightModule; labelId: string; labelEn: string }[] = [
    { id: 'swot', labelId: 'Profil & SWOT', labelEn: 'Profile & SWOT' },
    { id: 'economics', labelId: 'Ekonomi & Pasar', labelEn: 'Economics & Market' },
    { id: 'global', labelId: 'Strategi Global', labelEn: 'Global Strategy' },
    { id: 'ethics', labelId: 'Etika, CSR & Stakeholder', labelEn: 'Ethics & Stakeholders' },
    { id: 'legal', labelId: 'Kewirausahaan & Legal', labelEn: 'Legal & Startup' },
    { id: 'management', labelId: 'Manajemen & SDM', labelEn: 'Management & HRM' },
    { id: 'marketing', labelId: 'Pemasaran 4P & KPI', labelEn: 'Marketing & KPIs' },
    { id: 'it', labelId: 'Sistem Informasi & IT', labelEn: 'Business IT' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header & Quick Switch to Financial/Admin Dashboards */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E8DFD1] dark:border-[#2C211B] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#5F7464] dark:text-[#96B39C]">
            {language === 'id'
              ? 'Portal Akademik & Strategi Bisnis AFTER HOUR (Data Simulasi)'
              : 'AFTER HOUR Academic & Business Strategy Portal (Simulated Data)'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
            {t.nav.insights}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('accounting')}
            className="px-3.5 py-2 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] text-xs font-semibold"
          >
            {t.nav.accounting}
          </button>
          <button
            onClick={() => navigate('business-finance')}
            className="px-3.5 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#382B23] text-xs font-semibold"
          >
            {t.nav.businessFinance}
          </button>
          <button
            onClick={() => navigate('personal-finance')}
            className="px-3.5 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#382B23] text-xs font-semibold"
          >
            {t.nav.personalFinance}
          </button>
          <button
            onClick={() => navigate('admin')}
            className="px-3.5 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#382B23] text-xs font-semibold"
          >
            {t.nav.admin}
          </button>
        </div>
      </div>

      {/* Module Tabs */}
      <div className="flex flex-wrap gap-2">
        {modules.map((m) => (
          <button
            key={m.id}
            onClick={() => setActiveModule(m.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeModule === m.id
                ? 'bg-[#5F7464] text-white'
                : 'bg-[#F4EFE6] dark:bg-[#1D1612] text-[#5A473D] dark:text-[#CFC3B6]'
            }`}
          >
            {language === 'id' ? m.labelId : m.labelEn}
          </button>
        ))}
      </div>

      {/* MODULE 1: Business Profile & SWOT */}
      {activeModule === 'swot' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-2">
              <h3 className="font-semibold text-sm">Target Pasar & Nilai Pelanggan</h3>
              <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
                Mahasiswa, pekerja muda, freelancer, dan komunitas urban yang mencari ruang kerja nyaman serta kopi & makanan Rp15.000–Rp40.000.
              </p>
            </div>
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-2">
              <h3 className="font-semibold text-sm">Evolusi Organisasi</h3>
              <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
                Tahap awal: tim inti 7 orang dengan beberapa peran ganda (Owner/Procurement, Manager/HR). Tahap tumbuh: pemisahan divisi operasional, finance, dan pemasaran digital.
              </p>
            </div>
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-2">
              <h3 className="font-semibold text-sm">Peluang Digital</h3>
              <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
                Pemesanan web, Mood Maker AI, Digital Latte Art Studio, Event Art batch ordering, Split Bill grup, dan loyalty After Hour Rewards.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {[
              {
                title: 'Strengths (Kekuatan)',
                items: [
                  'Pemesanan digital cepat + Split Bill terintegrasi → Strategi: Dorong self-order meja & pickup kampus.',
                  'Harga terjangkau Rp15.000–Rp40.000 & paket hemat → Strategi: Pertahankan margin kontribusi lewat kontrol resep.',
                  'Personalisasi Mood Maker, Latte Art & Event Art → Strategi: Jadikan diferensiasi utama dibanding kedai konvensional.',
                  'After Hour Rewards → Strategi: Tingkatkan repeat purchase mingguan mahasiswa.',
                ],
              },
              {
                title: 'Weaknesses (Kelemahan)',
                items: [
                  'Brand baru → Strategi: Bangun bukti sosial melalui kolaborasi komunitas kampus & micro-events.',
                  'Modal terbatas → Strategi: Mulai dengan 1 gerai efisien & sewa bertahap.',
                  'Ketergantungan sistem digital → Strategi: Sediakan mode fallback rule-based & pencatatan kasir offline darurat.',
                  'Kapasitas operasional awal → Strategi: Gunakan slot Pick Up & reservasi meja.',
                ],
              },
              {
                title: 'Opportunities (Peluang)',
                items: [
                  'Pasar mahasiswa & pekerja hybrid → Strategi: Luncurkan Meal Bundles pagi-siang-malam.',
                  'Peningkatan transaksi non-tunai → Strategi: Integrasi checkout digital & loyalty otomatis.',
                  'Pemesanan event wisuda/gathering → Strategi: Optimalkan Event Art Studio.',
                  'Kemitraan komunitas → Strategi: Paket ruang diskusi & lokakarya.',
                ],
              },
              {
                title: 'Threats (Ancaman)',
                items: [
                  'Persaingan coffee shop ketat → Strategi: Fokus pada pengalaman digital & personalisasi bukan perang harga buta.',
                  'Kenaikan harga bahan baku kopi/susu → Strategi: Kontrak pemasok lokal & evaluasi HPP berkala.',
                  'Perubahan daya beli → Strategi: Jaga paket Breakfast/Lunch di bawah Rp40.000.',
                  'Risiko keamanan data → Strategi: Pisahkan API key di server, validasi input, & audit log.',
                ],
              },
            ].map((quad) => (
              <div
                key={quad.title}
                className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-2.5"
              >
                <h3 className="font-display text-lg font-semibold">{quad.title}</h3>
                <ul className="space-y-1.5 text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
                  {quad.items.map((it) => (
                    <li key={it}>• {it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 2: Economic & Market Analysis */}
      {activeModule === 'economics' && (
        <div className="space-y-6 text-xs">
          <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="text-[11px] font-semibold text-[#5F7464]">
                {language === 'id' ? 'Simulasi Hipotetis (Bukan Statistik Pasar Aktual)' : 'Hypothetical Simulation (Not Actual Market Statistics)'}
              </div>
              <h2 className="font-display text-2xl font-semibold">
                {language === 'id' ? 'Kurva Permintaan, Penawaran & Titik Keseimbangan' : 'Supply, Demand & Market Equilibrium'}
              </h2>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between"><span>Harga Uji Simulasi (P)</span><span className="font-mono font-semibold">{formatIDR(testPrice)}</span></div>
                  <input type="range" min={15000} max={40000} step={1000} value={testPrice} onChange={(e) => setTestPrice(Number(e.target.value))} className="w-full accent-[#5F7464]" />
                </div>
                <div>
                  <div className="flex justify-between"><span>Pergeseran Permintaan (Max WTP)</span><span className="font-mono">{formatIDR(demandIntercept)}</span></div>
                  <input type="range" min={38000} max={56000} step={1000} value={demandIntercept} onChange={(e) => setDemandIntercept(Number(e.target.value))} className="w-full accent-[#2C1E16]" />
                </div>
                <div>
                  <div className="flex justify-between"><span>Pergeseran Biaya Bahan Baku (+%)</span><span className="font-mono">{rawMaterialIncrease}%</span></div>
                  <input type="range" min={0} max={30} step={2} value={rawMaterialIncrease} onChange={(e) => { const v = Number(e.target.value); setRawMaterialIncrease(v); setSupplyIntercept(10000 + v * 250); }} className="w-full accent-[#B94A3E]" />
                </div>
                <div>
                  <div className="flex justify-between"><span>Simulasi Inflasi Tahunan (%)</span><span className="font-mono">{inflationRate}%</span></div>
                  <input type="range" min={1} max={10} step={0.2} value={inflationRate} onChange={(e) => setInflationRate(Number(e.target.value))} className="w-full accent-[#5F7464]" />
                </div>
              </div>
            </div>

            {/* SVG Supply & Demand Chart */}
            <div className="lg:col-span-6 space-y-4">
              <svg viewBox="0 0 420 250" className="w-full h-60 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] p-2">
                {/* Axes */}
                <line x1="45" y1="20" x2="45" y2="215" stroke="#7A685C" strokeWidth="1.5" />
                <line x1="45" y1="215" x2="395" y2="215" stroke="#7A685C" strokeWidth="1.5" />
                <text x="20" y="30" fontSize="10" fill="currentColor">P</text>
                <text x="385" y="232" fontSize="10" fill="currentColor">Q</text>

                {/* Demand Curve */}
                <line x1="55" y1="40" x2="365" y2="205" stroke="#2C1E16" strokeWidth="2.5" />
                <text x="345" y="195" fontSize="10" fill="#2C1E16" fontWeight="bold">D</text>

                {/* Supply Curve */}
                <line x1="55" y1="195" x2="365" y2="45" stroke="#5F7464" strokeWidth="2.5" />
                <text x="345" y="42" fontSize="10" fill="#5F7464" fontWeight="bold">S</text>

                {/* Equilibrium Dot */}
                <circle cx="210" cy="120" r="5" fill="#B94A3E" />
                <text x="220" y="116" fontSize="10" fill="currentColor" className="font-mono">
                  E ({econ.eqQty} cup, {formatIDR(econ.eqPrice)})
                </text>
              </svg>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23]">
                  <span className="text-[#7A685C] block">Titik Keseimbangan</span>
                  <span className="font-mono font-semibold">{formatIDR(econ.eqPrice)} · {econ.eqQty} cup</span>
                </div>
                <div className="p-3 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23]">
                  <span className="text-[#7A685C] block">Qd vs Qs di Harga Uji</span>
                  <span className="font-mono font-semibold">{econ.qDemandAtP} vs {econ.qSupplyAtP}</span>
                </div>
                <div className="p-3 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23]">
                  <span className="text-[#7A685C] block">Margin Kontribusi / Cup</span>
                  <span className="font-mono font-semibold">{formatIDR(econ.contributionMargin)}</span>
                </div>
              </div>
              <p className="text-[#5A473D] dark:text-[#CFC3B6]">
                Elastisitas & Daya Beli: {econ.elasticityNote}. Kenaikan bahan baku +{rawMaterialIncrease}% menggeser biaya unit menjadi {formatIDR(econ.unitCostAdjusted)}.
              </p>
            </div>
          </div>

          {/* Market vs Planned vs Mixed Economy */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { title: 'Sistem Ekonomi Pasar', desc: 'Harga kopi ditentukan bebas oleh permintaan & penawaran tanpa intervensi harga.' },
              { title: 'Sistem Ekonomi Terencana', desc: 'Pemerintah mengatur harga pokok, distribusi bahan pangan, dan kuota produksi.' },
              { title: 'Sistem Ekonomi Campuran (Indonesia)', desc: 'UMKM bebas bersaing menentukan inovasi & harga, sementara negara menjaga upah minimum, PPN/PB1, dan akses KUR.' },
            ].map((sys) => (
              <div key={sys.title} className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-2">
                <h3 className="font-semibold text-sm">{sys.title}</h3>
                <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">{sys.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 3: Global Market Strategy */}
      {activeModule === 'global' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
            <p className="font-semibold text-[#5F7464]">Rencana Strategis (Bukan Pencapaian Aktual)</p>
            <h2 className="font-display text-xl font-semibold">Keunggulan Absolut, Komparatif & Neraca Perdagangan</h2>
            <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
              Indonesia memiliki keunggulan komparatif dalam produksi biji kopi spesialti (Gayo, Garut, Toraja) dan gula aren organik. Sebaliknya, mesin espresso presisi tinggi dan bubuk matcha ceremonial masih mengandalkan impor dari Italia atau Jepang.
            </p>
            <p className="text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
              Interpretasi Neraca Perdagangan: Ekspor biji kopi olahan/roasted meningkatkan surplus ekspor non-migas, sementara tarif bea masuk atau depresiasi Rupiah langsung menaikkan biaya CapEx mesin impor.
            </p>
          </div>
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold">Rencana Penetrasi Pasar Global (Tahap Rencana)</h2>
            <ul className="space-y-2 text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
              <li>• <strong>Kemitraan Lisensi & Pop-Up:</strong> Rencana kolaborasi kampus/komunitas di kawasan Asia Tenggara untuk produk signature Kopi Susu Gula Aren.</li>
              <li>• <strong>Pemasaran Digital Lintas Batas:</strong> Rencana penjualan merchandise & kemasan drip bag After Hour melalui kanal e-commerce regional.</li>
              <li>• <strong>Mitigasi Proteksi Pasar:</strong> Menyesuaikan sertifikasi pangan lokal dan mengganti bahan kemasan impor dengan pemasok domestik.</li>
            </ul>
          </div>
        </div>
      )}

      {/* MODULE 4: Ethics, CSR & Stakeholders */}
      {activeModule === 'ethics' && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
              <h2 className="font-display text-xl font-semibold">Kode Etik Bisnis AFTER HOUR</h2>
              <ul className="space-y-2 text-[#5A473D] dark:text-[#CFC3B6]">
                <li>• <strong>Kejujuran Harga:</strong> Tidak menampilkan klaim diskon palsu pada paket makan; penghematan dihitung riil.</li>
                <li>• <strong>Transparansi Laporan:</strong> Pemisahan tegas antara uang pribadi dan kas usaha.</li>
                <li>• <strong>Privasi Pelanggan:</strong> Melindungi data pesanan & preferensi mood pengguna.</li>
                <li>• <strong>Keadilan Pegawai & Mutu:</strong> Upah wajar, pelatihan barista, dan pengadaan biji kopi beretika.</li>
              </ul>
            </div>

            {/* Interactive Ethical Dilemma */}
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
              <h2 className="font-display text-xl font-semibold">Studi Kasus Dilema Etika</h2>
              <p className="text-[#5A473D] dark:text-[#CFC3B6]">
                Situasi: Harga susu segar naik 15%. Pemasok murah menawarkan pengganti krimer nabati berlebih tanpa informasi pada menu.
              </p>
              <div className="space-y-2">
                {[
                  { idx: 0, label: 'Ganti diam-diam ke krimer murah agar margin tetap sama (Risiko: menurunkan kepercayaan & kualitas).' },
                  { idx: 1, label: 'Naikkan harga seluruh menu 25% mendadak (Risiko: memberatkan pelanggan mahasiswa).' },
                  { idx: 2, label: 'Pertahankan susu segar, optimalkan porsi paket & informasikan opsi Oat/Soy secara jujur (Keputusan Paling Bertanggung Jawab).' },
                ].map((opt) => (
                  <button
                    key={opt.idx}
                    onClick={() => setDilemmaChoice(opt.idx)}
                    className={`w-full text-left p-3 rounded-lg border ${
                      dilemmaChoice === opt.idx
                        ? 'bg-[#5F7464] text-white border-[#5F7464]'
                        : 'bg-[#FAF7F2] dark:bg-[#140F0C] border-[#D8CBB8] dark:border-[#382B23]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 8 Stakeholder Map */}
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold">Peta 8 Pemangku Kepentingan (Stakeholder Map)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                ['Pemilik (Owner)', 'Pertumbuhan berkelanjutan & akuntabilitas modal.'],
                ['Pegawai & Barista', 'Lingkungan kerja aman, shift adil, & pelatihan.'],
                ['Pelanggan', 'Kualitas rasa, harga Rp15rb–40rb, & privasi data.'],
                ['Pemasok Lokal', 'Pembayaran tepat waktu & kontrak adil.'],
                ['Mitra Pengiriman', 'Estimasi waktu jelas & kemasan anti-tumpah.'],
                ['Masyarakat Sekitar', 'Pengelolaan limbah & kegiatan komunitas.'],
                ['Pemerintah', 'Kepatuhan pajak, izin pangan & ketenagakerjaan.'],
                ['Investor / Kreditor', 'Laporan keuangan akurat & mitigasi risiko.'],
              ].map(([st, desc]) => (
                <div key={st} className="p-3 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23]">
                  <p className="font-semibold">{st}</p>
                  <p className="text-[11px] text-[#7A685C] mt-1">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODULE 5: Entrepreneurship & Legal Form */}
      {activeModule === 'legal' && (
        <div className="space-y-6 text-xs">
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold">8 Tahap Roadmap Pendirian Bisnis Coffee Shop</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                '01. Validasi Ide & Survei Kampus',
                '02. Perencanaan Modal & BEP',
                '03. Pemilihan Lokasi & Sewa',
                '04. Pengadaan Mesin & Interior',
                '05. Perizinan (NIB/PIRT/Halal)',
                '06. Rekrutmen & Pelatihan Barista',
                '07. Soft Launch & Uji POS',
                '08. Evaluasi & Pengembangan Menu',
              ].map((step) => (
                <div key={step} className="p-3 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] font-semibold">
                  {step}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#EFE7DA] dark:bg-[#241B16]">
                <tr>
                  <th className="px-4 py-3">Bentuk Badan Usaha</th>
                  <th className="px-4 py-3">Tanggung Jawab</th>
                  <th className="px-4 py-3">Biaya & Modal</th>
                  <th className="px-4 py-3">Aspek Pajak</th>
                  <th className="px-4 py-3">Kesesuaian Skala AFTER HOUR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD1] dark:divide-[#2E231C]">
                {[
                  ['Usaha Perseorangan', 'Tidak terbatas (harta pribadi terkait)', 'Sangat rendah; fleksibel', 'PPh Orang Pribadi / PP Final UMKM', 'Cocok tahap validasi mikro 1 gerai kecil.'],
                  ['CV (Persekutuan Komanditer)', 'Sekutu aktif tak terbatas; pasif sebatas modal', 'Menengah (akta notaris)', 'PPh Badan / UMKM', 'Cocok bila ada mitra pemodal pasif.'],
                  ['PT Perorangan', 'Terbatas pada modal disetor', 'Terjangkau untuk kriteria UMK', 'PPh Badan UMKM (tarif preferensial UMK)', 'Direkomendasikan untuk 1 pendiri dengan perlindungan aset pribadi.'],
                  ['PT (Perseroan Terbatas)', 'Terbatas pada nilai saham', 'Lebih tinggi (akta & tata kelola)', 'PPh Badan + kewajiban RUPS', 'Ideal saat ekspansi multi-cabang atau masuk investor institusi.'],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="px-4 py-3 font-semibold">{row[0]}</td>
                    <td className="px-4 py-3">{row[1]}</td>
                    <td className="px-4 py-3">{row[2]}</td>
                    <td className="px-4 py-3">{row[3]}</td>
                    <td className="px-4 py-3 text-[#5A473D] dark:text-[#CFC3B6]">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[#7A685C]">
            Catatan Edukatif: Analisis perbandingan badan usaha disusun untuk skala simulasi UMKM dan perlu diverifikasi kembali dengan konsultan hukum/peraturan perizinan OSS-RBA terbaru sebelum pendirian aktual.
          </p>
        </div>
      )}

      {/* MODULE 6: Management, Leadership & HRM */}
      {activeModule === 'management' && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { role: 'Owner & Strategic Lead', kpi: 'ROI, Cash Runway, Tata Kelola', note: 'Merangkap pengawasan investor & visi awal.' },
              { role: 'Operations Manager', kpi: 'Kecepatan saji < 7 menit, Skor CSAT', note: 'Merangkap HR shift & kontrol kualitas.' },
              { role: 'Finance & Accounting', kpi: 'Akurasi jurnal 100%, Margin bersih', note: 'Paruh waktu pada fase awal.' },
              { role: 'Marketing & Digital Exp.', kpi: 'Conversion rate, Repeat order', note: 'Kelola Mood Maker, promo, & komunitas.' },
              { role: 'Barista (2–3 staf)', kpi: 'Konsistensi resep & waste < 3%', note: 'Eksekusi pesanan & catatan Latte Art.' },
              { role: 'Kitchen Team', kpi: 'Ketersediaan Meal Bundles & higienitas', note: 'Persiapan croissant, rice bowl, & pasta.' },
              { role: 'Customer Service / Cashier', kpi: 'Akurasi POS & Split Bill', note: 'Ramah pelanggan & pelacakan pesanan.' },
              { role: 'Inventory & Procurement', kpi: 'Zero stockout bahan inti', note: 'Koordinasi pemasok lokal Garut/Lembang.' },
            ].map((pos) => (
              <div key={pos.role} className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-4 space-y-1.5">
                <p className="font-semibold text-sm">{pos.role}</p>
                <p className="text-[#5F7464] font-semibold">KPI: {pos.kpi}</p>
                <p className="text-[#5A473D] dark:text-[#CFC3B6]">{pos.note}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold">POAC, Manajer vs Pemimpin & Gaya Kepemimpinan</h3>
              <p className="text-[#5A473D] dark:text-[#CFC3B6]">
                <strong>POAC:</strong> Planning (proyeksi stok & menu), Organizing (jadwal shift & peran ganda), Actuating (coaching harian barista), Controlling (audit kas, stok, & rasio).
              </p>
              <p className="text-[#5A473D] dark:text-[#CFC3B6]">
                <strong>Manajer vs Pemimpin:</strong> Manajer menjaga kepatuhan SOP & efisiensi biaya; Pemimpin menginspirasi budaya pelayanan hangat. AFTER HOUR memadukan kepemimpinan <em>partisipatif</em> (masukan barista untuk menu baru) dan <em>situasional</em> (arahan tegas saat jam sibuk, delegatif bagi staf senior).
              </p>
            </div>
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold">Teori Motivasi & Siklus SDM</h3>
              <ul className="space-y-1.5 text-[#5A473D] dark:text-[#CFC3B6]">
                <li>• <strong>Maslow & Herzberg:</strong> Upah layak & shift aman memenuhi kebutuhan dasar (hygiene), sementara apresiasi & pelatihan meracik kopi mendorong motivasi intrinsik.</li>
                <li>• <strong>McClelland & Expectancy Theory:</strong> Target bonus tim yang jelas memastikan karyawan melihat hubungan langsung antara kinerja dan penghargaan.</li>
                <li>• <strong>Siklus SDM & Kepatuhan:</strong> Rekrutmen transparan, pelatihan higienitas, kompensasi mengikuti ketentuan ketenagakerjaan setempat, dan rotasi shift adil.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 7: Marketing 4P, STP, PLC & Promo KPIs */}
      {activeModule === 'marketing' && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              ['Reach (Simulasi)', '18.400'],
              ['Engagement Rate', '6,4%'],
              ['CTR', '3,8%'],
              ['Conversion Rate', '4,9%'],
              ['CAC', 'Rp14.500'],
              ['Repeat Purchase', '38%'],
              ['ROMS', '3,4x'],
            ].map(([lbl, val]) => (
              <div key={lbl} className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-4">
                <p className="text-[11px] text-[#7A685C]">{lbl}</p>
                <p className="font-mono tabular-nums text-base font-semibold mt-1">{val}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-2.5">
              <h3 className="font-display text-lg font-semibold">Marketing Mix 4P & STP</h3>
              <p><strong>Product:</strong> Kopi, teh, makanan nyaman, plus pengalaman digital (Mood Maker & Event Art).</p>
              <p><strong>Price:</strong> Psikologis terjangkau Rp15.000–Rp40.000 dengan bundling bernilai tinggi.</p>
              <p><strong>Place:</strong> Gerai ramah kerja + web ordering (Dine In, Pick Up, Delivery).</p>
              <p><strong>Promotion:</strong> After Hour Rewards, promo tumbler, event kampus, & referral.</p>
              <p className="pt-2 border-t border-[#E8DFD1]"><strong>STP:</strong> Segmentasi mahasiswa/freelancer urban → Targeting usia 18–32 tahun → Positioning sebagai coffee shop digital hangat yang mengikuti mood pelanggan.</p>
            </div>
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-2.5">
              <h3 className="font-display text-lg font-semibold">Customer Journey, PLC & Pengembangan Produk</h3>
              <p><strong>Journey:</strong> Penemuan konten IG → Cek Mood Maker → Pesan Meal Bundle + Split Bill → Terima pesanan & poin Rewards → Ulangi kunjungan.</p>
              <p><strong>Product Life Cycle (PLC):</strong> Es Kopi Ruang berada di fase <em>Growth</em>; Ruang Rindu & Event Art di fase <em>Introduction</em>; menu musiman terus diuji sebelum skala penuh.</p>
              <p><strong>Total Product Concept:</strong> Produk inti (kafein/makanan), produk aktual (rasa konsisten & kemasan estetik), produk tambahan (Wi-Fi stabil, Mood Maker, After Hour Rewards).</p>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 8: Business IT & Information Systems */}
      {activeModule === 'it' && (
        <div className="space-y-6 text-xs">
          {/* Flow Diagram */}
          <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold">
              {language === 'id' ? 'Arsitektur Alur Data Terintegrasi' : 'Integrated Business Information Flow'}
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {[
                '1. Online Order & Mood Maker',
                '2. POS & Order Queue',
                '3. Inventory & HPP',
                '4. Accounting Journal',
                '5. Management & BI Dashboard',
              ].map((node, i, arr) => (
                <React.Fragment key={node}>
                  <div className="flex-1 min-w-[150px] p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-semibold text-center">
                    {node}
                  </div>
                  {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-[#5F7464] hidden md:block shrink-0" />}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-2">
              <h3 className="font-semibold text-sm">Komponen Sistem Informasi</h3>
              <ul className="space-y-1.5 text-[#5A473D] dark:text-[#CFC3B6]">
                <li>• <strong>POS & Online Ordering:</strong> Mengelola varian, Split Bill, dan status dapur secara sinkron.</li>
                <li>• <strong>Inventory & CRM:</strong> Memantau stok kritis bahan baku dan poin loyalitas After Hour Rewards.</li>
                <li>• <strong>AIS & HRM:</strong> Mencatat jurnal otomatis dari transaksi penjualan/pengeluaran serta jadwal shift tim.</li>
              </ul>
            </div>
            <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-2">
              <h3 className="font-semibold text-sm">Keamanan Data, Tata Kelola & AI Bertanggung Jawab</h3>
              <ul className="space-y-1.5 text-[#5A473D] dark:text-[#CFC3B6]">
                <li>• <strong>Kerahasiaan API Key:</strong> Seluruh pemanggilan Gemini AI dilakukan melalui backend server (`/api/mood-maker`), tanpa kunci API di kode browser.</li>
                <li>• <strong>RBAC & Audit Log:</strong> Pembatasan peran (Owner, Manager, Cashier, Barista, Finance), validasi input, dan penomoran transaksi unik.</li>
                <li>• <strong>Resiliensi Downtime & Privasi:</strong> Tersedia fallback rule-based apabila API AI sedang tidak aktif, serta pencadangan berkala.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
