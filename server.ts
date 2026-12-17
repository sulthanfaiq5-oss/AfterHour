import express from 'express';
import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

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

function buildRuleBasedRecommendations(req: MoodMakerRequest): MoodRecommendation[] {
  const { mood, purpose, beveragePref, flavorPref, tempPref, budget, language, catalog } = req;

  const eligible = catalog.filter((item) => {
    if (!item.available || !item.isDrink) return false;
    if (item.price > budget) return false;
    const isCoffee = item.category === 'Coffee' || item.category === 'Signature Coffee';
    if (beveragePref === 'coffee' && !isCoffee) return false;
    if (beveragePref === 'non-coffee' && isCoffee) return false;
    if (tempPref !== 'any' && item.temps.length > 0 && !item.temps.includes(tempPref)) return false;
    return true;
  });

  const pool =
    eligible.length > 0
      ? eligible
      : catalog.filter((item) => item.available && item.isDrink && item.price <= Math.max(budget, 28000));

  const scored = pool.map((item) => {
    let score = 0;
    if (item.flavorTags.includes(flavorPref)) score += 4;
    if (item.moodTags.includes(mood)) score += 3;
    if (purpose === 'study' || purpose === 'work') {
      if (item.moodTags.includes('focus')) score += 2;
    } else if (purpose === 'relax') {
      if (item.moodTags.includes('chill') || item.moodTags.includes('comfort')) score += 2;
    } else if (purpose === 'meal') {
      if (item.flavorTags.includes('fruity') || item.category === 'Tea') score += 2;
    }
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score || a.item.price - b.item.price);
  const top = scored.slice(0, 3);

  return top.map(({ item }) => {
    const tempNote = tempPref === 'any' ? '' : tempPref === 'Hot' ? (language === 'id' ? 'hangat' : 'warm') : (language === 'id' ? 'dingin' : 'iced');
    const reason =
      language === 'id'
        ? `Cocok untuk suasana ${mood} dan aktivitas ${purpose}: menghadirkan karakter rasa ${flavorPref}${tempNote ? ` (${tempNote})` : ''} dalam batas budget Rp${budget.toLocaleString('id-ID')}.`
        : `Matched for a ${mood} mood during ${purpose}: brings a ${flavorPref}${tempNote ? ` (${tempNote})` : ''} profile comfortably within your Rp${budget.toLocaleString('id-ID')} budget.`;
    return { productId: item.id, reason };
  });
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
      res.status(400).json({ error: 'Invalid Mood Maker payload.' });
      return;
    }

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
      budget: Math.max(15000, Math.min(40000, Number(body.budget) || 28000)),
      language: body.language === 'en' ? 'en' : 'id',
      catalog: body.catalog.slice(0, 40),
    };

    const apiKey = process.env.GEMINI_API_KEY;
    const hasKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim().length > 10);

    if (!hasKey) {
      const recommendations = buildRuleBasedRecommendations(sanitizedReq);
      res.json({
        mode: 'rule-based',
        aiAvailable: false,
        recommendations,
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
    const catalogForPrompt = eligibleCatalog.length > 0 ? eligibleCatalog : sanitizedReq.catalog.filter((i) => i.available && i.isDrink);

    const promptText = `You are the AFTER HOUR Mood Maker barista assistant.
Customer preferences:
- Mood: ${sanitizedReq.mood}
- Activity/Purpose: ${sanitizedReq.purpose}
- Category preference: ${sanitizedReq.beveragePref}
- Flavor preference: ${sanitizedReq.flavorPref}
- Temperature: ${sanitizedReq.tempPref}
- Max Budget: Rp${sanitizedReq.budget}
- Language for output reasons: ${sanitizedReq.language === 'id' ? 'Indonesian' : 'English'}

Available drinks catalog (choose ONLY from these product IDs):
${JSON.stringify(catalogForPrompt.map((c) => ({ id: c.id, name: c.name, category: c.category, price: c.price, flavorTags: c.flavorTags, temps: c.temps })))}

Rules:
1. Return at most 3 recommendations from the provided catalog IDs.
2. Never claim coffee cures medical issues, depression, anxiety, or mood disorders. Keep tone warm, practical, and focused on flavor & coffee moment.
3. Keep each reason under 28 words in ${sanitizedReq.language === 'id' ? 'Indonesian' : 'English'}.`;

    const aiPromise = ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productId: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('AI timeout')), 6000)
    );

    const response = await Promise.race([aiPromise, timeoutPromise]);

    const parsed = JSON.parse((response.text ?? '{"recommendations":[]}').trim()) as {
      recommendations?: MoodRecommendation[];
    };

    const validIds = new Set(sanitizedReq.catalog.map((c) => c.id));
    const filtered = (parsed.recommendations ?? [])
      .filter((r) => typeof r.productId === 'string' && validIds.has(r.productId) && typeof r.reason === 'string')
      .slice(0, 3);

    if (filtered.length === 0) {
      res.json({
        mode: 'rule-based',
        aiAvailable: true,
        recommendations: buildRuleBasedRecommendations(sanitizedReq),
      });
      return;
    }

    res.json({
      mode: 'ai',
      aiAvailable: true,
      recommendations: filtered,
    });
  } catch (err) {
    console.error('Mood Maker error, switching to rule-based fallback:', err instanceof Error ? err.message : err);
    const body = req.body as MoodMakerRequest;
    res.json({
      mode: 'rule-based',
      aiAvailable: false,
      fallbackReason: 'AI service unavailable; using rule-based matcher.',
      recommendations: buildRuleBasedRecommendations({
        mood: String(body?.mood || 'focus'),
        purpose: String(body?.purpose || 'work'),
        beveragePref: body?.beveragePref || 'any',
        flavorPref: body?.flavorPref || 'creamy',
        tempPref: body?.tempPref || 'any',
        budget: Number(body?.budget) || 28000,
        language: body?.language === 'en' ? 'en' : 'id',
        catalog: Array.isArray(body?.catalog) ? body.catalog : [],
      }),
    });
  }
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
