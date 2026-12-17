import React, { useState } from 'react';
import { ExternalLink, Instagram, MessageCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy } from '../data/i18n';
import { CONTACT_CHANNELS, getWhatsAppUrl } from '../data/seedData';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  const { language, navigate } = useStore();
  const t = copy[language];
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="bg-[#230C0F] text-[#F0DFD0] border-t border-[#421A1F] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Logo className="w-8 h-8" />
              <span className="font-display text-lg font-semibold text-[#FAF4EE]">AFTER HOUR</span>
            </div>
            <p className="text-sm italic font-display text-[#D9B282] leading-relaxed">{t.tagline}</p>
            <p className="text-xs text-[#C6AFA3] leading-relaxed">{t.footer.desc}</p>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="font-semibold text-[#FAF4EE]">{t.footer.contactTitle}</h3>
            <p className="text-xs text-[#DECBC0]">Jl. Ruang Kreatif No. 18, Bandung (Simulasi)</p>
            <p className="text-xs text-[#DECBC0]">halo@afterhour.sim · QRIS NMID: ID1025460744028</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={getWhatsAppUrl(
                  language === 'id'
                    ? 'Halo AFTER HOUR! Saya ingin memesan / bertanya tentang menu.'
                    : 'Hello AFTER HOUR! I would like to ask or place an order.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E6B43] hover:bg-[#185736] text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{CONTACT_CHANNELS.whatsappDisplay}</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
              <a
                href={CONTACT_CHANNELS.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4D1B20] hover:bg-[#65242B] text-[#FAF4EE] border border-[#6E2D34] text-xs font-semibold transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#D9B282]" />
                <span>{CONTACT_CHANNELS.instagramHandle}</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            </div>
            <div className="pt-2">
              <p className="font-semibold text-xs text-[#FAF4EE]">{t.footer.hoursTitle}</p>
              <p className="text-xs text-[#DECBC0] mt-1">{t.footer.hoursSim}</p>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#FAF4EE]">{t.footer.exploreTitle}</h3>
            <ul className="space-y-2 text-xs text-[#DECBC0]">
              <li>
                <button onClick={() => navigate('menu')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.menu}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('bundles')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.bundles}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('mood-maker')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.moodMaker}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('latte-art')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.latteArt}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('event-art')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.eventArt}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('loyalty')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.loyalty}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#FAF4EE]">{t.footer.legalTitle}</h3>
            <ul className="space-y-2 text-xs text-[#DECBC0]">
              <li>
                <button onClick={() => navigate('about')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('business-insights')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.insights}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('admin')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.admin}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('accounting')} className="hover:text-[#D9B282] transition-colors">
                  {t.nav.accounting}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('contact')} className="hover:text-[#D9B282] transition-colors">
                  {t.footer.faq}
                </button>
              </li>
              <li>
                <button onClick={() => setPolicyModal('privacy')} className="hover:text-[#D9B282] transition-colors">
                  {t.footer.privacy}
                </button>
              </li>
              <li>
                <button onClick={() => setPolicyModal('terms')} className="hover:text-[#D9B282] transition-colors">
                  {t.footer.terms}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#421A1F] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#BFA498]">
          <p>{t.footer.simDisclaimer}</p>
          <p className="whitespace-nowrap shrink-0">© 2026 AFTER HOUR</p>
        </div>
      </div>

      {policyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="bg-[#FAF4EE] dark:bg-[#220F12] text-[#2A1215] dark:text-[#F5EBE2] rounded-2xl max-w-lg w-full p-6 border border-[#DAC2B3] dark:border-[#461D22] space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-lg font-semibold">
                {policyModal === 'privacy' ? t.footer.privacy : t.footer.terms}
              </h4>
              <button
                onClick={() => setPolicyModal(null)}
                className="p-1.5 rounded-xl hover:bg-[#F2E6DC] dark:hover:bg-[#311519]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {policyModal === 'privacy' ? (
              <p className="text-sm text-[#5E3A3D] dark:text-[#DECBC0] leading-relaxed">
                {language === 'id'
                  ? 'AFTER HOUR memproses preferensi mood, desain latte art, pilihan beans, dan data pesanan simulatif hanya untuk pengalaman aplikasi sesi berjalan. Tidak ada data kartu pembayaran riil yang dikumpulkan.'
                  : 'AFTER HOUR processes mood preferences, latte art previews, bean choices, and simulated order details strictly for this interactive session. No real payment credentials are stored.'}
              </p>
            ) : (
              <p className="text-sm text-[#5E3A3D] dark:text-[#DECBC0] leading-relaxed">
                {language === 'id'
                  ? 'Seluruh transaksi QRIS/POS, poin loyalitas, pelacakan pesanan, serta laporan keuangan pada platform ini merupakan simulasi terpadu dan tidak merepresentasikan transaksi finansial nyata.'
                  : 'All QRIS/POS orders, loyalty points, delivery estimates, and financial statements on this platform are integrated simulations and do not constitute live commercial transactions.'}
              </p>
            )}
            <div className="flex justify-end">
              <button
                onClick={() => setPolicyModal(null)}
                className="px-4 py-2 rounded-xl bg-[#4D1B20] text-white text-xs font-medium"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
