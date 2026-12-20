import React from 'react';
import { useStore } from '../context/StoreContext';
import { IMG } from '../data/seedData';

export const AboutSustainabilityPage: React.FC<{ mode: 'about' | 'sustainability' }> = ({ mode }) => {
  const { language, navigate, employees } = useStore();
  const leadershipTeam = employees.filter((e) => Boolean(e.photoUrl));

  if (mode === 'about') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
              AFTER HOUR · Crafted from Selected Beans, Served with Warmth
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              {language === 'id'
                ? 'Ruang Ketiga yang Hangat, Digital, dan Terjangkau.'
                : 'A Warm, Digital-First Third Space Within Everyday Reach.'}
            </h1>
            <p className="text-sm sm:text-base text-[#5E3A36] dark:text-[#DECAC0] leading-relaxed">
              {language === 'id'
                ? 'AFTER HOUR hadir untuk mahasiswa, pekerja muda, freelancer, dan komunitas yang membutuhkan tempat nyaman untuk fokus atau berdiskusi, lengkap dengan minuman di bawah Rp20.000, kemasan sharing 1 Liter, kustomisasi biji kopi, dan makanan rumahan hangat.'
                : 'AFTER HOUR serves students, young professionals, freelancers, and communities seeking a cozy place to focus or gather with under-20K drinks, 1-Liter sharing bottles, custom beans, and comfort meals.'}
            </p>
          </div>
          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-[#E6D4C6] dark:border-[#3E1B20]">
            <img
              src={IMG.coworking}
              alt="AFTER HOUR semi-outdoor WFC terrace in Dago, Bandung"
              referrerPolicy="no-referrer"
              className="w-full h-72 object-cover"
            />
          </div>
        </div>

        {/* Galeri Suasana Dago, Bandung */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              img: IMG.dagoExterior,
              titleId: 'Paviliun Hutan Pinus — Dago Atas',
              titleEn: 'Pine Hill Pavilion — Dago',
            },
            {
              img: IMG.dagoNongkrong,
              titleId: 'Courtyard Nongkrong Sore–Malam',
              titleEn: 'Twilight Courtyard Hangout',
            },
            {
              img: IMG.dagoNugas,
              titleId: 'Sudut Nugas & WFC Tenang',
              titleEn: 'Quiet Study & WFC Nook',
            },
          ].map((space) => (
            <figure
              key={space.img}
              className="rounded-3xl overflow-hidden bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#2D1418]">
                <img
                  src={space.img}
                  alt={language === 'id' ? space.titleId : space.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="px-4 py-3 text-xs font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
                {language === 'id' ? space.titleId : space.titleEn}
              </figcaption>
            </figure>
          ))}
        </section>

        {/* Struktur Tim & Kepemimpinan AFTER HOUR */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
              {language === 'id' ? 'Dibalik Setiap Seduhan Hangat' : 'Behind Every Warm Brew'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              {language === 'id' ? 'Struktur Tim & Kepemimpinan AFTER HOUR' : 'AFTER HOUR Leadership & Core Team'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {leadershipTeam.map((person) => (
              <div
                key={person.id}
                className="rounded-3xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[3/4] bg-[#EADBD0] dark:bg-[#2D1418] overflow-hidden">
                    <img
                      src={person.photoUrl}
                      alt={`${person.name} — ${person.role}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
                      {language === 'id' ? person.role : person.roleTitleEn ?? person.role}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#2A1215] dark:text-[#FAF4EE] leading-snug">
                      {person.shortName ?? person.name}
                    </h3>
                    <p className="text-[11px] font-medium text-[#7B5D59] dark:text-[#BA9F98]">
                      {person.name}
                    </p>
                    {(person.bioId || person.bioEn) && (
                      <p className="text-xs text-[#5E3A36] dark:text-[#DECAC0] leading-relaxed pt-1">
                        {language === 'id' ? person.bioId : person.bioEn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              {language === 'id' ? 'Visi AFTER HOUR' : 'Our Vision'}
            </h2>
            <p className="text-sm text-[#5E3A36] dark:text-[#DECAC0] leading-relaxed">
              {language === 'id'
                ? 'Menjadi coffee shop digital yang menyediakan pengalaman kopi dan makanan terjangkau melalui layanan yang nyaman, inovatif, dan bertanggung jawab.'
                : 'To become a digital-enabled coffee shop delivering accessible coffee and meals through comfortable, innovative, and responsible service.'}
            </p>
          </div>
          <div className="rounded-3xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              {language === 'id' ? 'Misi Kami' : 'Our Mission'}
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-[#5E3A36] dark:text-[#DECAC0] list-disc pl-5">
              <li>
                {language === 'id'
                  ? 'Menyediakan kopi dan makanan berkualitas dengan harga terjangkau.'
                  : 'Serve quality coffee and meals at accessible everyday pricing.'}
              </li>
              <li>
                {language === 'id'
                  ? 'Mempermudah pelanggan melalui pemesanan digital dan pembayaran QRIS.'
                  : 'Simplify ordering through seamless digital workflows and QRIS.'}
              </li>
              <li>
                {language === 'id'
                  ? 'Memberikan pengalaman personal dengan teknologi.'
                  : 'Deliver personal experiences powered by thoughtful technology.'}
              </li>
              <li>
                {language === 'id'
                  ? 'Menciptakan lingkungan kerja yang kolaboratif.'
                  : 'Foster a collaborative, fair workplace culture.'}
              </li>
              <li>
                {language === 'id'
                  ? 'Mengelola bisnis secara transparan dan berkelanjutan.'
                  : 'Operate transparently and sustainably.'}
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('business-insights')}
            className="px-5 py-2.5 rounded-xl bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#230C0F] text-xs font-semibold"
          >
            {language === 'id' ? 'Lihat Profil Bisnis & Analisis SWOT' : 'View Business Profile & SWOT'}
          </button>
          <button
            onClick={() => navigate('sustainability')}
            className="px-5 py-2.5 rounded-xl border border-[#DFCBB9] dark:border-[#492227] text-xs font-semibold"
          >
            {language === 'id' ? 'Program Keberlanjutan & CSR' : 'Sustainability & CSR'}
          </button>
        </div>
      </div>
    );
  }

  // Sustainability & CSR
  const kpis = [
    {
      metricId: 'Persentase Sampah Terpilah',
      metricEn: 'Sorted Waste Rate',
      target: '85%',
      actual: '72% (Simulasi Q4)',
      sdg: 'SDG 12',
    },
    {
      metricId: 'Transaksi Bawa Tumbler Sendiri',
      metricEn: 'Bring-Your-Own-Tumbler Orders',
      target: '300 / bln',
      actual: '184 / bln (Simulasi)',
      sdg: 'SDG 12',
    },
    {
      metricId: 'Pegawai & Barista Terlatih',
      metricEn: 'Trained Staff & Baristas',
      target: '100% tim',
      actual: `${employees.length} / ${employees.length} pegawai (Simulasi)`,
      sdg: 'SDG 8',
    },
    {
      metricId: 'Kemitraan Pemasok Lokal',
      metricEn: 'Local Supplier Share',
      target: '80%',
      actual: '75% (3 dari 4 pemasok)',
      sdg: 'SDG 8 & 12',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
          SDG 8 (Decent Work & Economic Growth) · SDG 12 (Responsible Consumption & Production)
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
          {language === 'id' ? 'Keberlanjutan, Etika & Program CSR' : 'Sustainability, Ethics & CSR'}
        </h1>
        <p className="text-sm text-[#5E3A36] dark:text-[#DECAC0]">
          {language === 'id'
            ? 'Kami membedakan dengan tegas antara target operasional dan capaian simulasi aktual agar evaluasi keberlanjutan tetap jujur dan terukur.'
            : 'We explicitly separate program targets from simulated actual results for transparent sustainability tracking.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          {
            titleId: 'Pengurangan Sampah Kemasan',
            titleEn: 'Packaging Waste Reduction',
            descId: 'Menggunakan cup kertas tersertifikasi, botol kaca isi ulang 250ml/1L, dan mengurangi plastik sekali pakai.',
            descEn: 'Using certified paper cups, reusable 250ml/1L bottles, and reducing single-use plastic.',
          },
          {
            titleId: 'Insentif Penggunaan Tumbler',
            titleEn: 'Tumbler Incentive Program',
            descId: 'Pelanggan yang membawa tumbler sendiri mendapatkan potongan Rp3.000 melalui kode TUMBLERHEMAT.',
            descEn: 'Guests bringing reusable tumblers receive Rp3,000 off via code TUMBLERHEMAT.',
          },
          {
            titleId: 'Pemilahan Sampah & Ampas Kopi',
            titleEn: 'Waste Sorting & Grounds Reuse',
            descId: 'Memilah organik, ampas kopi untuk kompos komunitas, serta kemasan daur ulang.',
            descEn: 'Separating organics, spent coffee grounds for community compost, and recyclables.',
          },
          {
            titleId: 'Pelatihan Keterampilan Komunitas',
            titleEn: 'Community Skill Workshops',
            descId: 'Pelatihan dasar seduh kopi, kebersihan pangan, dan literasi keuangan pribadi untuk mahasiswa & staf.',
            descEn: 'Introductory brewing, food hygiene, and personal finance workshops for staff and students.',
          },
          {
            titleId: 'Kemitraan Pemasok Lokal',
            titleEn: 'Local Supplier Partnerships',
            descId: 'Prioritas pengadaan biji kopi Garut, susu segar Lembang, dan gula aren organik Banten.',
            descEn: 'Prioritizing Garut coffee cooperatives, Lembang dairy, and Banten palm sugar artisans.',
          },
        ].map((prog) => (
          <div
            key={prog.titleId}
            className="rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] p-5 space-y-2"
          >
            <h3 className="font-semibold text-base text-[#2A1215] dark:text-[#FAF4EE]">
              {language === 'id' ? prog.titleId : prog.titleEn}
            </h3>
            <p className="text-xs text-[#5E3A36] dark:text-[#DECAC0] leading-relaxed">
              {language === 'id' ? prog.descId : prog.descEn}
            </p>
          </div>
        ))}
      </div>

      {/* KPI Table: Target vs Simulated Actual */}
      <div className="rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E6D4C6] dark:border-[#3E1B20] overflow-hidden">
        <div className="p-5 border-b border-[#E6D4C6] dark:border-[#3E1B20]">
          <h2 className="font-semibold text-base">
            {language === 'id' ? 'KPI Keberlanjutan: Target vs Hasil Aktual (Simulasi)' : 'Sustainability KPIs: Target vs Simulated Actual'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#EFE2D7] dark:bg-[#2A1115]">
              <tr>
                <th className="px-4 py-3">Indikator KPI</th>
                <th className="px-4 py-3">Keterkaitan SDG</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Hasil Aktual (Simulasi)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6D4C6] dark:divide-[#3E1B20]">
              {kpis.map((k) => (
                <tr key={k.metricId}>
                  <td className="px-4 py-3 font-semibold">{language === 'id' ? k.metricId : k.metricEn}</td>
                  <td className="px-4 py-3 font-mono text-[#7C2D36] dark:text-[#D9B282]">{k.sdg}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">{k.target}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">{k.actual}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
