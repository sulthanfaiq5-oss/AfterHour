import React, { useState } from 'react';
import { Award, Gift, LogOut } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';

export const LoyaltyPage: React.FC = () => {
  const {
    language,
    member,
    loginDemoMember,
    logoutMember,
    loyaltyTx,
    vouchers,
    redeemVoucher,
    pointsRulePerAmount,
  } = useStore();
  const t = copy[language];

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleRedeem = (id: string) => {
    const res = redeemVoucher(id);
    setFeedback(res.message);
  };

  const tierBenefits = [
    {
      tier: 'Member',
      reqId: 'Gratis daftar (Rp0)',
      reqEn: 'Free registration (Rp0)',
      perksId: '1 poin tiap kelipatan aturan admin, akses voucher Member, promo ulang tahun.',
      perksEn: 'Standard points earn rate, Member vouchers, birthday reward.',
    },
    {
      tier: 'Silver',
      reqId: 'Belanja akumulasi ≥ Rp500.000',
      reqEn: 'Cumulative spend ≥ Rp500,000',
      perksId: 'Akses voucher Pastry Silver, prioritas pick up simulasi, bonus 20 poin kenaikan tier.',
      perksEn: 'Silver pastry voucher access, simulated priority pickup, 20-point tier bonus.',
    },
    {
      tier: 'Gold',
      reqId: 'Belanja akumulasi ≥ Rp1.500.000',
      reqEn: 'Cumulative spend ≥ Rp1,500,000',
      perksId: 'Voucher Gold Rp25.000, undangan event komunitas, dan reward ulang tahun spesial.',
      perksEn: 'Gold Rp25,000 bundle credit, community workshop invites, special birthday perks.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-[#5F7464] dark:text-[#96B39C]">
          After Hour Rewards · Demo Data
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
          {t.nav.loyalty}
        </h1>
        <p className="text-sm sm:text-base text-[#5A473D] dark:text-[#CFC3B6]">
          {language === 'id'
            ? `Aturan aktif saat ini: setiap ${formatIDR(pointsRulePerAmount)} transaksi simulatif yang memenuhi syarat mendapatkan 1 poin. Seluruh data di halaman ini adalah data demo.`
            : `Active rule: every ${formatIDR(pointsRulePerAmount)} of eligible simulated spend earns 1 point. All member profiles shown are demo accounts.`}
        </p>
      </div>

      {/* Member Card or Demo Login/Register */}
      {!member ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-semibold text-lg">{language === 'id' ? 'Masuk Akun Demo' : 'Sign In with Demo Account'}</h2>
            <p className="text-xs text-[#5A473D] dark:text-[#CFC3B6]">
              {language === 'id'
                ? 'Gunakan akun demo Nadia Pratama (Silver · 64 Poin) untuk mencoba penukaran voucher dan poin.'
                : 'Use demo profile Nadia Pratama (Silver · 64 Points) to explore point accrual and voucher redemptions.'}
            </p>
            <button
              onClick={() => loginDemoMember()}
              className="px-5 py-2.5 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] text-xs font-semibold"
            >
              {language === 'id' ? 'Masuk sebagai Nadia (Demo)' : 'Sign In as Nadia (Demo)'}
            </button>
          </div>

          <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-semibold text-lg">{language === 'id' ? 'Daftar Member Demo Baru' : 'Register New Demo Member'}</h2>
            <div className="space-y-3 text-xs">
              <input
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder={language === 'id' ? 'Nama Lengkap' : 'Full Name'}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              />
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="email@demo.sim"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              />
              <button
                onClick={() => loginDemoMember(regName, regEmail)}
                className="px-5 py-2.5 rounded-lg bg-[#5F7464] text-white font-semibold"
              >
                {language === 'id' ? 'Buat ID Member Demo' : 'Create Demo Member ID'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-[#2C1E16] text-[#FAF7F2] p-6 space-y-5 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-[#D9B282] font-semibold">AFTER HOUR REWARDS</p>
                <h2 className="font-display text-2xl font-semibold mt-1">{member.name}</h2>
                <p className="font-mono text-xs text-[#CFC3B6] mt-0.5">ID: {member.memberId}</p>
              </div>
              <button
                onClick={logoutMember}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white/10 text-xs hover:bg-white/20"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{language === 'id' ? 'Keluar' : 'Sign Out'}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/15">
              <div>
                <p className="text-[11px] text-[#CFC3B6]">Tier</p>
                <p className="font-semibold text-base flex items-center gap-1 mt-0.5">
                  <Award className="w-4 h-4 text-[#96B39C]" />
                  <span>{member.tier}</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#CFC3B6]">{language === 'id' ? 'Poin Aktif' : 'Points'}</p>
                <p className="font-mono tabular-nums font-semibold text-xl mt-0.5">{member.points}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#CFC3B6]">{language === 'id' ? 'Akumulasi' : 'Spend'}</p>
                <p className="font-mono tabular-nums font-semibold text-sm mt-1">
                  {formatIDR(member.lifetimeSpend)}
                </p>
              </div>
            </div>

            <div className="text-xs text-[#CFC3B6] flex items-center gap-2 bg-white/5 rounded-lg p-3">
              <Gift className="w-4 h-4 text-[#96B39C] shrink-0" />
              <span>
                {language === 'id'
                  ? 'Promo Ulang Tahun Aktif (Desember): Klaim kode BDAYRUANG di daftar voucher.'
                  : 'Birthday Month Reward (December): Claim code BDAYRUANG below.'}
              </span>
            </div>
          </div>

          {/* Points History */}
          <div className="lg:col-span-7 rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h3 className="font-semibold text-base">{language === 'id' ? 'Riwayat Poin Transaksi' : 'Points Transaction History'}</h3>
            <div className="divide-y divide-[#E8DFD1] dark:divide-[#2E231C]">
              {loyaltyTx.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-medium text-[#231812] dark:text-[#FAF7F2]">
                      {language === 'id' ? tx.descriptionId : tx.descriptionEn}
                    </p>
                    <p className="text-[#7A685C] font-mono mt-0.5">{tx.date}</p>
                  </div>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      tx.pointsChange >= 0 ? 'text-[#5F7464]' : 'text-[#B94A3E]'
                    }`}
                  >
                    {tx.pointsChange >= 0 ? `+${tx.pointsChange}` : tx.pointsChange} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Vouchers */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold">
            {language === 'id' ? 'Katalog Voucher & Penukaran Poin' : 'Vouchers & Points Redemption'}
          </h2>
          {feedback && <p className="text-xs font-semibold text-[#5F7464]">{feedback}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {vouchers.map((v) => (
            <div
              key={v.id}
              className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#5F7464] font-semibold">
                  <span>{v.minTier}+</span>
                  <span className="font-mono">{v.pointsCost === 0 ? 'Birthday' : `${v.pointsCost} pts`}</span>
                </div>
                <h3 className="font-semibold text-sm text-[#231812] dark:text-[#FAF7F2]">
                  {language === 'id' ? v.titleId : v.titleEn}
                </h3>
                <p className="text-[11px] text-[#7A685C] dark:text-[#A39588] leading-relaxed">
                  {language === 'id' ? v.termsId : v.termsEn}
                </p>
                <p className="text-[11px] font-mono text-[#7A685C]">
                  {language === 'id' ? 'Berlaku s/d' : 'Valid until'}: {v.expiresAt}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E8DFD1] dark:border-[#2E231C] flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold">{v.code}</span>
                <button
                  disabled={v.redeemed}
                  onClick={() => handleRedeem(v.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] text-xs font-semibold disabled:opacity-40"
                >
                  {v.redeemed
                    ? language === 'id'
                      ? 'Terpakai'
                      : 'Used'
                    : language === 'id'
                    ? 'Tukar / Klaim'
                    : 'Redeem'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tier Matrix */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">
          {language === 'id' ? 'Ketentuan Tingkatan Membership' : 'Membership Tiers & Benefits'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tierBenefits.map((tb) => (
            <div
              key={tb.tier}
              className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-2"
            >
              <h3 className="font-display text-lg font-semibold">{tb.tier}</h3>
              <p className="text-xs font-semibold text-[#5F7464]">
                {language === 'id' ? tb.reqId : tb.reqEn}
              </p>
              <p className="text-xs text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
                {language === 'id' ? tb.perksId : tb.perksEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
