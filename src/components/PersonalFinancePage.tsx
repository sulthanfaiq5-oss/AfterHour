import React, { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../data/i18n';

export const PersonalFinancePage: React.FC = () => {
  const { language } = useStore();

  // 1. Monthly Budget Calculator (Hypothetical defaults)
  const [income, setIncome] = useState(6500000);
  const [needsSpend, setNeedsSpend] = useState(3200000);
  const [wantsSpend, setWantsSpend] = useState(1800000);

  // 2. Emergency Fund
  const [monthlyEssential, setMonthlyEssential] = useState(3200000);
  const [monthsTarget, setMonthsTarget] = useState(6);
  const [currentEmergency, setCurrentEmergency] = useState(7500000);

  // 3. Savings Goal
  const [goalAmount, setGoalAmount] = useState(24000000);
  const [currentSavings, setCurrentSavings] = useState(4000000);
  const [monthlyDeposit, setMonthlyDeposit] = useState(1250000);

  // 4. Debt Payoff
  const [debtBalance, setDebtBalance] = useState(10000000);
  const [annualRate, setAnnualRate] = useState(12);
  const [monthlyDebtPay, setMonthlyDebtPay] = useState(1000000);

  // 5. Retirement Simulation
  const [currentAge, setCurrentAge] = useState(24);
  const [retireAge, setRetireAge] = useState(55);
  const [monthlyInvest, setMonthlyInvest] = useState(1000000);
  const [expectedReturn, setExpectedReturn] = useState(8);

  const budgetSavings = income - needsSpend - wantsSpend;
  const emergencyTarget = monthlyEssential * monthsTarget;
  const emergencyGap = Math.max(0, emergencyTarget - currentEmergency);
  const goalMonths = monthlyDeposit > 0 ? Math.ceil(Math.max(0, goalAmount - currentSavings) / monthlyDeposit) : 0;

  const debtSim = useMemo(() => {
    let bal = debtBalance;
    const r = annualRate / 100 / 12;
    let months = 0;
    let totalInterest = 0;
    if (monthlyDebtPay <= bal * r && bal > 0) {
      return { months: Infinity, totalInterest: Infinity };
    }
    while (bal > 0 && months < 360) {
      const interest = bal * r;
      totalInterest += interest;
      bal = bal + interest - monthlyDebtPay;
      months++;
    }
    return { months, totalInterest: Math.round(totalInterest) };
  }, [debtBalance, annualRate, monthlyDebtPay]);

  const retirementTotal = useMemo(() => {
    const years = Math.max(1, retireAge - currentAge);
    const months = years * 12;
    const r = expectedReturn / 100 / 12;
    if (r === 0) return monthlyInvest * months;
    return Math.round(monthlyInvest * ((Math.pow(1 + r, months) - 1) / r));
  }, [currentAge, retireAge, monthlyInvest, expectedReturn]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5F7464] dark:text-[#96B39C]">
          <ShieldAlert className="w-4 h-4" />
          <span>
            {language === 'id'
              ? 'Terpisah 100% dari Kas & Laporan Keuangan Perusahaan AFTER HOUR'
              : 'Strictly Separated from AFTER HOUR Business Cash & Accounting'}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
          {language === 'id' ? 'Edukasi Keuangan Pribadi' : 'Personal Finance Education'}
        </h1>
        <p className="text-sm text-[#5A473D] dark:text-[#CFC3B6]">
          {language === 'id'
            ? 'Gunakan 5 kalkulator hipotetis di bawah ini untuk memisahkan kebutuhan vs keinginan, mengelola pinjaman & bunga, dan merencanakan masa depan—tanpa mencampur uang pribadi pemilik/pegawai ke kas usaha.'
            : 'Use these 5 hypothetical calculators to separate needs vs. wants, manage debt interest, and plan ahead—keeping personal funds strictly separate from business cash.'}
        </p>
      </div>

      {/* 5 Calculators Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Monthly Budget */}
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4 text-xs">
          <h2 className="font-display text-xl font-semibold">1. {language === 'id' ? 'Kalkulator Anggaran Bulanan (50/30/20)' : 'Monthly Budget Calculator'}</h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label>Pendapatan/bln</label>
              <input type="number" step={100000} value={income} onChange={(e) => setIncome(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Kebutuhan (Needs)</label>
              <input type="number" step={100000} value={needsSpend} onChange={(e) => setNeedsSpend(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Keinginan (Wants)</label>
              <input type="number" step={100000} value={wantsSpend} onChange={(e) => setWantsSpend(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] flex justify-between items-center">
            <span>Sisa Tabungan & Investasi:</span>
            <span className={`font-mono tabular-nums text-base font-semibold ${budgetSavings >= 0 ? 'text-[#5F7464]' : 'text-[#B94A3E]'}`}>
              {formatIDR(budgetSavings)} ({income > 0 ? Math.round((budgetSavings / income) * 100) : 0}%)
            </span>
          </div>
          <p className="text-[#7A685C]">
            Prinsip: Kebutuhan (sewa, makan pokok, transport) didahulukan sebelum keinginan (hiburan, jajan impulsif).
          </p>
        </div>

        {/* 2. Emergency Fund */}
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4 text-xs">
          <h2 className="font-display text-xl font-semibold">2. {language === 'id' ? 'Kalkulator Dana Darurat' : 'Emergency Fund Calculator'}</h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label>Pengeluaran Wajib</label>
              <input type="number" step={100000} value={monthlyEssential} onChange={(e) => setMonthlyEssential(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Target Bulan</label>
              <input type="number" min={3} max={12} value={monthsTarget} onChange={(e) => setMonthsTarget(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Tersedia Saat Ini</label>
              <input type="number" step={250000} value={currentEmergency} onChange={(e) => setCurrentEmergency(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] space-y-1">
            <div className="flex justify-between"><span>Target Ideal:</span><span className="font-mono font-semibold">{formatIDR(emergencyTarget)}</span></div>
            <div className="flex justify-between text-[#5F7464]"><span>Kekurangan Dana:</span><span className="font-mono font-semibold">{formatIDR(emergencyGap)}</span></div>
          </div>
        </div>

        {/* 3. Savings Goal */}
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4 text-xs">
          <h2 className="font-display text-xl font-semibold">3. {language === 'id' ? 'Kalkulator Target Tabungan' : 'Savings Goal Calculator'}</h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label>Target Dana</label>
              <input type="number" step={500000} value={goalAmount} onChange={(e) => setGoalAmount(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Saldo Awal</label>
              <input type="number" step={250000} value={currentSavings} onChange={(e) => setCurrentSavings(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Setoran/bln</label>
              <input type="number" step={100000} value={monthlyDeposit} onChange={(e) => setMonthlyDeposit(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] flex justify-between">
            <span>Estimasi Waktu Tercapai:</span>
            <span className="font-mono font-semibold text-[#5F7464]">{goalMonths} bulan</span>
          </div>
        </div>

        {/* 4. Debt Payoff */}
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4 text-xs">
          <h2 className="font-display text-xl font-semibold">4. {language === 'id' ? 'Kalkulator Pelunasan Utang & Bunga' : 'Debt Payoff Calculator'}</h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label>Pokok Utang</label>
              <input type="number" step={500000} value={debtBalance} onChange={(e) => setDebtBalance(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Bunga (%/thn)</label>
              <input type="number" min={0} max={60} value={annualRate} onChange={(e) => setAnnualRate(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
            <div>
              <label>Cicilan/bln</label>
              <input type="number" step={100000} value={monthlyDebtPay} onChange={(e) => setMonthlyDebtPay(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#E8DFD1] dark:border-[#382B23] space-y-1">
            {debtSim.months === Infinity ? (
              <p className="text-[#B94A3E] font-semibold">Cicilan bulanan lebih kecil daripada beban bunga. Naikkan cicilan!</p>
            ) : (
              <>
                <div className="flex justify-between"><span>Lunas Dalam:</span><span className="font-mono font-semibold">{debtSim.months} bulan</span></div>
                <div className="flex justify-between"><span>Total Bunga Dibayar:</span><span className="font-mono font-semibold text-[#B94A3E]">{formatIDR(debtSim.totalInterest)}</span></div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 5. Retirement Simulation */}
      <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4 text-xs">
        <h2 className="font-display text-xl font-semibold">5. {language === 'id' ? 'Simulasi Dana Pensiun (Compounding)' : 'Retirement Compounding Simulation'}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label>Usia Sekarang</label>
            <input type="number" min={18} max={60} value={currentAge} onChange={(e) => setCurrentAge(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
          </div>
          <div>
            <label>Target Usia Pensiun</label>
            <input type="number" min={35} max={75} value={retireAge} onChange={(e) => setRetireAge(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
          </div>
          <div>
            <label>Investasi Rutin / bln</label>
            <input type="number" step={100000} value={monthlyInvest} onChange={(e) => setMonthlyInvest(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
          </div>
          <div>
            <label>Asumsi Imbal Hasil (%/thn)</label>
            <input type="number" min={0} max={20} value={expectedReturn} onChange={(e) => setExpectedReturn(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums" />
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#2C1E16] text-[#FAF7F2] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>Estimasi Akumulasi Dana Pensiun ({Math.max(1, retireAge - currentAge)} tahun, hipotetis):</span>
          <span className="font-mono tabular-nums text-lg font-semibold text-[#96B39C]">{formatIDR(retirementTotal)}</span>
        </div>
      </div>
    </div>
  );
};
