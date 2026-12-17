import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';

type AccountingTab =
  | 'overview'
  | 'journal'
  | 'ledger'
  | 'trial'
  | 'statements'
  | 'coa';

export const AccountingDashboardPage: React.FC = () => {
  const { language, accounts, journalEntries, addJournalEntry, accounting } = useStore();
  const t = copy[language];

  const [activeTab, setActiveTab] = useState<AccountingTab>('overview');
  const [activeCycleStep, setActiveCycleStep] = useState<number>(1);
  const [periodFilter, setPeriodFilter] = useState<'all' | 'regular' | 'adjusting' | 'pos'>('all');

  // Manual Journal Form
  const [jeDesc, setJeDesc] = useState('');
  const [jeDebitAcc, setJeDebitAcc] = useState('1101');
  const [jeCreditAcc, setJeCreditAcc] = useState('4101');
  const [jeAmount, setJeAmount] = useState(500000);
  const [jeType, setJeType] = useState<'Regular' | 'Adjusting'>('Regular');
  const [jeMsg, setJeMsg] = useState('');

  const filteredJournal = useMemo(() => {
    return journalEntries.filter((je) => {
      if (periodFilter === 'regular') return je.entryType === 'Regular';
      if (periodFilter === 'adjusting') return je.entryType === 'Adjusting';
      if (periodFilter === 'pos') return je.source === 'POS Order';
      return true;
    });
  }, [journalEntries, periodFilter]);

  const handleAddManualJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jeDesc.trim() || jeAmount <= 0) return;
    const res = addJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      descriptionId: jeDesc.trim(),
      descriptionEn: jeDesc.trim(),
      entryType: jeType,
      source: 'Manual',
      lines: [
        { accountCode: jeDebitAcc, debit: jeAmount, credit: 0 },
        { accountCode: jeCreditAcc, debit: 0, credit: jeAmount },
      ],
    });
    if (res.ok) {
      setJeDesc('');
      setJeMsg(language === 'id' ? 'Jurnal berhasil diposting dan seimbang.' : 'Balanced entry posted.');
    } else {
      setJeMsg(res.error ?? 'Error');
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['TxNumber', 'Date', 'Type', 'Source', 'AccountCode', 'AccountName', 'Debit', 'Credit', 'Description'],
    ];
    journalEntries.forEach((je) => {
      je.lines.forEach((l) => {
        const acc = accounts.find((a) => a.code === l.accountCode);
        rows.push([
          je.txNumber,
          je.date,
          je.entryType,
          je.source,
          l.accountCode,
          acc ? acc.nameEn : l.accountCode,
          String(l.debit),
          String(l.credit),
          `"${je.descriptionId.replace(/"/g, '""')}"`,
        ]);
      });
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'after_hour_journal_2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const cycleSteps = [
    { step: 1, titleId: 'Analisis Transaksi', titleEn: 'Transaction Analysis', tab: 'journal' as AccountingTab },
    { step: 2, titleId: 'Jurnal Umum', titleEn: 'General Journal', tab: 'journal' as AccountingTab },
    { step: 3, titleId: 'Buku Besar', titleEn: 'General Ledger', tab: 'ledger' as AccountingTab },
    { step: 4, titleId: 'Neraca Saldo', titleEn: 'Trial Balance', tab: 'trial' as AccountingTab },
    { step: 5, titleId: 'Penyesuaian & NSSP', titleEn: 'Adjusting & Adjusted TB', tab: 'trial' as AccountingTab },
    { step: 6, titleId: 'Laporan & Penutup', titleEn: 'Statements & Closing', tab: 'statements' as AccountingTab },
  ];

  // Unadjusted Trial Balance vs Adjusted Trial Balance
  const unadjustedBalances = useMemo(() => {
    const map: Record<string, { debit: number; credit: number }> = {};
    accounts.forEach((a) => (map[a.code] = { debit: 0, credit: 0 }));
    journalEntries
      .filter((je) => je.entryType === 'Regular')
      .forEach((je) => {
        je.lines.forEach((l) => {
          if (!map[l.accountCode]) map[l.accountCode] = { debit: 0, credit: 0 };
          map[l.accountCode].debit += l.debit;
          map[l.accountCode].credit += l.credit;
        });
      });
    return map;
  }, [accounts, journalEntries]);

  const unadjustedTotals = useMemo(() => {
    let dr = 0;
    let cr = 0;
    accounts.forEach((a) => {
      const m = unadjustedBalances[a.code];
      const net = a.normalBalance === 'Debit' ? m.debit - m.credit : m.credit - m.debit;
      if (a.normalBalance === 'Debit') {
        if (net >= 0) dr += net;
        else cr += Math.abs(net);
      } else {
        if (net >= 0) cr += net;
        else dr += Math.abs(net);
      }
    });
    return { dr, cr };
  }, [accounts, unadjustedBalances]);

  const adjustedTotals = useMemo(() => {
    let dr = 0;
    let cr = 0;
    accounts.forEach((a) => {
      const bal = accounting.accountBalances[a.code]?.balance ?? 0;
      if (a.normalBalance === 'Debit') {
        if (bal >= 0) dr += bal;
        else cr += Math.abs(bal);
      } else {
        if (bal >= 0) cr += bal;
        else dr += Math.abs(bal);
      }
    });
    return { dr, cr };
  }, [accounts, accounting.accountBalances]);

  const equationBalanced = Math.round(accounting.totalAssets) === Math.round(accounting.totalLiabilities + accounting.totalEquity);
  const journalBalanced = accounting.totalJournalDebits === accounting.totalJournalCredits;

  const chartMax = Math.max(accounting.totalRevenue, accounting.cogs + accounting.operatingExpenses, 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8DFD1] dark:border-[#2C211B] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#5F7464] dark:text-[#96B39C]">
            {language === 'id' ? 'Siklus Akuntansi 6 Langkah · Data Terpadu Simulasi' : '6-Step Accounting Cycle · Unified Simulated Ledger'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
            {t.nav.accounting}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A473D] dark:text-[#CFC3B6] pt-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#5F7464]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Debit = Credit ({journalBalanced ? 'Balanced' : 'Mismatch'})
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#5F7464]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Assets = Liabilities + Equity ({equationBalanced ? 'Balanced' : 'Check'})
            </span>
          </div>
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{t.common.exportCsv}</span>
        </button>
      </div>

      {/* 6-Step Accounting Cycle Interactive Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {cycleSteps.map((cs) => (
          <button
            key={cs.step}
            onClick={() => {
              setActiveCycleStep(cs.step);
              setActiveTab(cs.tab);
            }}
            className={`p-3 rounded-xl border text-left transition-colors ${
              activeCycleStep === cs.step
                ? 'bg-[#2C1E16] text-white border-[#2C1E16] dark:bg-[#5F7464] dark:border-[#5F7464]'
                : 'bg-[#F4EFE6] dark:bg-[#1D1612] border-[#E8DFD1] dark:border-[#2E231C]'
            }`}
          >
            <div className="font-mono text-[11px] opacity-80">0{cs.step}</div>
            <div className="text-xs font-semibold mt-0.5">
              {language === 'id' ? cs.titleId : cs.titleEn}
            </div>
          </button>
        ))}
      </div>

      {/* KPI Strip (All required KPIs) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Revenue', val: formatIDR(accounting.totalRevenue) },
          { label: 'COGS (HPP)', val: formatIDR(accounting.cogs) },
          { label: 'Gross Profit', val: formatIDR(accounting.grossProfit) },
          { label: 'Operating Expenses', val: formatIDR(accounting.operatingExpenses) },
          { label: 'Net Income', val: formatIDR(accounting.netIncome) },
          { label: 'Cash Balance', val: formatIDR(accounting.cashBalance) },
          { label: 'Inventory Value', val: formatIDR(accounting.inventoryValue) },
          { label: 'Current Ratio', val: `${accounting.currentRatio.toFixed(2)}x` },
          { label: 'Gross Margin', val: `${accounting.grossProfitMargin.toFixed(1)}%` },
          { label: 'Net Margin', val: `${accounting.netProfitMargin.toFixed(1)}%` },
          { label: 'Break-Even Sales', val: formatIDR(accounting.breakEvenSales) },
          { label: 'Total Assets', val: formatIDR(accounting.totalAssets) },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-4"
          >
            <p className="text-[11px] text-[#7A685C] dark:text-[#A39588]">{k.label}</p>
            <p className="font-mono tabular-nums text-sm sm:text-base font-semibold mt-1 text-[#231812] dark:text-[#FAF7F2]">
              {k.val}
            </p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'overview', labelId: 'Ringkasan & Grafik', labelEn: 'Overview & Chart' },
            { id: 'journal', labelId: 'Jurnal Umum', labelEn: 'General Journal' },
            { id: 'ledger', labelId: 'Buku Besar', labelEn: 'General Ledger' },
            { id: 'trial', labelId: 'Neraca Saldo & Penyesuaian', labelEn: 'Trial Balance & Adj.' },
            { id: 'statements', labelId: 'Laporan Keuangan & Penutup', labelEn: 'Financial Statements' },
            { id: 'coa', labelId: 'Bagan Akun (COA)', labelEn: 'Chart of Accounts' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold ${
              activeTab === tab.id
                ? 'bg-[#5F7464] text-white'
                : 'bg-[#F4EFE6] dark:bg-[#1D1612] text-[#5A473D] dark:text-[#CFC3B6]'
            }`}
          >
            {language === 'id' ? tab.labelId : tab.labelEn}
          </button>
        ))}
      </div>

      {/* TAB: Overview & Revenue/Expense SVG Chart */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Perbandingan Pendapatan vs Beban (Sumber Jurnal Terpadu)' : 'Revenue vs Expenses (Unified Ledger)'}
            </h2>
            <svg viewBox="0 0 520 220" className="w-full h-56">
              {[
                { label: 'Revenue', val: accounting.totalRevenue, color: '#5F7464', x: 40 },
                { label: 'COGS', val: accounting.cogs, color: '#8C6A54', x: 160 },
                { label: 'OpEx', val: accounting.operatingExpenses, color: '#B57B5A', x: 280 },
                { label: 'Net Income', val: Math.max(0, accounting.netIncome), color: '#2C1E16', x: 400 },
              ].map((bar) => {
                const h = Math.max(8, Math.round((bar.val / chartMax) * 145));
                const y = 175 - h;
                return (
                  <g key={bar.label}>
                    <rect x={bar.x} y={y} width="72" height={h} rx="6" fill={bar.color} />
                    <text x={bar.x + 36} y={y - 8} textAnchor="middle" fontSize="10" fill="currentColor" className="font-mono">
                      {(bar.val / 1000000).toFixed(1)}M
                    </text>
                    <text x={bar.x + 36} y={196} textAnchor="middle" fontSize="11" fill="currentColor">
                      {bar.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4 text-xs">
            <h2 className="font-semibold text-base">
              {language === 'id' ? 'Prinsip Kepatuhan Akuntansi' : 'Accounting Integrity Safeguards'}
            </h2>
            <ul className="space-y-2.5 text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
              <li>• {language === 'id' ? 'Modal pemilik (Rp150jt) dicatat sebagai Ekuitas (3101), bukan Pendapatan.' : 'Owner capital is strictly Equity (3101), never Revenue.'}</li>
              <li>• {language === 'id' ? 'Mesin kopi (Rp48jt) dikapitalisasi sebagai Aset Tetap (1201) dan disusutkan (5204/1202).' : 'Coffee machinery is capitalized as Fixed Asset (1201) and depreciated monthly.'}</li>
              <li>• {language === 'id' ? 'Arus Kas dibedakan dari Laba Bersih melalui penyesuaian non-kas & modal kerja.' : 'Cash Flow is explicitly reconciled separately from accrual Net Income.'}</li>
              <li>• {language === 'id' ? 'Seluruh laporan keuangan dihitung langsung dari data jurnal yang sama.' : 'Every statement derives dynamically from the single shared journal ledger.'}</li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB: General Journal */}
      {activeTab === 'journal' && (
        <div className="space-y-6">
          {/* Manual Entry Form */}
          <form
            onSubmit={handleAddManualJournal}
            className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#5F7464]" />
                <span>{language === 'id' ? 'Tambah Jurnal Transaksi Baru' : 'Add Balanced Journal Entry'}</span>
              </h3>
              {jeMsg && <span className="text-xs font-semibold text-[#5F7464]">{jeMsg}</span>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
              <input
                type="text"
                required
                value={jeDesc}
                onChange={(e) => setJeDesc(e.target.value)}
                placeholder={language === 'id' ? 'Keterangan transaksi...' : 'Transaction description...'}
                className="lg:col-span-2 px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              />
              <select
                value={jeDebitAcc}
                onChange={(e) => setJeDebitAcc(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              >
                {accounts.map((a) => (
                  <option key={a.code} value={a.code}>
                    Dr {a.code} {a.nameId}
                  </option>
                ))}
              </select>
              <select
                value={jeCreditAcc}
                onChange={(e) => setJeCreditAcc(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              >
                {accounts.map((a) => (
                  <option key={a.code} value={a.code}>
                    Cr {a.code} {a.nameId}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1000}
                step={1000}
                value={jeAmount}
                onChange={(e) => setJeAmount(Number(e.target.value))}
                className="px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] font-mono tabular-nums"
              />
              <div className="flex gap-2">
                <select
                  value={jeType}
                  onChange={(e) => setJeType(e.target.value as 'Regular' | 'Adjusting')}
                  className="px-2 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
                >
                  <option value="Regular">Regular</option>
                  <option value="Adjusting">Adjusting</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] font-semibold">
                  Post
                </button>
              </div>
            </div>
          </form>

          {/* Period / Type Filter */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All Transactions' },
                { id: 'regular', label: 'Regular Entries' },
                { id: 'adjusting', label: 'Adjusting Entries' },
                { id: 'pos', label: 'Online Orders (Website)' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setPeriodFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  periodFilter === f.id ? 'bg-[#2C1E16] text-white dark:bg-[#5F7464]' : 'bg-[#F4EFE6] dark:bg-[#1D1612]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#EFE7DA] dark:bg-[#241B16]">
                <tr>
                  <th className="px-4 py-3">No. Transaksi & Tanggal</th>
                  <th className="px-4 py-3">Akun & Keterangan</th>
                  <th className="px-4 py-3 text-right">Debit</th>
                  <th className="px-4 py-3 text-right">Kredit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD1] dark:divide-[#2E231C]">
                {filteredJournal.map((je) =>
                  je.lines.map((line, idx) => {
                    const acc = accounts.find((a) => a.code === line.accountCode);
                    return (
                      <tr key={`${je.id}-${idx}`}>
                        <td className="px-4 py-2.5 font-mono text-[#7A685C] align-top">
                          {idx === 0 ? (
                            <>
                              <div className="font-semibold text-[#231812] dark:text-[#FAF7F2]">{je.txNumber}</div>
                              <div>{je.date} · {je.entryType}</div>
                            </>
                          ) : (
                            ''
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className={`font-semibold ${line.credit > 0 ? 'pl-6' : ''}`}>
                            {line.accountCode} — {language === 'id' ? acc?.nameId : acc?.nameEn}
                          </div>
                          {idx === 0 && (
                            <div className="text-[#7A685C] mt-0.5">
                              {language === 'id' ? je.descriptionId : je.descriptionEn}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          {line.debit > 0 ? formatIDR(line.debit) : '-'}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          {line.credit > 0 ? formatIDR(line.credit) : '-'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot className="bg-[#EFE7DA] dark:bg-[#241B16] font-semibold">
                <tr>
                  <td colSpan={2} className="px-4 py-3 text-right">Total Jurnal</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatIDR(accounting.totalJournalDebits)}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatIDR(accounting.totalJournalCredits)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* TAB: General Ledger */}
      {activeTab === 'ledger' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {accounts.map((acc) => {
            const bal = accounting.accountBalances[acc.code];
            if (!bal || (bal.debit === 0 && bal.credit === 0)) return null;
            return (
              <div
                key={acc.code}
                className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-5 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between border-b border-[#E8DFD1] dark:border-[#2E231C] pb-2">
                  <div>
                    <span className="font-mono font-semibold text-[#5F7464]">{acc.code}</span>
                    <h3 className="font-semibold text-sm">{language === 'id' ? acc.nameId : acc.nameEn}</h3>
                  </div>
                  <span className="text-[11px] text-[#7A685C]">{acc.type} ({acc.normalBalance})</span>
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                  <div>
                    <span className="text-[#7A685C] block">Total Debit</span>
                    <span>{formatIDR(bal.debit)}</span>
                  </div>
                  <div>
                    <span className="text-[#7A685C] block">Total Credit</span>
                    <span>{formatIDR(bal.credit)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#7A685C] block">Saldo Akhir</span>
                    <span className="font-semibold">{formatIDR(bal.balance)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: Trial Balance & Adjusted Trial Balance */}
      {activeTab === 'trial' && (
        <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#EFE7DA] dark:bg-[#241B16]">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Akun</th>
                <th className="px-4 py-3 text-right">NS Sebelum (Dr)</th>
                <th className="px-4 py-3 text-right">NS Sebelum (Cr)</th>
                <th className="px-4 py-3 text-right">NS Disesuaikan (Dr)</th>
                <th className="px-4 py-3 text-right">NS Disesuaikan (Cr)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD1] dark:divide-[#2E231C]">
              {accounts.map((acc) => {
                const raw = unadjustedBalances[acc.code] ?? { debit: 0, credit: 0 };
                const unadjNet = acc.normalBalance === 'Debit' ? raw.debit - raw.credit : raw.credit - raw.debit;
                const adjNet = accounting.accountBalances[acc.code]?.balance ?? 0;
                if (unadjNet === 0 && adjNet === 0) return null;

                const unadjDr = (acc.normalBalance === 'Debit' && unadjNet >= 0) || (acc.normalBalance === 'Credit' && unadjNet < 0) ? Math.abs(unadjNet) : 0;
                const unadjCr = (acc.normalBalance === 'Credit' && unadjNet >= 0) || (acc.normalBalance === 'Debit' && unadjNet < 0) ? Math.abs(unadjNet) : 0;

                const adjDr = (acc.normalBalance === 'Debit' && adjNet >= 0) || (acc.normalBalance === 'Credit' && adjNet < 0) ? Math.abs(adjNet) : 0;
                const adjCr = (acc.normalBalance === 'Credit' && adjNet >= 0) || (acc.normalBalance === 'Debit' && adjNet < 0) ? Math.abs(adjNet) : 0;

                return (
                  <tr key={acc.code}>
                    <td className="px-4 py-2.5 font-mono">{acc.code}</td>
                    <td className="px-4 py-2.5 font-medium">{language === 'id' ? acc.nameId : acc.nameEn}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">{unadjDr ? formatIDR(unadjDr) : '-'}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">{unadjCr ? formatIDR(unadjCr) : '-'}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">{adjDr ? formatIDR(adjDr) : '-'}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">{adjCr ? formatIDR(adjCr) : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-[#EFE7DA] dark:bg-[#241B16] font-semibold">
              <tr>
                <td colSpan={2} className="px-4 py-3 text-right">Total Seimbang</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{formatIDR(unadjustedTotals.dr)}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{formatIDR(unadjustedTotals.cr)}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{formatIDR(adjustedTotals.dr)}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{formatIDR(adjustedTotals.cr)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* TAB: Financial Statements & Closing Entries */}
      {activeTab === 'statements' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          {/* Income Statement */}
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
            <h3 className="font-display text-lg font-semibold">
              {language === 'id' ? 'Laporan Laba Rugi (Income Statement)' : 'Income Statement'}
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Pendapatan Penjualan Tunai (4101)</span>
                <span className="font-mono tabular-nums">{formatIDR(accounting.accountBalances['4101']?.balance ?? 0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Pendapatan Penjualan Website (4102)</span>
                <span className="font-mono tabular-nums">{formatIDR(accounting.accountBalances['4102']?.balance ?? 0)}</span>
              </div>
              <div className="flex justify-between font-semibold border-t border-[#E8DFD1] pt-1.5">
                <span>Total Revenue</span>
                <span className="font-mono tabular-nums">{formatIDR(accounting.totalRevenue)}</span>
              </div>
              <div className="flex justify-between text-[#B94A3E]">
                <span>HPP / Cost of Goods Sold (5101)</span>
                <span className="font-mono tabular-nums">({formatIDR(accounting.cogs)})</span>
              </div>
              <div className="flex justify-between font-semibold border-t border-[#E8DFD1] pt-1.5">
                <span>Gross Profit (Laba Kotor)</span>
                <span className="font-mono tabular-nums">{formatIDR(accounting.grossProfit)}</span>
              </div>
              <div className="flex justify-between text-[#B94A3E]">
                <span>Total Beban Operasional (5201–5205)</span>
                <span className="font-mono tabular-nums">({formatIDR(accounting.operatingExpenses)})</span>
              </div>
              <div className="flex justify-between text-sm font-semibold border-t-2 border-[#2C1E16] dark:border-[#E8DFD1] pt-2">
                <span>Net Income (Laba Bersih)</span>
                <span className="font-mono tabular-nums">{formatIDR(accounting.netIncome)}</span>
              </div>
            </div>
          </div>

          {/* Balance Sheet */}
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
            <h3 className="font-display text-lg font-semibold">
              {language === 'id' ? 'Laporan Posisi Keuangan (Neraca)' : 'Balance Sheet'}
            </h3>
            <div className="space-y-2">
              <p className="font-semibold text-[#5F7464]">Aset (Assets)</p>
              <div className="flex justify-between"><span>Kas & Bank (1101)</span><span className="font-mono tabular-nums">{formatIDR(accounting.cashBalance)}</span></div>
              <div className="flex justify-between"><span>Persediaan (1103)</span><span className="font-mono tabular-nums">{formatIDR(accounting.inventoryValue)}</span></div>
              <div className="flex justify-between"><span>Peralatan Bersih (1201 - 1202)</span><span className="font-mono tabular-nums">{formatIDR(accounting.netEquipment)}</span></div>
              <div className="flex justify-between font-semibold border-t border-[#E8DFD1] pt-1.5">
                <span>Total Aset</span><span className="font-mono tabular-nums">{formatIDR(accounting.totalAssets)}</span>
              </div>

              <p className="font-semibold text-[#5F7464] pt-2">Liabilitas & Ekuitas</p>
              <div className="flex justify-between"><span>Total Liabilitas (2101–2102)</span><span className="font-mono tabular-nums">{formatIDR(accounting.totalLiabilities)}</span></div>
              <div className="flex justify-between"><span>Modal Pemilik (3101)</span><span className="font-mono tabular-nums">{formatIDR(accounting.accountBalances['3101']?.balance ?? 0)}</span></div>
              <div className="flex justify-between"><span>Laba Periode Berjalan</span><span className="font-mono tabular-nums">{formatIDR(accounting.netIncome)}</span></div>
              <div className="flex justify-between text-sm font-semibold border-t-2 border-[#2C1E16] dark:border-[#E8DFD1] pt-2">
                <span>Total Liabilitas + Ekuitas</span>
                <span className="font-mono tabular-nums">{formatIDR(accounting.totalLiabilities + accounting.totalEquity)}</span>
              </div>
            </div>
          </div>

          {/* Cash Flow Statement */}
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
            <h3 className="font-display text-lg font-semibold">
              {language === 'id' ? 'Laporan Arus Kas (Cash Flow Statement)' : 'Statement of Cash Flows'}
            </h3>
            <p className="text-[11px] text-[#7A685C]">
              {language === 'id'
                ? 'Menunjukkan perbedaan arus kas riil vs laba akrual (memperhitungkan penyusutan non-kas, persediaan, dan belanja modal).'
                : 'Distinguishes actual cash movement from accrual net income (adjusting non-cash depreciation, working capital, and CapEx).'}
            </p>
            <div className="space-y-2">
              <div className="flex justify-between"><span>Arus Kas Aktivitas Operasi</span><span className="font-mono tabular-nums">{formatIDR(accounting.operatingCashFlow)}</span></div>
              <div className="flex justify-between"><span>Arus Kas Aktivitas Investasi (Mesin Kopi)</span><span className="font-mono tabular-nums">{formatIDR(accounting.investingCashFlow)}</span></div>
              <div className="flex justify-between"><span>Arus Kas Aktivitas Pendanaan (Setoran Modal)</span><span className="font-mono tabular-nums">{formatIDR(accounting.financingCashFlow)}</span></div>
              <div className="flex justify-between text-sm font-semibold border-t-2 border-[#2C1E16] dark:border-[#E8DFD1] pt-2">
                <span>Saldo Kas Akhir (Sesuai Neraca)</span>
                <span className="font-mono tabular-nums">{formatIDR(accounting.cashBalance)}</span>
              </div>
            </div>
          </div>

          {/* Closing Entries Summary */}
          <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-3">
            <h3 className="font-display text-lg font-semibold">
              {language === 'id' ? 'Simulasi Jurnal Penutup (Closing Entries)' : 'Simulated Closing Entries'}
            </h3>
            <div className="space-y-2 font-mono">
              <div className="flex justify-between"><span>Dr 4101/4102 Pendapatan → Cr 3102 Ikhtisar Laba Rugi</span><span>{formatIDR(accounting.totalRevenue)}</span></div>
              <div className="flex justify-between"><span>Dr 3102 Ikhtisar Laba Rugi → Cr 5101–5205 Beban</span><span>{formatIDR(accounting.cogs + accounting.operatingExpenses)}</span></div>
              <div className="flex justify-between font-semibold border-t border-[#E8DFD1] pt-2">
                <span>Saldo Ditutup ke Modal / Laba Ditahan (3102)</span>
                <span>{formatIDR(accounting.netIncome)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Chart of Accounts */}
      {activeTab === 'coa' && (
        <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#EFE7DA] dark:bg-[#241B16]">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Akun (ID)</th>
                <th className="px-4 py-3">Account Name (EN)</th>
                <th className="px-4 py-3">Klasifikasi</th>
                <th className="px-4 py-3">Saldo Normal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD1] dark:divide-[#2E231C]">
              {accounts.map((a) => (
                <tr key={a.code}>
                  <td className="px-4 py-2.5 font-mono font-semibold">{a.code}</td>
                  <td className="px-4 py-2.5">{a.nameId}</td>
                  <td className="px-4 py-2.5 text-[#7A685C]">{a.nameEn}</td>
                  <td className="px-4 py-2.5">{a.type}</td>
                  <td className="px-4 py-2.5">{a.normalBalance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
