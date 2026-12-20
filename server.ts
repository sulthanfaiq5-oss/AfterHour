import express from 'express';
import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// ---------------------------------------------------------------------------
// Seller PIN Security (Server-Side scrypt Verification + HMAC Bearer Session)
// ---------------------------------------------------------------------------
const SELLER_PIN_FILE = path.resolve(__dirname, '.seller-pin.json');
function buildSessionSigningKey(): string {
  const explicit = process.env.SELLER_SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) return explicit;
  const seedMaterial = [process.env.SELLER_PIN?.trim(), process.env.GEMINI_API_KEY?.trim()]
    .filter((v): v is string => Boolean(v && v.length >= 4 && v !== 'MY_GEMINI_API_KEY'))
    .join('|');
  if (seedMaterial) {
    return crypto.createHmac('sha256', 'after-hour-seller-session-v1').update(seedMaterial).digest('hex');
  }
  return crypto.randomBytes(32).toString('hex');
}
const SESSION_SIGNING_KEY = buildSessionSigningKey();

const OWNER_EMAIL = 'nurlaelah88@guru.smp.belajar.id';
const FIREBASE_CONFIG_PATH = path.resolve(__dirname, 'firebase-applet-config.json');

interface StoredPinRecord {
  salt: string;
  hash: string;
  updatedAt: string;
  overrideEnv?: boolean;
}

function getEnvSellerPin(): string {
  const raw = process.env.SELLER_PIN?.trim() ?? '';
  if (
    !raw ||
    raw === 'MY_SELLER_PIN' ||
    raw === 'YOUR_SELLER_PIN' ||
    raw === 'SELLER_PIN' ||
    raw === 'undefined' ||
    raw === 'null'
  ) {
    return '';
  }
  return raw;
}

let memoryPinRecord: StoredPinRecord | null = null;

function readStoredPinRecord(): StoredPinRecord | null {
  if (memoryPinRecord) return memoryPinRecord;
  try {
    if (!fs.existsSync(SELLER_PIN_FILE)) return null;
    const raw = fs.readFileSync(SELLER_PIN_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredPinRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
        overrideEnv: Boolean(parsed.overrideEnv),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredPinRecord(record: StoredPinRecord): void {
  memoryPinRecord = record;
  try {
    fs.writeFileSync(SELLER_PIN_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
  } catch (err) {
    console.warn('Unable to persist .seller-pin.json to disk, kept in memory:', err instanceof Error ? err.message : err);
  }
}

function hashPin(pin: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function isUsingEnvPin(): boolean {
  const stored = readStoredPinRecord();
  if (stored?.overrideEnv) return false;
  return Boolean(getEnvSellerPin());
}

function verifyPinMatches(pin: string): boolean {
  const stored = readStoredPinRecord();
  const envPin = getEnvSellerPin();
  if (envPin && !stored?.overrideEnv) {
    const a = Buffer.from(pin, 'utf8');
    const b = Buffer.from(envPin, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  if (!stored) return false;
  const candidate = hashPin(pin, stored.salt);
  const a = Buffer.from(candidate.hash, 'hex');
  const b = Buffer.from(stored.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function signSellerToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ role: 'seller', exp: expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySellerToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { role?: string; exp?: number };
    return parsed.role === 'seller' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function isValidPinFormat(pin: unknown): pin is string {
  return typeof pin === 'string' && /^[a-zA-Z0-9]{4,32}$/.test(pin.trim());
}

async function verifyOwnerFirebaseIdToken(idToken: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const cfgRaw = fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf8');
    const cfg = JSON.parse(cfgRaw) as { apiKey?: string; projectId?: string };
    if (!cfg.apiKey || !cfg.projectId) {
      return { ok: false, error: 'Konfigurasi Firebase belum tersedia.' };
    }

    const parts = idToken.split('.');
    if (parts.length !== 3) return { ok: false, error: 'Token Google tidak valid.' };
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      exp?: number;
    };
    if (
      claims.aud !== cfg.projectId ||
      claims.iss !== `https://securetoken.google.com/${cfg.projectId}` ||
      !claims.exp ||
      claims.exp * 1000 <= Date.now()
    ) {
      return { ok: false, error: 'Token sesi Google kedaluwarsa atau tidak cocok dengan proyek ini.' };
    }

    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) {
      return { ok: false, error: 'Verifikasi akun Google Owner gagal.' };
    }
    const data = (await resp.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user || user.email !== OWNER_EMAIL || user.emailVerified !== true) {
      return {
        ok: false,
        error: `Hanya akun Google Owner (${OWNER_EMAIL}) yang dapat mereset PIN penjual.`,
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal memverifikasi akun Google Owner.' };
  }
}

app.get('/api/seller/status', (req, res) => {
  const usingEnvPin = isUsingEnvPin();
  const hasStoredPin = Boolean(readStoredPinRecord());
  const authenticated = verifySellerToken(req.headers.authorization);
  res.json({
    pinConfigured: usingEnvPin || hasStoredPin,
    usingEnvPin,
    authenticated,
  });
});

app.post('/api/seller/setup-pin', (req, res) => {
  if (isUsingEnvPin() || readStoredPinRecord()) {
    res.status(409).json({ ok: false, error: 'PIN penjual sudah dikonfigurasi.' });
    return;
  }
  const rawPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
  if (!isValidPinFormat(rawPin)) {
    res.status(400).json({ ok: false, error: 'PIN harus 4–32 karakter angka atau huruf tanpa spasi.' });
    return;
  }
  const { salt, hash } = hashPin(rawPin);
  writeStoredPinRecord({ salt, hash, updatedAt: new Date().toISOString() });
  const { token, expiresAt } = signSellerToken();
  res.json({ ok: true, token, expiresAt, pinConfigured: true, usingEnvPin: false });
});

app.post('/api/seller/verify-pin', (req, res) => {
  const usingEnvPin = isUsingEnvPin();
  const hasStoredPin = Boolean(readStoredPinRecord());
  if (!usingEnvPin && !hasStoredPin) {
    res.status(400).json({ ok: false, error: 'PIN penjual belum dibuat. Silakan buat PIN awal terlebih dahulu.' });
    return;
  }
  const rawPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
  if (!rawPin || rawPin.length > 32 || !verifyPinMatches(rawPin)) {
    res.status(401).json({ ok: false, error: 'PIN penjual salah.' });
    return;
  }
  const { token, expiresAt } = signSellerToken();
  res.json({ ok: true, token, expiresAt });
});

app.post('/api/seller/owner-reset-pin', async (req, res) => {
  const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
  const newPin = typeof req.body?.newPin === 'string' ? req.body.newPin.trim() : '';
  if (!idToken) {
    res.status(401).json({ ok: false, error: 'Silakan login dengan akun Google Owner terlebih dahulu.' });
    return;
  }
  if (!isValidPinFormat(newPin)) {
    res.status(400).json({ ok: false, error: 'PIN baru harus 4–32 karakter angka atau huruf tanpa spasi.' });
    return;
  }
  const check = await verifyOwnerFirebaseIdToken(idToken);
  if (!check.ok) {
    res.status(403).json({ ok: false, error: check.error || 'Akses ditolak.' });
    return;
  }
  const { salt, hash } = hashPin(newPin);
  writeStoredPinRecord({ salt, hash, updatedAt: new Date().toISOString(), overrideEnv: true });
  const { token, expiresAt } = signSellerToken();
  res.json({ ok: true, token, expiresAt, pinConfigured: true, usingEnvPin: false });
});

app.post('/api/seller/change-pin', (req, res) => {
  if (!verifySellerToken(req.headers.authorization)) {
    res.status(401).json({ ok: false, error: 'Sesi penjual tidak valid. Buka kunci dengan PIN saat ini.' });
    return;
  }
  if (isUsingEnvPin()) {
    res.status(403).json({
      ok: false,
      error: 'PIN sedang dikunci oleh variabel lingkungan SELLER_PIN di pengaturan Secrets.',
    });
    return;
  }
  const currentPin = typeof req.body?.currentPin === 'string' ? req.body.currentPin.trim() : '';
  const newPin = typeof req.body?.newPin === 'string' ? req.body.newPin.trim() : '';
  if (!verifyPinMatches(currentPin)) {
    res.status(401).json({ ok: false, error: 'PIN lama tidak sesuai.' });
    return;
  }
  if (!isValidPinFormat(newPin)) {
    res.status(400).json({ ok: false, error: 'PIN baru harus 4–32 karakter angka atau huruf tanpa spasi.' });
    return;
  }
  const { salt, hash } = hashPin(newPin);
  writeStoredPinRecord({ salt, hash, updatedAt: new Date().toISOString(), overrideEnv: Boolean(getEnvSellerPin()) });
  res.json({ ok: true });
});

interface MoodMakerCatalogItem {
  id: string;
  name: string;
  category: string;
  price: number;
  flavorTags: string[];
  moodTags: string[];
  available: boolean;
  isDrink: boolean;
  temps: string[];
}

interface MoodMakerRequest {
  mood: string;
  purpose: string;
  beveragePref: 'coffee' | 'non-coffee' | 'any';
  flavorPref: 'sweet' | 'creamy' | 'bitter' | 'fruity';
  tempPref: 'Hot' | 'Iced' | 'any';
  budget: number;
  language: 'id' | 'en';
  catalog: MoodMakerCatalogItem[];
}

interface MoodRecommendation {
  productId: string;
  reason: string;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

app.post('/api/mood-maker', async (req, res) => {
  try {
    const body = req.body as Partial<MoodMakerRequest>;
    if (!body || !Array.isArray(body.catalog) || typeof body.budget !== 'number') {
      res.status(400).json({ error: 'Payload Mood Maker tidak valid.' });
      return;
    }

    const language: 'id' | 'en' = body.language === 'en' ? 'en' : 'id';
    const drinkCatalog = body.catalog
      .filter((item): item is MoodMakerCatalogItem => Boolean(item && typeof item.id === 'string'))
      .slice(0, 100);

    const sanitizedReq: MoodMakerRequest = {
      mood: String(body.mood || 'focus').slice(0, 40),
      purpose: String(body.purpose || 'work').slice(0, 40),
      beveragePref: body.beveragePref === 'coffee' || body.beveragePref === 'non-coffee' ? body.beveragePref : 'any',
      flavorPref:
        body.flavorPref === 'sweet' ||
        body.flavorPref === 'creamy' ||
        body.flavorPref === 'bitter' ||
        body.flavorPref === 'fruity'
          ? body.flavorPref
          : 'creamy',
      tempPref: body.tempPref === 'Hot' || body.tempPref === 'Iced' ? body.tempPref : 'any',
      budget: Math.max(8000, Math.min(65000, Number(body.budget) || 28000)),
      language,
      catalog: drinkCatalog,
    };

    const apiKey = process.env.GEMINI_API_KEY;
    const hasKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim().length > 10);

    if (!hasKey) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        aiAvailable: false,
        error:
          language === 'id'
            ? 'Kunci API Gemini belum aktif di server (Settings > Secrets). Kamu tetap bisa memakai Pencocok Menu Lokal.'
            : 'Gemini API key is not configured on the server (Settings > Secrets). You can still use Local Menu Matcher.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const eligibleCatalog = sanitizedReq.catalog.filter(
      (item) => item.available && item.isDrink && item.price <= sanitizedReq.budget
    );
    const catalogForPrompt =
      eligibleCatalog.length > 0
        ? eligibleCatalog
        : sanitizedReq.catalog.filter((i) => i.available && i.isDrink);

    if (catalogForPrompt.length === 0) {
      res.status(400).json({
        code: 'EMPTY_CATALOG',
        aiAvailable: true,
        error:
          language === 'id'
            ? 'Belum ada minuman tersedia yang bisa direkomendasikan.'
            : 'No available drinks found to recommend.',
      });
      return;
    }

    const promptText = `Customer preferences:
- Mood: ${sanitizedReq.mood}
- Activity/Purpose: ${sanitizedReq.purpose}
- Category preference: ${sanitizedReq.beveragePref}
- Flavor preference: ${sanitizedReq.flavorPref}
- Temperature: ${sanitizedReq.tempPref}
- Max Budget: Rp${sanitizedReq.budget}
- Output language for reason: ${language === 'id' ? 'Indonesian' : 'English'}

Available drinks catalog (choose ONLY from these product IDs):
${JSON.stringify(
      catalogForPrompt.map((c) => ({
        id: c.id,
        name: c.name,
        category: c.category,
        price: c.price,
        flavorTags: c.flavorTags,
        moodTags: c.moodTags,
        temps: c.temps,
      }))
    )}`;

    const runInteraction = () =>
      ai.interactions.create({
        model: 'gemini-helium',
        input: promptText,
        system_instruction:
          'You are the AFTER HOUR Mood Maker barista assistant. Return at most 3 recommendations strictly from the provided catalog product IDs, prioritizing budget, beverage category, flavor profile, mood, and temperature. Never claim drinks cure medical issues, depression, anxiety, or mood disorders. Keep tone warm, concise, and each reason under 28 words in the requested output language.',
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              recommendations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    productId: { type: 'string' },
                    reason: { type: 'string' },
                  },
                  required: ['productId', 'reason'],
                },
              },
            },
            required: ['recommendations'],
          },
        },
      });

    let interaction;
    let lastErr: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        interaction = await Promise.race([
          runInteraction(),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('AI_TIMEOUT')), 15000)
          ),
        ]);
        break;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        const status = (err as { status?: number })?.status;
        const retryable =
          status === 503 || status === 500 || status === 429 || msg === 'AI_TIMEOUT';
        if (attempt === 0 && retryable) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
        throw err;
      }
    }

    if (!interaction) throw lastErr ?? new Error('No response from Gemini');

    const rawText = (interaction.output_text ?? '').trim();
    const parsed = JSON.parse(rawText || '{"recommendations":[]}') as {
      recommendations?: MoodRecommendation[];
    };

    const validIds = new Set(catalogForPrompt.map((c) => c.id));
    const filtered = (parsed.recommendations ?? [])
      .filter((r) => typeof r.productId === 'string' && validIds.has(r.productId) && typeof r.reason === 'string')
      .slice(0, 3);

    if (filtered.length === 0) {
      res.status(502).json({
        code: 'EMPTY_AI_RESULT',
        aiAvailable: true,
        error:
          language === 'id'
            ? 'AI tidak mengembalikan menu yang cocok. Silakan coba lagi atau gunakan Pencocok Menu Lokal.'
            : 'AI returned no matching menu items. Please retry or use Local Menu Matcher.',
      });
      return;
    }

    res.json({
      mode: 'ai',
      aiAvailable: true,
      recommendations: filtered,
    });
  } catch (err) {
    const status = (err as { status?: number })?.status;
    const message = err instanceof Error ? err.message : String(err);
    const language: 'id' | 'en' = req.body?.language === 'en' ? 'en' : 'id';
    console.error('Mood Maker Gemini API error:', status ?? '', message);

    if (status === 403 || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      res.status(403).json({
        code: 'API_KEY_INVALID',
        aiAvailable: false,
        error:
          language === 'id'
            ? 'Kunci API Gemini tidak valid atau ditolak. Periksa API key di Settings > Secrets.'
            : 'Gemini API key is invalid or denied. Please check your key in Settings > Secrets.',
      });
      return;
    }

    if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        code: 'QUOTA_EXCEEDED',
        aiAvailable: false,
        error:
          language === 'id'
            ? 'Kuota AI sementara habis (429). Coba beberapa saat lagi atau gunakan Pencocok Menu Lokal.'
            : 'AI quota temporarily exceeded (429). Try again shortly or use Local Menu Matcher.',
      });
      return;
    }

    res.status(status === 503 || message === 'AI_TIMEOUT' ? 503 : 500).json({
      code: message === 'AI_TIMEOUT' ? 'AI_TIMEOUT' : 'UPSTREAM_ERROR',
      aiAvailable: false,
      error:
        language === 'id'
          ? 'Layanan AI sedang sibuk atau lambat merespons. Silakan coba lagi atau gunakan Pencocok Menu Lokal.'
          : 'AI service is temporarily busy or timed out. Please retry or use Local Menu Matcher.',
    });
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint tidak ditemukan.' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AFTER HOUR server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
