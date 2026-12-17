import React, { useState } from 'react';
import { Check, Upload } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { copy, formatIDR } from '../data/i18n';
import { LatteArtDesign } from '../types';

const CATEGORIES: LatteArtDesign['category'][] = [
  'Love & Friendship',
  'Cute Characters',
  'Minimalist',
  'Seasonal',
  'Custom Design',
];

const TEMPLATES: {
  id: LatteArtDesign['templateId'];
  label: string;
  category: LatteArtDesign['category'];
}[] = [
  { id: 'heart', label: 'Classic Heart', category: 'Love & Friendship' },
  { id: 'flower', label: 'Botanical Rosetta', category: 'Love & Friendship' },
  { id: 'cat', label: 'Cozy Cat', category: 'Cute Characters' },
  { id: 'bear', label: 'Warm Bear', category: 'Cute Characters' },
  { id: 'minimalist', label: 'Zen Ring', category: 'Minimalist' },
  { id: 'star', label: 'Seasonal Star', category: 'Seasonal' },
];

export const LatteArtStudioPage: React.FC = () => {
  const { language, products, saveLatteDesign, savedLatteDesigns, addToCart, setIsCartOpen } =
    useStore();
  const t = copy[language];

  const [category, setCategory] = useState<LatteArtDesign['category']>('Love & Friendship');
  const [templateId, setTemplateId] = useState<LatteArtDesign['templateId']>('heart');
  const [customText, setCustomText] = useState('AH');
  const [designName, setDesignName] = useState('Latte Art After Hour');
  const [foamTint, setFoamTint] = useState('#F3EAD8');
  const [uploadedImageDataUrl, setUploadedImageDataUrl] = useState<string | undefined>(undefined);
  const [selectedDrinkId, setSelectedDrinkId] = useState('caffe-latte');
  const [savedBanner, setSavedBanner] = useState('');

  const latteEligibleDrinks = products.filter(
    (p) => p.isDrink && p.available && ['caffe-latte', 'cappuccino', 'es-kopi-ruang', 'taman-belakang', 'ruang-keluarga'].includes(p.id)
  );

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImageDataUrl(reader.result);
        setTemplateId('custom');
        setCategory('Custom Design');
      }
    };
    reader.readAsDataURL(file);
  };

  const buildCurrentDesign = (): LatteArtDesign => ({
    id: `la-${Date.now()}`,
    name: designName.trim() || 'Custom Latte Art',
    category,
    templateId,
    customText: customText.slice(0, 12),
    uploadedImageDataUrl,
    foamTint,
    createdAt: new Date().toISOString().slice(0, 10),
  });

  const handleSaveOnly = () => {
    const d = buildCurrentDesign();
    saveLatteDesign(d);
    setSavedBanner(
      language === 'id'
        ? `Desain "${d.name}" tersimpan di sesi ini dan siap dipilih dari Menu.`
        : `Design "${d.name}" saved for this session and available in Menu.`
    );
  };

  const handleSaveAndOrder = () => {
    const d = buildCurrentDesign();
    saveLatteDesign(d);
    const drink = products.find((p) => p.id === selectedDrinkId) ?? latteEligibleDrinks[0];
    if (!drink) return;
    addToCart({
      type: 'product',
      productId: drink.id,
      title: language === 'id' ? drink.name : drink.nameEn,
      unitPrice: drink.price,
      unitCost: drink.cost,
      qty: 1,
      variant: { size: 'Regular', temp: 'Hot', sugar: 'Normal Sugar' },
      latteArtDesign: d,
      image: drink.image,
    });
    setIsCartOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231812] dark:text-[#FAF7F2]">
          Digital Latte Art Studio
        </h1>
        <p className="text-sm sm:text-base text-[#5A473D] dark:text-[#CFC3B6]">
          {language === 'id'
            ? 'Kreasikan preview desain latte art digital dengan template, unggahan gambar, dan inisial pribadimu sebelum disematkan ke pesanan.'
            : 'Compose a digital latte art preview using curated templates, your own uploaded graphic, and initials to attach to your order.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cup Mockup Preview */}
        <div className="lg:col-span-5 rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-8 flex flex-col items-center space-y-6">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-sm">
              {/* Ceramic Saucer */}
              <circle cx="150" cy="150" r="138" fill="#E8DFD1" stroke="#CDBEAA" strokeWidth="3" />
              {/* Cup Handle */}
              <path
                d="M254 128 C286 128, 286 172, 254 172"
                fill="none"
                stroke="#FAF7F2"
                strokeWidth="18"
                strokeLinecap="round"
              />
              {/* Cup Rim */}
              <circle cx="150" cy="150" r="108" fill="#FAF7F2" stroke="#D8CBB8" strokeWidth="4" />
              {/* Espresso Crema */}
              <circle cx="150" cy="150" r="95" fill="#6F472B" />
              {/* Milk Foam Ring */}
              <circle cx="150" cy="150" r="84" fill={foamTint} opacity="0.92" />

              {/* Artwork */}
              {templateId === 'heart' && (
                <path
                  d="M150 185 C150 185 102 152 102 124 C102 108 115 96 130 96 C140 96 147 102 150 109 C153 102 160 96 170 96 C185 96 198 108 198 124 C198 152 150 185 150 185 Z"
                  fill="#6F472B"
                />
              )}
              {templateId === 'flower' && (
                <g fill="#6F472B">
                  <ellipse cx="150" cy="112" rx="14" ry="24" />
                  <ellipse cx="150" cy="188" rx="14" ry="24" />
                  <ellipse cx="112" cy="150" rx="24" ry="14" />
                  <ellipse cx="188" cy="150" rx="24" ry="14" />
                  <circle cx="150" cy="150" r="14" fill={foamTint} />
                </g>
              )}
              {templateId === 'cat' && (
                <g fill="#6F472B">
                  <polygon points="116,126 124,96 142,116" />
                  <polygon points="184,126 176,96 158,116" />
                  <circle cx="150" cy="146" r="34" />
                  <circle cx="138" cy="142" r="4" fill={foamTint} />
                  <circle cx="162" cy="142" r="4" fill={foamTint} />
                  <polygon points="146,152 154,152 150,157" fill={foamTint} />
                </g>
              )}
              {templateId === 'bear' && (
                <g fill="#6F472B">
                  <circle cx="122" cy="114" r="15" />
                  <circle cx="178" cy="114" r="15" />
                  <circle cx="150" cy="148" r="36" />
                  <ellipse cx="150" cy="158" rx="15" ry="11" fill={foamTint} />
                  <circle cx="137" cy="140" r="4" fill={foamTint} />
                  <circle cx="163" cy="140" r="4" fill={foamTint} />
                  <circle cx="150" cy="155" r="4" fill="#2C1E16" />
                </g>
              )}
              {templateId === 'star' && (
                <polygon
                  points="150,96 164,132 202,134 172,158 182,195 150,174 118,195 128,158 98,134 136,132"
                  fill="#6F472B"
                />
              )}
              {templateId === 'minimalist' && (
                <g fill="none" stroke="#6F472B" strokeWidth="6">
                  <circle cx="150" cy="150" r="56" />
                  <circle cx="150" cy="150" r="38" strokeWidth="3" />
                </g>
              )}
            </svg>

            {templateId === 'custom' && uploadedImageDataUrl && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <img
                  src={uploadedImageDataUrl}
                  alt="Custom latte art preview"
                  className="w-28 h-28 rounded-full object-cover opacity-80 sepia contrast-125"
                />
              </div>
            )}

            {customText && (
              <div className="absolute bottom-14 sm:bottom-16 px-3 py-0.5 rounded bg-[#FAF7F2]/85 text-[#2C1E16] font-display font-semibold text-sm tracking-wide">
                {customText}
              </div>
            )}
          </div>

          <div className="text-center space-y-1">
            <p className="text-xs font-semibold text-[#5F7464] dark:text-[#96B39C]">
              {category} · {designName}
            </p>
            <p className="text-[11px] text-[#7A685C] dark:text-[#A39588] max-w-xs">
              {language === 'id'
                ? 'Batasan: Preview ini merupakan desain digital untuk inspirasi & catatan barista, bukan jaminan cetak otomatis mesin pada busa kopi.'
                : 'Scope note: This digital preview attaches as barista inspiration & order note; it does not promise automated foam-printer hardware output.'}
            </p>
          </div>
        </div>

        {/* Studio Controls */}
        <div className="lg:col-span-7 rounded-2xl bg-[#F4EFE6] dark:bg-[#1D1612] border border-[#E8DFD1] dark:border-[#2E231C] p-6 space-y-6">
          {/* Category Tabs */}
          <div className="space-y-2">
            <label className="text-xs font-semibold">
              {language === 'id' ? 'Kategori Desain' : 'Design Category'}
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    category === c
                      ? 'bg-[#2C1E16] text-white border-[#2C1E16] dark:bg-[#5F7464] dark:border-[#5F7464]'
                      : 'bg-[#FAF7F2] dark:bg-[#140F0C] border-[#D8CBB8] dark:border-[#382B23]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Template Picker */}
          <div className="space-y-2">
            <label className="text-xs font-semibold">
              {language === 'id' ? 'Pilih Template Latte Art' : 'Choose Latte Art Template'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => {
                    setTemplateId(tpl.id);
                    setCategory(tpl.category);
                  }}
                  className={`px-3 py-2.5 rounded-lg text-xs font-semibold border text-left ${
                    templateId === tpl.id
                      ? 'bg-[#5F7464] text-white border-[#5F7464]'
                      : 'bg-[#FAF7F2] dark:bg-[#140F0C] border-[#D8CBB8] dark:border-[#382B23]'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Image Upload */}
          <div className="space-y-2">
            <label className="text-xs font-semibold">
              {language === 'id'
                ? 'Unggah Gambar Sendiri (Preview Lokal Sesi)'
                : 'Upload Custom Image (Local Session Preview)'}
            </label>
            <label className="flex items-center gap-3 px-4 py-3 rounded-lg border border-dashed border-[#CDBEAA] dark:border-[#42342B] bg-[#FAF7F2] dark:bg-[#140F0C] cursor-pointer text-xs">
              <Upload className="w-4 h-4 text-[#5F7464]" />
              <span>
                {uploadedImageDataUrl
                  ? language === 'id'
                    ? 'Gambar berhasil dimuat (klik untuk ganti)'
                    : 'Image loaded (click to replace)'
                  : language === 'id'
                  ? 'Pilih file PNG / JPG untuk preview cangkir'
                  : 'Select PNG / JPG file for cup preview'}
              </span>
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>

          {/* Text / Initials & Design Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">
                {language === 'id' ? 'Teks Pendek / Inisial (maks 12 karakter)' : 'Short Text / Initials (max 12 chars)'}
              </label>
              <input
                type="text"
                maxLength={12}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="KR / Nadia"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">
                {language === 'id' ? 'Nama Desain Tersimpan' : 'Design Title'}
              </label>
              <input
                type="text"
                value={designName}
                onChange={(e) => setDesignName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] text-sm"
              />
            </div>
          </div>

          {/* Foam Tint */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold">{language === 'id' ? 'Warna Busa:' : 'Foam Tone:'}</span>
            {[
              { color: '#F3EAD8', label: 'Classic Milk' },
              { color: '#E8F0E6', label: 'Matcha Cream' },
              { color: '#E3CFC0', label: 'Mocha Foam' },
            ].map((tone) => (
              <button
                key={tone.color}
                onClick={() => setFoamTint(tone.color)}
                className={`px-3 py-1.5 rounded-lg border text-xs ${
                  foamTint === tone.color ? 'border-[#2C1E16] font-semibold' : 'border-[#D8CBB8]'
                }`}
              >
                {tone.label}
              </button>
            ))}
          </div>

          {/* Attach to Drink & Actions */}
          <div className="pt-4 border-t border-[#E8DFD1] dark:border-[#2E231C] space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">
                {language === 'id' ? 'Pilih Minuman untuk Dihubungkan' : 'Select Drink to Pair'}
              </label>
              <select
                value={selectedDrinkId}
                onChange={(e) => setSelectedDrinkId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#140F0C] border border-[#D8CBB8] dark:border-[#382B23] text-xs"
              >
                {latteEligibleDrinks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} — {formatIDR(d.price)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleSaveOnly}
                className="px-4 py-2.5 rounded-lg border border-[#2C1E16] dark:border-[#E8DFD1] text-xs font-semibold"
              >
                {language === 'id' ? 'Simpan Desain Saja' : 'Save Design Only'}
              </button>
              <button
                onClick={handleSaveAndOrder}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#2C1E16] text-white dark:bg-[#5F7464] text-xs font-semibold"
              >
                {language === 'id'
                  ? 'Simpan & Masukkan ke Keranjang'
                  : 'Save & Add Paired Drink to Cart'}
              </button>
            </div>

            {savedBanner && (
              <p className="text-xs text-[#5F7464] dark:text-[#96B39C] flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>{savedBanner}</span>
              </p>
            )}

            <p className="text-[11px] text-[#7A685C] dark:text-[#A39588]">
              {language === 'id'
                ? `Tersimpan di sesi ini: ${savedLatteDesigns.length} desain.`
                : `Saved in this session: ${savedLatteDesigns.length} design(s).`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
