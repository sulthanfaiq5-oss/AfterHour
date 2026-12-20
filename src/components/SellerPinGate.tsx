import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  UserCheck,
  Wifi,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OWNER_ADMIN_EMAIL } from '../firebase';

const STORAGE_SELLER_EMAIL_KEY = 'after_hour_seller_email';

export const SellerPinGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    language,
    setPovMode,
    sellerPinStatus,
    setupSellerPin,
    verifySellerPin,
    ownerResetSellerPin,
    unlockWithOwnerGoogle,
    lockSellerPov,
    firebaseUser,
    isCloudAdmin,
    cloudSyncError,
    signInSellerPassword,
    signInSellerGoogle,
    signOutSellerGoogle,
  } = useStore();

  const [loginTab, setLoginTab] = useState<'password' | 'pin'>('password');
  const [sellerEmail, setSellerEmail] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_SELLER_EMAIL_KEY) || 'seller@afterhour.id';
    } catch {
      return 'seller@afterhour.id';
    }
  });
  const [sellerPassword, setSellerPassword] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);

  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [showOwnerReset, setShowOwnerReset] = useState(false);
  const [resetPinInput, setResetPinInput] = useState('');
  const [resetConfirmInput, setResetConfirmInput] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [showPinText, setShowPinText] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState('');
  const [googleAuthLoading, setGoogleAuthLoading] = useState(false);
  const [allowOfflinePreview, setAllowOfflinePreview] = useState(false);

  if (sellerPinStatus.loading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center text-sm text-[#6B4649] dark:text-[#DECBC0]">
        {language === 'id' ? 'Memeriksa akses penjual...' : 'Checking seller access...'}
      </div>
    );
  }

  // Step 1: PIN Gate (First-run Setup OR PIN Verify + Owner Google Recovery)
  if (!sellerPinStatus.pinUnlocked) {
    const isSetupMode = sellerPinStatus.apiAvailable && !sellerPinStatus.pinConfigured;

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg('');
      const cleanPin = pinInput.trim();
      if (!/^[a-zA-Z0-9]{4,32}$/.test(cleanPin)) {
        setErrorMsg(
          language === 'id'
            ? 'PIN harus 4–32 karakter angka atau huruf tanpa spasi.'
            : 'PIN must be 4–32 alphanumeric characters without spaces.'
        );
        return;
      }

      if (isSetupMode) {
        if (cleanPin !== confirmPinInput.trim()) {
          setErrorMsg(
            language === 'id'
              ? 'Konfirmasi PIN tidak cocok.'
              : 'PIN confirmation does not match.'
          );
          return;
        }
        setSubmitting(true);
        const res = await setupSellerPin(cleanPin);
        setSubmitting(false);
        if (!res.ok) setErrorMsg(res.error || 'Gagal menyimpan PIN.');
        else {
          setPinInput('');
          setConfirmPinInput('');
        }
      } else {
        setSubmitting(true);
        const res = await verifySellerPin(cleanPin);
        setSubmitting(false);
        if (!res.ok) setErrorMsg(res.error || 'PIN salah.');
        else setPinInput('');
      }
    };

    const handleOwnerReset = async (e: React.FormEvent) => {
      e.preventDefault();
      setResetMsg('');
      const cleanPin = resetPinInput.trim();
      if (!/^[a-zA-Z0-9]{4,32}$/.test(cleanPin)) {
        setResetMsg(
          language === 'id'
            ? 'PIN baru harus 4–32 karakter angka atau huruf tanpa spasi.'
            : 'New PIN must be 4–32 alphanumeric characters without spaces.'
        );
        return;
      }
      if (cleanPin !== resetConfirmInput.trim()) {
        setResetMsg(
          language === 'id'
            ? 'Konfirmasi PIN baru tidak cocok.'
            : 'New PIN confirmation does not match.'
        );
        return;
      }
      setResetSubmitting(true);
      const res = await ownerResetSellerPin(cleanPin);
      setResetSubmitting(false);
      if (!res.ok) {
        setResetMsg(res.error || 'Gagal mengatur ulang PIN via Google Owner.');
      } else {
        setResetPinInput('');
        setResetConfirmInput('');
        setShowOwnerReset(false);
      }
    };

    const handlePasswordLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg('');
      setSubmitting(true);
      const res = await signInSellerPassword(sellerEmail, sellerPassword);
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.error || 'Gagal masuk dengan email & password.');
      } else {
        setSellerPassword('');
      }
    };

    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="rounded-3xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DAC2B3] dark:border-[#461D22] p-7 shadow-lg space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#4D1B20] text-[#D9B282] flex items-center justify-center mx-auto">
              {showOwnerReset || (loginTab === 'pin' && isSetupMode) ? (
                <KeyRound className="w-6 h-6" />
              ) : loginTab === 'password' ? (
                <Mail className="w-6 h-6" />
              ) : (
                <Lock className="w-6 h-6" />
              )}
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              {loginTab === 'pin' && isSetupMode
                ? language === 'id'
                  ? 'Buat PIN Khusus Penjual'
                  : 'Create Seller Access PIN'
                : loginTab === 'pin' && showOwnerReset
                ? language === 'id'
                  ? 'Atur PIN Baru via Google Owner'
                  : 'Reset PIN via Owner Google'
                : language === 'id'
                ? 'Akses Terkunci — POV Penjual'
                : 'Seller POV Locked'}
            </h1>
            <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] leading-relaxed">
              {loginTab === 'password'
                ? language === 'id'
                  ? 'Masuk dari HP atau laptop mana saja menggunakan Email & Password penjual (tanpa perlu akun Google).'
                  : 'Sign in from any phone or laptop using Seller Email & Password (no Google account needed).'
                : isSetupMode
                ? language === 'id'
                  ? 'Atur PIN khusus (4–32 digit/karakter) agar hanya kasir & pemilik AFTER HOUR yang bisa membuka pesanan masuk, mengubah harga, dan mengelola kas.'
                  : 'Set a private PIN (4–32 digits/chars) so only AFTER HOUR staff & owners can view incoming orders, update prices, and manage cash.'
                : showOwnerReset
                ? language === 'id'
                  ? `Verifikasi dengan akun Google Owner (${OWNER_ADMIN_EMAIL}) untuk langsung membuat PIN penjual baru dan membuka POV Penjual.`
                  : `Verify with the Owner Google account (${OWNER_ADMIN_EMAIL}) to directly set a new Seller PIN and unlock Seller POV.`
                : language === 'id'
                ? 'Masukkan PIN khusus penjual untuk melihat antrean pesanan real-time dari HP pelanggan dan mengontrol status dapur.'
                : 'Enter your Seller PIN to view real-time customer orders and update kitchen status.'}
            </p>
          </div>

          {!showOwnerReset && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EADCCE] dark:bg-[#15090B]">
              <button
                type="button"
                onClick={() => {
                  setLoginTab('password');
                  setErrorMsg('');
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  loginTab === 'password'
                    ? 'bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                    : 'text-[#6B4649] dark:text-[#DECBC0] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {language === 'id' ? 'Email & Password' : 'Email & Password'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginTab('pin');
                  setErrorMsg('');
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  loginTab === 'pin'
                    ? 'bg-[#4D1B20] text-white dark:bg-[#D9B282] dark:text-[#1F0B0D]'
                    : 'text-[#6B4649] dark:text-[#DECBC0] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {language === 'id' ? 'PIN Server' : 'Server PIN'}
              </button>
            </div>
          )}

          {loginTab === 'password' ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4D1B20] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Email Penjual' : 'Seller Email'}
                </label>
                <input
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={sellerEmail}
                  onChange={(e) => setSellerEmail(e.target.value)}
                  placeholder="seller@afterhour.id"
                  required
                  className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4D1B20] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Password Penjual' : 'Seller Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPasswordText ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={sellerPassword}
                    onChange={(e) => setSellerPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-3.5 pr-10 py-3 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordText((v) => !v)}
                    aria-label={showPasswordText ? 'Sembunyikan Password' : 'Tampilkan Password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D585B] hover:text-[#4D1B20] dark:text-[#DECBC0]"
                  >
                    {showPasswordText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-[#B94A3E] bg-[#B94A3E]/10 px-3 py-2 rounded-lg text-center leading-relaxed">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#4D1B20] hover:bg-[#65242B] text-white dark:bg-[#D9B282] dark:text-[#1F0B0D] text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {submitting
                  ? language === 'id'
                    ? 'Memverifikasi...'
                    : 'Signing in...'
                  : language === 'id'
                  ? 'Masuk POV Penjual'
                  : 'Sign In to Seller POV'}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={async () => {
                  setErrorMsg('');
                  setSubmitting(true);
                  const res = await unlockWithOwnerGoogle();
                  setSubmitting(false);
                  if (!res.ok) setErrorMsg(res.error || 'Gagal masuk dengan Google Owner.');
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold text-[#4D1B20] dark:text-[#FAF4EE] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>
                  {language === 'id'
                    ? 'Atau Masuk Langsung via Google Owner'
                    : 'Or Sign In Directly with Owner Google'}
                </span>
              </button>
            </form>
          ) : !showOwnerReset || isSetupMode ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4D1B20] dark:text-[#DECBC0]">
                  {isSetupMode
                    ? language === 'id'
                      ? 'PIN Penjual Baru (4–32 karakter)'
                      : 'New Seller PIN (4–32 chars)'
                    : language === 'id'
                    ? 'Masukkan PIN Penjual'
                    : 'Enter Seller PIN'}
                </label>
                <div className="relative">
                  <input
                    type={showPinText ? 'text' : 'password'}
                    inputMode="text"
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="••••"
                    required
                    className="w-full px-10 py-3 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-center font-mono text-base tracking-[0.12em]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPinText((v) => !v)}
                    aria-label={showPinText ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D585B] hover:text-[#4D1B20] dark:text-[#DECBC0]"
                  >
                    {showPinText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isSetupMode && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4D1B20] dark:text-[#DECBC0]">
                    {language === 'id' ? 'Ulangi PIN Penjual' : 'Confirm Seller PIN'}
                  </label>
                  <input
                    type={showPinText ? 'text' : 'password'}
                    inputMode="text"
                    autoComplete="off"
                    value={confirmPinInput}
                    onChange={(e) => setConfirmPinInput(e.target.value)}
                    placeholder="••••"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-center font-mono text-base tracking-[0.18em]"
                  />
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-semibold text-[#B94A3E] bg-[#B94A3E]/10 px-3 py-2 rounded-lg text-center">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#4D1B20] hover:bg-[#65242B] text-white dark:bg-[#D9B282] dark:text-[#1F0B0D] text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {submitting
                  ? language === 'id'
                    ? 'Memproses...'
                    : 'Verifying...'
                  : isSetupMode
                  ? language === 'id'
                    ? 'Simpan PIN & Masuk Penjual'
                    : 'Save PIN & Enter Seller POV'
                  : language === 'id'
                  ? 'Buka Dasbor Penjual'
                  : 'Unlock Seller Dashboard'}
              </button>

              {!isSetupMode && (
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={async () => {
                      setErrorMsg('');
                      setSubmitting(true);
                      const res = await unlockWithOwnerGoogle();
                      setSubmitting(false);
                      if (!res.ok) setErrorMsg(res.error || 'Gagal masuk dengan Google Owner.');
                    }}
                    className="w-full py-2.5 px-3 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold text-[#4D1B20] dark:text-[#FAF4EE] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>
                      {language === 'id'
                        ? 'Atau Masuk Langsung via Google Owner'
                        : 'Or Sign In Directly with Owner Google'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowOwnerReset(true);
                      setErrorMsg('');
                    }}
                    className="w-full py-1.5 text-xs font-semibold text-[#6B2D33] dark:text-[#D9B282] hover:underline underline-offset-4 text-center"
                  >
                    {language === 'id'
                      ? 'Lupa PIN atau belum sinkron di link publish? Atur PIN baru via Google Owner'
                      : 'Forgot PIN or out of sync on published link? Reset PIN via Owner Google'}
                  </button>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleOwnerReset} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4D1B20] dark:text-[#DECBC0]">
                  {language === 'id' ? 'PIN Penjual Baru (4–32 karakter)' : 'New Seller PIN (4–32 chars)'}
                </label>
                <div className="relative">
                  <input
                    type={showPinText ? 'text' : 'password'}
                    inputMode="text"
                    autoComplete="off"
                    value={resetPinInput}
                    onChange={(e) => setResetPinInput(e.target.value)}
                    placeholder="••••"
                    required
                    className="w-full px-10 py-3 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-center font-mono text-base tracking-[0.18em]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPinText((v) => !v)}
                    aria-label={showPinText ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D585B] hover:text-[#4D1B20] dark:text-[#DECBC0]"
                  >
                    {showPinText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4D1B20] dark:text-[#DECBC0]">
                  {language === 'id' ? 'Ulangi PIN Baru' : 'Confirm New PIN'}
                </label>
                <input
                  type={showPinText ? 'text' : 'password'}
                  inputMode="text"
                  autoComplete="off"
                  value={resetConfirmInput}
                  onChange={(e) => setResetConfirmInput(e.target.value)}
                  placeholder="••••"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-center font-mono text-base tracking-[0.18em]"
                />
              </div>

              {resetMsg && (
                <p className="text-xs font-semibold text-[#B94A3E] bg-[#B94A3E]/10 px-3 py-2 rounded-lg text-center">
                  {resetMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={resetSubmitting}
                className="w-full py-3 rounded-xl bg-[#4D1B20] hover:bg-[#65242B] text-white dark:bg-[#D9B282] dark:text-[#1F0B0D] text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {resetSubmitting
                  ? language === 'id'
                    ? 'Memverifikasi Google Owner...'
                    : 'Verifying Owner Google...'
                  : language === 'id'
                  ? 'Verifikasi Google Owner & Simpan PIN'
                  : 'Verify Owner Google & Save PIN'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowOwnerReset(false);
                  setResetMsg('');
                }}
                className="w-full py-2 text-xs text-[#6B4649] dark:text-[#DECBC0] hover:underline underline-offset-4 text-center"
              >
                {language === 'id' ? 'Kembali ke input PIN biasa' : 'Back to PIN entry'}
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-[#DAC2B3] dark:border-[#461D22] flex items-center justify-between text-xs">
            <button
              onClick={() => setPovMode('buyer')}
              className="text-[#6B4649] dark:text-[#DECBC0] hover:underline underline-offset-4"
            >
              ← {language === 'id' ? 'Kembali ke POV Pembeli' : 'Back to Buyer POV'}
            </button>
            <span className="text-[11px] text-[#7D585B] dark:text-[#BFA498]">
              AFTER HOUR Security
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: PIN unlocked -> Require Cloud Admin link before showing live order queue (unless offline preview chosen)
  const handleCopyUid = () => {
    if (!firebaseUser?.uid) return;
    void navigator.clipboard.writeText(firebaseUser.uid);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
  };

  const handleGoogleConnect = async () => {
    setGoogleAuthError('');
    setGoogleAuthLoading(true);
    const res = await signInSellerGoogle();
    setGoogleAuthLoading(false);
    if (!res.ok) {
      setGoogleAuthError(
        res.error ||
          (language === 'id'
            ? 'Login Google gagal atau popup diblokir browser.'
            : 'Google sign-in failed or popup was blocked by your browser.')
      );
    }
  };

  const handleStep2PasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleAuthError('');
    setGoogleAuthLoading(true);
    const res = await signInSellerPassword(sellerEmail, sellerPassword);
    setGoogleAuthLoading(false);
    if (!res.ok) {
      setGoogleAuthError(res.error || 'Login Email/Password gagal.');
    } else {
      setSellerPassword('');
    }
  };

  if (!isCloudAdmin && !allowOfflinePreview) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="rounded-3xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DAC2B3] dark:border-[#461D22] p-7 shadow-lg space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#8C4A19] text-white flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              {firebaseUser
                ? language === 'id'
                  ? 'Menunggu Persetujuan Owner'
                  : 'Pending Owner Approval'
                : language === 'id'
                ? 'Langkah 2: Aktifkan Sinkronisasi Online'
                : 'Step 2: Activate Online Order Sync'}
            </h2>
            <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] leading-relaxed">
              {firebaseUser
                ? language === 'id'
                  ? `Akun ${firebaseUser.email} sudah berhasil login, namun UID-nya belum didaftarkan oleh Owner (${OWNER_ADMIN_EMAIL}) di Admin & Operasi → Akses Perangkat Staf Tambahan.`
                  : `Signed in as ${firebaseUser.email}, but its UID must be approved once by Owner (${OWNER_ADMIN_EMAIL}) under Admin & Operations → Additional Staff Device Access.`
                : language === 'id'
                ? `Masuk menggunakan Email & Password penjual yang terdaftar atau akun Google Owner (${OWNER_ADMIN_EMAIL}) untuk menerima pesanan real-time.`
                : `Sign in with an approved Seller Email & Password or Owner Google (${OWNER_ADMIN_EMAIL}) to receive live orders.`}
            </p>
          </div>

          {firebaseUser && (
            <div className="rounded-xl bg-white/80 dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] p-3.5 text-xs space-y-2">
              <p className="text-[#6B4423] dark:text-[#DECBC0]">
                {language === 'id'
                  ? `Salin UID di bawah lalu daftarkan sekali dari akun Owner:`
                  : `Copy the UID below and approve it once from the Owner account:`}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] bg-black/5 dark:bg-white/10 px-2 py-0.5 rounded break-all">
                  UID: {firebaseUser.uid}
                </span>
                <button
                  onClick={handleCopyUid}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold underline underline-offset-2"
                >
                  {copiedUid ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedUid ? 'UID Tersalin' : 'Salin UID ke Owner'}</span>
                </button>
              </div>
            </div>
          )}

          {(googleAuthError || cloudSyncError) && (
            <p className="text-xs font-semibold text-[#B94A3E] bg-[#B94A3E]/10 px-3 py-2.5 rounded-lg text-center">
              {googleAuthError || cloudSyncError}
            </p>
          )}

          <div className="space-y-3">
            {!firebaseUser ? (
              <>
                <form onSubmit={handleStep2PasswordLogin} className="space-y-2.5">
                  <input
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    value={sellerEmail}
                    onChange={(e) => setSellerEmail(e.target.value)}
                    placeholder="seller@afterhour.id"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-xs"
                  />
                  <div className="relative">
                    <input
                      type={showPasswordText ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={sellerPassword}
                      onChange={(e) => setSellerPassword(e.target.value)}
                      placeholder={language === 'id' ? 'Password Penjual' : 'Seller Password'}
                      required
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-white dark:bg-[#15090B] border border-[#DAC2B3] dark:border-[#461D22] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswordText((v) => !v)}
                      aria-label={showPasswordText ? 'Sembunyikan Password' : 'Tampilkan Password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D585B] dark:text-[#DECBC0]"
                    >
                      {showPasswordText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={googleAuthLoading}
                    className="w-full py-2.5 rounded-xl bg-[#4D1B20] hover:bg-[#65242B] text-white dark:bg-[#D9B282] dark:text-[#1F0B0D] text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    {googleAuthLoading
                      ? language === 'id'
                        ? 'Memverifikasi...'
                        : 'Signing in...'
                      : language === 'id'
                      ? 'Masuk dengan Email & Password'
                      : 'Sign In with Email & Password'}
                  </button>
                </form>

                <button
                  onClick={() => void handleGoogleConnect()}
                  disabled={googleAuthLoading}
                  className="w-full py-2.5 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] hover:bg-black/5 dark:hover:bg-white/5 text-[#4D1B20] dark:text-[#FAF4EE] text-xs font-semibold transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>
                    {language === 'id'
                      ? 'Atau Hubungkan Akun Google Owner'
                      : 'Or Connect Owner Google Account'}
                  </span>
                </button>
              </>
            ) : (
              <button
                onClick={() => void signOutSellerGoogle()}
                className="w-full py-3 rounded-xl bg-[#4D1B20] hover:bg-[#65242B] text-white dark:bg-[#D9B282] dark:text-[#1F0B0D] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>{language === 'id' ? 'Keluar / Ganti Akun' : 'Sign Out / Switch Account'}</span>
              </button>
            )}

            <button
              onClick={() => setAllowOfflinePreview(true)}
              className="w-full py-2.5 rounded-xl border border-[#DAC2B3] dark:border-[#461D22] text-xs font-semibold text-[#6B4649] dark:text-[#DECBC0] hover:bg-black/5 dark:hover:bg-white/5"
            >
              {language === 'id'
                ? 'Masuk Mode Offline Sementara (Pesanan HP tidak tampil)'
                : 'Enter Temporary Offline Mode (Phone orders hidden)'}
            </button>
          </div>

          <div className="pt-2 border-t border-[#DAC2B3] dark:border-[#461D22] flex items-center justify-between text-xs">
            <button
              onClick={() => setPovMode('buyer')}
              className="text-[#6B4649] dark:text-[#DECBC0] hover:underline underline-offset-4"
            >
              ← {language === 'id' ? 'Kembali ke POV Pembeli' : 'Back to Buyer POV'}
            </button>
            <button
              onClick={lockSellerPov}
              className="text-[#7C2D36] dark:text-[#D9B282] hover:underline underline-offset-4"
            >
              {language === 'id' ? 'Kunci PIN' : 'Lock PIN'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Real-time Cloud Admin Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-2">
        <div
          className={`rounded-2xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            isCloudAdmin
              ? 'bg-[#EAF3EC] dark:bg-[#17281C] border-[#B6D4BE] dark:border-[#2F533A]'
              : 'bg-[#FFF5E8] dark:bg-[#2B1713] border-[#E8CAA4] dark:border-[#5C3626]'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {isCloudAdmin ? (
                <>
                  <Wifi className="w-4 h-4 text-[#1E6B43] dark:text-[#7CE0A8]" />
                  <span className="text-[#1E6B43] dark:text-[#7CE0A8]">
                    {language === 'id'
                      ? 'Sinkronisasi Cloud Real-Time Aktif Antar Perangkat'
                      : 'Real-Time Cross-Device Cloud Sync Active'}
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#8C4A19] dark:text-[#E5B883]" />
                  <span className="text-[#8C4A19] dark:text-[#E5B883]">
                    {language === 'id'
                      ? 'Mode Offline — Hubungkan Akun Google Admin untuk Menerima Pesanan dari HP Pembeli'
                      : 'Offline Mode — Connect Google Admin to Receive Live Orders from Buyer Phones'}
                  </span>
                </>
              )}
            </div>

            {isCloudAdmin ? (
              <p className="text-xs text-[#375943] dark:text-[#B9D8C2]">
                {language === 'id'
                  ? `Terhubung sebagai ${firebaseUser?.email}. Pesanan baru dari HP pembeli otomatis muncul di sini secara real-time.`
                  : `Connected as ${firebaseUser?.email}. New orders from buyer phones appear here live.`}
              </p>
            ) : firebaseUser ? (
              <div className="text-xs text-[#6B4423] dark:text-[#DECBC0] space-y-1">
                <p>
                  {language === 'id'
                    ? `Masuk sebagai ${firebaseUser.email}, namun akun ini belum terdaftar sebagai staf oleh Owner (${OWNER_ADMIN_EMAIL}).`
                    : `Signed in as ${firebaseUser.email}, which is not yet approved by Owner (${OWNER_ADMIN_EMAIL}).`}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] bg-black/5 dark:bg-white/10 px-2 py-0.5 rounded">
                    UID: {firebaseUser.uid}
                  </span>
                  <button
                    onClick={handleCopyUid}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold underline underline-offset-2"
                  >
                    {copiedUid ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedUid ? 'UID Tersalin' : 'Salin UID ke Owner'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#6B4423] dark:text-[#DECBC0]">
                {language === 'id'
                  ? `Masuk sekali dengan Google (${OWNER_ADMIN_EMAIL} atau staf terdaftar) agar database cloud menyinkronkan semua pesanan pembeli ke perangkat ini.`
                  : `Sign in once with Google (${OWNER_ADMIN_EMAIL} or approved staff) to sync all incoming buyer orders to this device.`}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!firebaseUser ? (
              <button
                onClick={() => void handleGoogleConnect()}
                disabled={googleAuthLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4D1B20] hover:bg-[#65242B] text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>
                  {googleAuthLoading
                    ? language === 'id'
                      ? 'Menghubungkan...'
                      : 'Connecting...'
                    : language === 'id'
                    ? 'Hubungkan Google Admin'
                    : 'Connect Google Admin'}
                </span>
              </button>
            ) : (
              <button
                onClick={() => void signOutSellerGoogle()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-current/25 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E6B43] dark:text-[#7CE0A8]" />
                <span>{language === 'id' ? 'Ganti Akun Google' : 'Switch Google'}</span>
              </button>
            )}

            <button
              onClick={lockSellerPov}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2A1215]/10 dark:bg-white/10 text-xs font-semibold hover:bg-[#2A1215]/20"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{language === 'id' ? 'Kunci PIN' : 'Lock PIN'}</span>
            </button>
          </div>
        </div>

        {(googleAuthError || cloudSyncError) && (
          <div className="rounded-xl bg-[#B94A3E]/10 border border-[#B94A3E]/30 px-4 py-2.5 text-xs font-semibold text-[#B94A3E]">
            {googleAuthError || cloudSyncError}
          </div>
        )}
      </div>

      {children}
    </div>
  );
};
