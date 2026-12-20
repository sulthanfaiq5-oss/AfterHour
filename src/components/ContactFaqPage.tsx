import React, { useState } from 'react';
import { ChevronDown, ExternalLink, Instagram, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CONTACT_CHANNELS, getWhatsAppUrl } from '../data/seedData';

export const ContactFaqPage: React.FC = () => {
  const {
    language,
    reviews,
    addReview,
    reservations,
    addReservation,
    feedbackList,
    addFeedback,
  } = useStore();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [resName, setResName] = useState('');
  const [resDate, setResDate] = useState('2026-12-16');
  const [resTime, setResTime] = useState('15:00');
  const [resGuests, setResGuests] = useState(2);
  const [resZone, setResZone] = useState<'Quiet Focus' | 'Communal Table' | 'Patio Sage'>('Quiet Focus');

  const [fbName, setFbName] = useState('');
  const [fbTopic, setFbTopic] = useState('Rasa & Menu');
  const [fbMsg, setFbMsg] = useState('');

  const [revAuthor, setRevAuthor] = useState('');
  const [revItem, setRevItem] = useState('Es Kopi Ruang');
  const [revComment, setRevComment] = useState('');
  const [revRating, setRevRating] = useState(5);

  const faqs = [
    {
      qId: 'Apakah transaksi dan pembayaran di website ini benar-benar memotong saldo?',
      qEn: 'Do orders and Split Bill transactions charge real payment accounts?',
      aId: 'Tidak. Seluruh proses pemesanan, ongkos kirim, pelacakan pesanan, dan Split Bill saat ini berjalan dalam mode simulasi terpadu dan tidak terhubung dengan payment gateway atau kurir nyata.',
      aEn: 'No. All checkout, delivery fee estimates, order tracking, and Split Bill calculations run in integrated simulation mode without a live payment gateway.',
    },
    {
      qId: 'Apakah desain Digital Latte Art otomatis dicetak ke atas busa kopi?',
      qEn: 'Does Digital Latte Art automatically print onto coffee foam?',
      aId: 'Tidak. Desain di Digital Latte Art Studio disimpan sebagai preview digital dan catatan inspirasi untuk barista, bukan janji cetak otomatis mesin pada busa kopi.',
      aEn: 'No. Designs created in Digital Latte Art Studio serve as a digital preview and barista inspiration note rather than automated foam printing.',
    },
    {
      qId: 'Bagaimana cara menggunakan Split Bill?',
      qEn: 'How does Split Bill work?',
      aId: 'Tambahkan item ke keranjang, lanjutkan ke halaman Review Tagihan agar seluruh subtotal, diskon, pajak, dan ongkir terhitung, lalu aktifkan Split Bill (Equal Split, Custom Amount, atau Item Assignment).',
      aEn: 'Add items to your cart, proceed to Bill Review so all fees and discounts are calculated, then toggle Split Bill (Equal Split, Custom Amount, or Item Assignment).',
    },
    {
      qId: 'Di mana letak perbedaan modul keuangan bisnis dan edukasi keuangan pribadi?',
      qEn: 'How are business finances and personal finance education separated?',
      aId: 'Dasbor Akuntansi & Keuangan Bisnis hanya mencatat kas, aset, kewajiban, pendapatan, dan beban usaha AFTER HOUR. Edukasi Keuangan Pribadi berada di halaman terpisah dengan kalkulator anggaran rumah tangga hipotetis.',
      aEn: 'The Accounting & Business Finance modules strictly track AFTER HOUR company ledger accounts, while Personal Finance Education is isolated in its own calculator module.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
          {language === 'id' ? 'Kontak, Reservasi & FAQ' : 'Contact, Reservations & FAQ'}
        </h1>
        <p className="text-sm text-[#5A473D] dark:text-[#CFC3B6]">
          {language === 'id'
            ? 'Jam operasional simulatif: Senin – Minggu, 07.00 – 22.00 WIB · Jl. Ir. H. Juanda (Dago Atas), Bandung (Simulasi).'
            : 'Simulated hours: Mon – Sun, 07:00 – 22:00 WIB · Jl. Ir. H. Juanda (Dago Hills), Bandung (Simulated).'}
        </p>
      </div>

      {/* Direct WhatsApp & Instagram Channels */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#E5D3C7] dark:border-[#3A181D] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E6B43] dark:text-[#7CE0A8]">
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Business AFTER HOUR</span>
            </div>
            <p className="font-display text-xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              {CONTACT_CHANNELS.whatsappDisplay}
            </p>
            <p className="text-xs text-[#6B4649] dark:text-[#DECBC0]">
              {language === 'id'
                ? 'Chat langsung untuk pemesanan cepat, reservasi meja, atau pesanan event & hampers.'
                : 'Chat directly for fast orders, table inquiries, or custom event & hamper orders.'}
            </p>
          </div>
          <a
            href={getWhatsAppUrl(
              language === 'id'
                ? 'Halo AFTER HOUR! Saya ingin chat langsung untuk tanya menu / pesan.'
                : 'Hello AFTER HOUR! I would like to chat directly about menu / orders.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1E6B43] hover:bg-[#185736] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{language === 'id' ? 'Chat ke WhatsApp' : 'Chat on WhatsApp'}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>

        <div className="rounded-2xl bg-[#2B0F13] text-[#FAF4EE] border border-[#5E242B] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D9B282]">
              <Instagram className="w-4 h-4" />
              <span>Instagram Official</span>
            </div>
            <p className="font-display text-xl font-semibold text-[#FAF4EE]">
              {CONTACT_CHANNELS.instagramHandle}
            </p>
            <p className="text-xs text-[#DECBC0]">
              {language === 'id'
                ? 'Ikuti Instagram resmi AFTER HOUR untuk promo harian, menu musiman, & jadwal acara.'
                : 'Follow official AFTER HOUR Instagram for daily promos, seasonal drops & event updates.'}
            </p>
          </div>
          <a
            href={CONTACT_CHANNELS.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D9B282] hover:bg-[#E7C79E] text-[#240D10] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <Instagram className="w-4 h-4" />
            <span>{language === 'id' ? 'Kunjungi Instagram' : 'Visit Instagram'}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">FAQ</h2>
        <div className="space-y-2">
          {faqs.map((f, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-semibold"
              >
                <span>{language === 'id' ? f.qId : f.qEn}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs sm:text-sm text-[#5A473D] dark:text-[#CFC3B6] leading-relaxed">
                  {language === 'id' ? f.aId : f.aEn}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Table Reservation + Feedback + Customer Review */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table Reservation */}
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
          <h2 className="font-semibold text-base">
            {language === 'id' ? 'Reservasi Meja (Simulasi)' : 'Table Reservation (Simulated)'}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!resName.trim()) return;
              addReservation({ name: resName, date: resDate, time: resTime, guests: resGuests, zone: resZone });
              setResName('');
            }}
            className="space-y-3 text-xs"
          >
            <input
              type="text"
              required
              value={resName}
              onChange={(e) => setResName(e.target.value)}
              placeholder={language === 'id' ? 'Nama Tamu' : 'Guest Name'}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={resDate}
                onChange={(e) => setResDate(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              />
              <input
                type="time"
                value={resTime}
                onChange={(e) => setResTime(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                max={12}
                value={resGuests}
                onChange={(e) => setResGuests(Number(e.target.value))}
                className="px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              />
              <select
                value={resZone}
                onChange={(e) => setResZone(e.target.value as typeof resZone)}
                className="px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              >
                <option value="Quiet Focus">Quiet Focus</option>
                <option value="Communal Table">Communal Table</option>
                <option value="Patio Sage">Patio Sage</option>
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] font-semibold">
              {language === 'id' ? 'Simpan Reservasi Simulasi' : 'Hold Simulated Table'}
            </button>
          </form>
          <div className="pt-2 space-y-1.5 text-[11px] text-[#7A685C]">
            {reservations.slice(0, 3).map((r) => (
              <div key={r.id} className="flex justify-between">
                <span>{r.name} · {r.zone} ({r.guests}p)</span>
                <span className="font-mono">{r.date} {r.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Feedback Form */}
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
          <h2 className="font-semibold text-base">
            {language === 'id' ? 'Formulir Masukan & Saran' : 'Customer Feedback Form'}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!fbName.trim() || !fbMsg.trim()) return;
              addFeedback({ name: fbName, topic: fbTopic, message: fbMsg });
              setFbName('');
              setFbMsg('');
            }}
            className="space-y-3 text-xs"
          >
            <input
              type="text"
              required
              value={fbName}
              onChange={(e) => setFbName(e.target.value)}
              placeholder={language === 'id' ? 'Nama Kamu' : 'Your Name'}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
            />
            <select
              value={fbTopic}
              onChange={(e) => setFbTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
            >
              <option value="Rasa & Menu">Rasa & Menu</option>
              <option value="Kenyamanan Ruang">Kenyamanan Ruang</option>
              <option value="Pengalaman Website">Pengalaman Website</option>
            </select>
            <textarea
              rows={3}
              required
              value={fbMsg}
              onChange={(e) => setFbMsg(e.target.value)}
              placeholder={language === 'id' ? 'Tulis saran untuk AFTER HOUR...' : 'Share your suggestion...'}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
            />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#5F7464] text-white font-semibold">
              {language === 'id' ? 'Kirim Masukan' : 'Submit Feedback'}
            </button>
          </form>
          {feedbackList.length > 0 && (
            <p className="text-[11px] text-[#5F7464]">
              {language === 'id'
                ? `${feedbackList.length} masukan tersimpan pada sesi ini.`
                : `${feedbackList.length} feedback note(s) logged this session.`}
            </p>
          )}
        </div>

        {/* Add Review */}
        <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-4">
          <h2 className="font-semibold text-base">
            {language === 'id' ? 'Tambah Ulasan Demo' : 'Add Demo Review'}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!revAuthor.trim() || !revComment.trim()) return;
              addReview({ author: `${revAuthor} (Demo)`, itemName: revItem, rating: revRating, comment: revComment });
              setRevAuthor('');
              setRevComment('');
            }}
            className="space-y-3 text-xs"
          >
            <input
              type="text"
              required
              value={revAuthor}
              onChange={(e) => setRevAuthor(e.target.value)}
              placeholder={language === 'id' ? 'Nama & Peran' : 'Name & Role'}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={revItem}
                onChange={(e) => setRevItem(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
              >
                <option value={5}>5 / 5</option>
                <option value={4}>4 / 5</option>
                <option value={3}>3 / 5</option>
              </select>
            </div>
            <textarea
              rows={2}
              required
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder={language === 'id' ? 'Cerita pengalaman kamu...' : 'Your coffee experience...'}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23]"
            />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] font-semibold">
              {language === 'id' ? 'Tambahkan Ulasan' : 'Post Demo Review'}
            </button>
          </form>
          <p className="text-[11px] text-[#7A685C]">
            {language === 'id'
              ? `Total ulasan demo aktif: ${reviews.length}`
              : `Total demo reviews: ${reviews.length}`}
          </p>
        </div>
      </div>
    </div>
  );
};
