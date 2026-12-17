import React from 'react';
import { Instagram, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CONTACT_CHANNELS, getWhatsAppUrl } from '../data/seedData';

export const FloatingSocialBar: React.FC = () => {
  const { language, isCartOpen } = useStore();

  if (isCartOpen) return null;

  const waDefaultMsg =
    language === 'id'
      ? 'Halo AFTER HOUR! Saya ingin bertanya atau memesan menu.'
      : 'Hello AFTER HOUR! I would like to ask or place an order.';

  return (
    <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2">
      <a
        href={CONTACT_CHANNELS.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram AFTER HOUR"
        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#2E1216]/95 text-[#FAF4EE] border border-[#6E2D34] shadow-lg hover:bg-[#4D1B20] transition-colors text-xs font-semibold backdrop-blur"
      >
        <Instagram className="w-4 h-4 text-[#D9B282]" />
        <span className="hidden sm:inline">{CONTACT_CHANNELS.instagramHandle}</span>
      </a>
      <a
        href={getWhatsAppUrl(waDefaultMsg)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp AFTER HOUR"
        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1E6B43] text-white border border-[#2F8B5A] shadow-lg hover:bg-[#185736] transition-colors text-xs font-semibold"
      >
        <MessageCircle className="w-4 h-4" />
        <span>{language === 'id' ? 'Chat WhatsApp' : 'WhatsApp Us'}</span>
      </a>
    </div>
  );
};
