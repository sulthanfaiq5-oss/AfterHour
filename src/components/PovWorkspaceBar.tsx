import React from 'react';
import { Lock, Store, Unlock, UserCheck, Wifi } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../data/i18n';
import { AdminRole } from '../types';

export const PovWorkspaceBar: React.FC = () => {
  const {
    language,
    povMode,
    setPovMode,
    adminRole,
    setAdminRole,
    orders,
    accounting,
    member,
    navigate,
    setIsCartOpen,
    sellerPinStatus,
    lockSellerPov,
    isCloudAdmin,
  } = useStore();

  const activeOrders = orders.filter((o) => o.status !== 'Completed');

  return (
    <div className="bg-[#F3E8DF] dark:bg-[#220F12] border-b border-[#E5D3C7] dark:border-[#36171B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center p-0.5 rounded-xl bg-[#E8D7CA] dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22]"
            role="group"
            aria-label="Perspective switch"
          >
            <button
              onClick={() => setPovMode('buyer')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                povMode === 'buyer'
                  ? 'bg-[#4D1B20] text-[#FAF4EE] dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                  : 'text-[#6B4649] dark:text-[#D9C2B6] hover:text-[#3A1519]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{language === 'id' ? 'POV Pembeli' : 'Buyer POV'}</span>
            </button>

            <button
              onClick={() => setPovMode('seller')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                povMode === 'seller'
                  ? 'bg-[#7C2D36] text-white'
                  : 'text-[#6B4649] dark:text-[#D9C2B6] hover:text-[#3A1519]'
              }`}
            >
              {sellerPinStatus.pinUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <Store className="w-3.5 h-3.5" />
              <span>{language === 'id' ? 'POV Penjual (PIN)' : 'Seller POV (PIN)'}</span>
            </button>
          </div>

          <span className="text-xs text-[#6B4649] dark:text-[#D9C2B6]">
            {povMode === 'buyer'
              ? language === 'id'
                ? 'Tampilan pelanggan: pesan langsung tersinkron ke kasir secara real-time.'
                : 'Customer view: orders sync live to seller counter in real time.'
              : sellerPinStatus.pinUnlocked
              ? language === 'id'
                ? 'Tampilan penjual terbuka: kelola antrean masuk, harga menu, & kas.'
                : 'Seller unlocked: manage live order queue, menu pricing, & ledger.'
              : language === 'id'
              ? 'Masukkan PIN khusus untuk membuka akses penjual.'
              : 'Enter Seller PIN to unlock seller operations.'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {povMode === 'buyer' ? (
            <>
              {member && (
                <button
                  onClick={() => navigate('loyalty')}
                  className="text-[#4D1B20] dark:text-[#E8D5C4] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  {member.name.replace(' (Demo)', '')} · {member.tier} ({member.points} pts)
                </button>
              )}
              {orders.length > 0 && (
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#7C2D36] dark:text-[#D9B282] underline underline-offset-4 whitespace-nowrap"
                >
                  <Wifi className="w-3.5 h-3.5 text-[#1E6B43] dark:text-[#7CE0A8]" />
                  <span>
                    {language === 'id'
                      ? `Pesanan Saya (${orders[0].orderNumber}: ${orders[0].status})`
                      : `My Order (${orders[0].orderNumber}: ${orders[0].status})`}
                  </span>
                </button>
              )}
            </>
          ) : sellerPinStatus.pinUnlocked ? (
            <>
              <div className="flex items-center gap-1.5">
                <span className="text-[#7D585B] dark:text-[#BFA498]">
                  {language === 'id' ? 'Peran:' : 'Role:'}
                </span>
                <select
                  value={adminRole}
                  onChange={(e) => setAdminRole(e.target.value as AdminRole)}
                  aria-label="Seller role"
                  className="px-2.5 py-1 rounded-lg bg-[#FAF4EE] dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-xs font-semibold"
                >
                  {(['Owner', 'Manager', 'Cashier', 'Barista/Kitchen', 'Finance'] as AdminRole[]).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <span className="text-[#7D585B] hidden md:inline" aria-hidden="true">·</span>
              <button
                onClick={() => navigate('admin')}
                className="font-semibold text-[#3A1519] dark:text-[#FAF4EE] hover:underline underline-offset-4 whitespace-nowrap"
              >
                {language === 'id' ? `Antrean Aktif: ${activeOrders.length}` : `Active Queue: ${activeOrders.length}`}
              </button>
              <span className="text-[#7D585B] hidden md:inline" aria-hidden="true">·</span>
              <button
                onClick={() => navigate('accounting')}
                className="font-mono tabular-nums font-semibold text-[#7C2D36] dark:text-[#D9B282] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Kas: {formatIDR(accounting.cashBalance)}
              </button>
              {isCloudAdmin && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E6B43] dark:text-[#7CE0A8]">
                  <Wifi className="w-3 h-3" />
                  <span>Live</span>
                </span>
              )}
              <button
                onClick={lockSellerPov}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#4D1B20]/10 dark:bg-white/10 text-[11px] font-semibold hover:bg-[#4D1B20]/20"
              >
                <Lock className="w-3 h-3" />
                <span>{language === 'id' ? 'Kunci' : 'Lock'}</span>
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C2D36] dark:text-[#D9B282]">
              <Lock className="w-3.5 h-3.5" />
              <span>{language === 'id' ? 'Memerlukan PIN Penjual' : 'Seller PIN Required'}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
