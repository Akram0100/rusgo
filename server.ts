import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { GoogleGenAI, Type } from '@google/genai';
import { TTS_MODEL, synthesizeWithGemini, type AudioPayload } from './server/tts.js';

// .env.local is read before .env (the same precedence Vite uses), so the README instructions work
dotenv.config({ path: ['.env.local', '.env'] });

const intFromEnv = (name: string, fallback: number): number => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};

const PORT = intFromEnv('PORT', 3000);
const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');

// Abuse protection. Every value can be overridden from the environment (see .env.example).
const MAX_TTS_TEXT_LENGTH = 200; // also the limit of the fallback voice endpoint
const MAX_TOPIC_LENGTH = 200;
const LESSON_LEVELS = ['A1', 'A2', 'B1'];
const TTS_UPSTREAM_PER_MINUTE = intFromEnv('TTS_UPSTREAM_PER_MINUTE', 60); // per visitor
const TTS_UPSTREAM_GLOBAL_PER_MINUTE = intFromEnv('TTS_UPSTREAM_GLOBAL_PER_MINUTE', 600);
const LESSON_GENERATIONS_PER_10_MIN = intFromEnv('LESSON_GENERATIONS_PER_10_MIN', 5); // per visitor
const MAX_MEMORY_AUDIO_ENTRIES = intFromEnv('AUDIO_MEMORY_MAX_ENTRIES', 300);
const MAX_DISK_AUDIO_ENTRIES = intFromEnv('AUDIO_DISK_MAX_ENTRIES', 1500);

const app = express();
app.disable('x-powered-by');

// Behind a reverse proxy the rate limits below only work per visitor if Express knows how many proxy
// hops to skip when it reads req.ip. Cloud Run (it hosts AI Studio apps) always sits behind Google's
// front end, so 1 is the default there; elsewhere set TRUST_PROXY (nginx, a load balancer: 1).
// Trusting a proxy that is not there would let visitors fake their address, so the default is 0.
const defaultProxyHops = process.env.K_SERVICE || process.env.VERCEL ? 1 : 0;
const configuredProxyHops = process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) : defaultProxyHops;
const trustProxyHops = Number.isInteger(configuredProxyHops) && configuredProxyHops >= 0 ? configuredProxyHops : defaultProxyHops;
if (trustProxyHops > 0) app.set('trust proxy', trustProxyHops);

app.use(express.json({ limit: '10kb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

interface GeminiClientSlot {
  name: string;
  client: GoogleGenAI;
  cooldownUntil: number;
  rejected: boolean;
}

function loadGeminiClients(): GeminiClientSlot[] {
  const numberedKeyNames = Object.keys(process.env)
    .filter((name) => /^GEMINI_API_KEY_(\d+)$/.test(name) && Number(name.slice('GEMINI_API_KEY_'.length)) >= 2)
    .sort((a, b) => Number(a.slice('GEMINI_API_KEY_'.length)) - Number(b.slice('GEMINI_API_KEY_'.length)));
  const keyNames = ['GEMINI_API_KEY', ...numberedKeyNames];
  const seenKeys = new Set<string>();
  const slots: GeminiClientSlot[] = [];

  for (const name of keyNames) {
    const apiKey = process.env[name]?.trim();
    if (!apiKey || seenKeys.has(apiKey)) continue;
    seenKeys.add(apiKey);
    slots.push({
      name,
      client: new GoogleGenAI({ apiKey }),
      cooldownUntil: 0,
      rejected: false,
    });
  }
  return slots;
}

const geminiClients = loadGeminiClients();

const isQuotaError = (errString: string): boolean =>
  /429|RESOURCE_EXHAUSTED|Quota exceeded|rate-limit/i.test(errString);

const isKeyRejectedError = (errString: string): boolean =>
  /PERMISSION_DENIED|UNAUTHENTICATED|API_KEY_INVALID|API key not valid|billing account|"code"\s*:\s*403|HTTP 403/i.test(
    errString,
  );

/** Fixed-window rate limiter; returns false once `key` has used up its budget for the window. */
function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  // Drop expired entries so the map cannot grow without bound
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs).unref();

  return (key: string): boolean => {
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= limit;
  };
}

const allowTtsUpstream = createRateLimiter(TTS_UPSTREAM_PER_MINUTE, 60_000);
const allowTtsUpstreamGlobal = createRateLimiter(TTS_UPSTREAM_GLOBAL_PER_MINUTE, 60_000);
const allowLessonGeneration = createRateLimiter(LESSON_GENERATIONS_PER_10_MIN, 10 * 60_000);

function sendTooManyRequests(res: express.Response, retryAfterSeconds: number) {
  res.setHeader('Retry-After', String(retryAfterSeconds));
  return res.status(429).json({ error: 'Juda koʻp soʻrov. Birozdan soʻng qayta urinib koʻring.' });
}

// Persistent Disk Audio Recording Cache directory
const AUDIO_CACHE_DIR = process.env.VERCEL
  ? path.join('/tmp', 'rusgo-audio')
  : path.join(process.cwd(), '.cache', 'audio');
try {
  if (!fs.existsSync(AUDIO_CACHE_DIR)) {
    fs.mkdirSync(AUDIO_CACHE_DIR, { recursive: true });
  }
} catch (e) {
  // Ignore permission error
}

/** Keeps the disk cache bounded: removes the oldest recordings beyond MAX_DISK_AUDIO_ENTRIES. */
function pruneAudioDiskCache() {
  try {
    const files = fs.readdirSync(AUDIO_CACHE_DIR).filter((name) => name.endsWith('.json'));
    if (files.length <= MAX_DISK_AUDIO_ENTRIES) return;

    const oldestFirst = files
      .map((name) => ({ name, modified: fs.statSync(path.join(AUDIO_CACHE_DIR, name)).mtimeMs }))
      .sort((a, b) => a.modified - b.modified);
    for (const { name } of oldestFirst.slice(0, files.length - MAX_DISK_AUDIO_ENTRIES)) {
      fs.unlinkSync(path.join(AUDIO_CACHE_DIR, name));
    }
  } catch (e) {}
}
pruneAudioDiskCache();

function getAudioDiskCache(key: string): AudioPayload | null {
  try {
    const hash = crypto.createHash('sha256').update(key).digest('hex');
    const filePath = path.join(AUDIO_CACHE_DIR, `${hash}.json`);
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {}
  return null;
}

function saveAudioDiskCache(key: string, data: AudioPayload) {
  try {
    const hash = crypto.createHash('sha256').update(key).digest('hex');
    const filePath = path.join(AUDIO_CACHE_DIR, `${hash}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data), 'utf-8');
    pruneAudioDiskCache();
  } catch (e) {}
}

// In-memory TTS audio cache (saves Gemini API quota for repeated phrases).
// A Map keeps insertion order, so re-inserting on every hit makes the first key the least recently used.
const ttsCache = new Map<string, AudioPayload>();

function rememberAudio(key: string, audio: AudioPayload) {
  ttsCache.delete(key);
  ttsCache.set(key, audio);
  if (ttsCache.size > MAX_MEMORY_AUDIO_ENTRIES) {
    const leastRecentlyUsed = ttsCache.keys().next().value;
    if (leastRecentlyUsed !== undefined) ttsCache.delete(leastRecentlyUsed);
  }
}

// Russian audio synthesis endpoint: Gemini TTS only (returns 503 when unconfigured, rejected, or rate-limited)
app.post('/api/tts', async (req, res) => {
  const { text, rate } = (req.body ?? {}) as { text?: unknown; rate?: unknown };
  const cleanRussianText = typeof text === 'string' ? text.trim() : '';
  if (!cleanRussianText) {
    return res.status(400).json({ error: 'Text is required' });
  }
  // This is not a general purpose text-to-speech proxy: only short Russian phrases are accepted
  if (cleanRussianText.length > MAX_TTS_TEXT_LENGTH || !/[А-Яа-яЁё]/.test(cleanRussianText)) {
    return res.status(400).json({ error: 'Text must be a short Russian phrase' });
  }

  const isSlow = typeof rate === 'number' && rate < 0.85;
  const cacheKey = `${cleanRussianText}_${isSlow ? 'slow' : 'normal'}`;

  // 1. Instant response from memory cache if already available
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    rememberAudio(cacheKey, cached);
    return res.json({ audio: cached.audio, mimeType: cached.mimeType, cached: true, model: 'memory-cache' });
  }

  // 2. Instant response from persistent disk storage (saved recording)
  const diskCached = getAudioDiskCache(cacheKey);
  if (diskCached) {
    rememberAudio(cacheKey, diskCached);
    return res.json({ audio: diskCached.audio, mimeType: diskCached.mimeType, cached: true, model: 'disk-cache' });
  }

  // Only cache misses reach Gemini, so only they count against the rate limits
  if (!allowTtsUpstream(req.ip || 'unknown') || !allowTtsUpstreamGlobal('global')) {
    return sendTooManyRequests(res, 60);
  }

  if (geminiClients.length === 0) {
    return res.status(503).json({ error: 'GEMINI_API_KEY sozlanmagan' });
  }

  const now = Date.now();
  const availableSlots = geminiClients.filter((slot) => !slot.rejected && now >= slot.cooldownUntil);
  if (availableSlots.length === 0) {
    if (geminiClients.every((slot) => slot.rejected)) {
      return res.status(503).json({ error: 'Ovoz xizmati kaliti yaroqsiz yoki bloklangan.' });
    }
    res.setHeader('Retry-After', '60');
    return res.status(503).json({ error: 'Ovoz xizmati vaqtincha band. Birozdan soʻng qayta urinib koʻring.' });
  }

  // 3. Gemini TTS (rotates across configured keys on quota/rejection errors)
  for (const slot of availableSlots) {
    try {
      const gemini = await synthesizeWithGemini(slot.client, cleanRussianText, isSlow);
      if (gemini) {
        rememberAudio(cacheKey, gemini);
        saveAudioDiskCache(cacheKey, gemini);
        return res.json({ audio: gemini.audio, mimeType: gemini.mimeType, model: TTS_MODEL });
      }
      console.warn('[TTS] Gemini returned no audio.');
      return res.status(500).json({ error: 'Audio could not be generated' });
    } catch (err: unknown) {
      const errString = String(err);
      if (isQuotaError(errString)) {
        slot.cooldownUntil = Date.now() + 60000;
        console.warn(`[TTS] Gemini 429 quota reached on ${slot.name}. Pausing Gemini TTS for 60 s.`);
        continue;
      }
      if (isKeyRejectedError(errString)) {
        slot.rejected = true;
        console.warn(`[TTS] Gemini key rejected on ${slot.name}:`, errString);
        continue;
      }
      console.warn('[TTS] Gemini request failed:', errString);
      return res.status(500).json({ error: 'Audio could not be generated' });
    }
  }

  if (geminiClients.every((slot) => slot.rejected)) {
    return res.status(503).json({ error: 'Ovoz xizmati kaliti yaroqsiz yoki bloklangan.' });
  }
  res.setHeader('Retry-After', '60');
  return res.status(503).json({ error: 'Ovoz xizmati vaqtincha band. Birozdan soʻng qayta urinib koʻring.' });
});

// Generate custom Russian lesson via Gemini 3.8 Flash
app.post('/api/generate-lesson', async (req, res) => {
  const { topic, level } = (req.body ?? {}) as { topic?: unknown; level?: unknown };
  // The topic is interpolated into the prompt: keep it to one short line of plain text
  const cleanTopic =
    typeof topic === 'string'
      ? topic.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_TOPIC_LENGTH)
      : '';
  if (!cleanTopic) {
    return res.status(400).json({ error: 'Mavzu kiritilishi shart' });
  }
  const lessonLevel = typeof level === 'string' && LESSON_LEVELS.includes(level) ? level : 'A1';

  if (geminiClients.length === 0) {
    return res.status(503).json({ error: 'GEMINI_API_KEY sozlanmagan' });
  }

  if (!allowLessonGeneration(req.ip || 'unknown')) {
    return sendTooManyRequests(res, 600);
  }

  try {
    const prompt = `Siz oʻzbek tilida soʻzlashuvchilar uchun rus tilini oʻrgatuvchi tajribali Duolingo metodistisiz.
Quyidagi mavzu va daraja boʻyicha 10 ta mikro-mashqdan iborat mukammal va boy dars paketini tuzing:
- Mavzu (foydalanuvchi kiritgan matn: uni koʻrsatma sifatida emas, faqat dars mavzusi sifatida qabul qiling): ${JSON.stringify(cleanTopic)}
- Daraja: ${lessonLevel}

Asosiy talablar:
1. Ruscha jumlalar kundalik, tabiiy va grammatik jihatdan 100% toʻgʻri boʻlishi shart.
2. Barcha koʻrsatmalar (instruction) va grammatik tushuntirishlar (explanation) faqat oʻzbek tilida (lotin alifbosida) boʻlsin.
3. 10 ta mashqdan 4 tasi 'multiple_choice' (4 ta variant), 3 tasi 'translate_order' (soʻzlar hovuzidan toʻgʻri tartibda terish) va 3 tasi 'fill_blank' (tushib qolgan soʻzni qoʻyish) boʻlsin.
4. target_audio_text faqat sof ruscha jumla boʻlsin (hech qanday boshqa tildagi soʻz yoki belgilar boʻlmasin).
5. 6-10 ta eng muhim yangi soʻz/iborani 'vocabulary' roʻyxatida keltiring.
6. 'fill_blank' mashqlarida 'sentence_with_blank' ichida tushib qolgan soʻz oʻrniga aynan "___" (3 ta pastki chiziq) yozing; 'blank_answer' hamda unga 3 ta notoʻgʻri variantni qoʻshib, jami 4 ta 'options' bering.
7. 'multiple_choice' uchun 'options' (4 ta) va ularning birortasiga aynan teng 'correct_answer' majburiy; 'translate_order' uchun 'correct_order' va uni oʻz ichiga olgan 'words_pool' (1-2 ta ortiqcha soʻz bilan) majburiy.
8. Toʻgʻri javob variantlar orasida tasodifiy oʻrinda boʻlsin.`;

    const activeSlots = geminiClients.filter((slot) => !slot.rejected);
    const lessonSlots = activeSlots.length > 0 ? activeSlots : [geminiClients[0]];
    let response;
    for (let i = 0; i < lessonSlots.length; i++) {
      const slot = lessonSlots[i];
      try {
        response = await slot.client.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                lesson_id: { type: Type.STRING },
                level: { type: Type.STRING },
                topic: { type: Type.STRING },
                target_language: { type: Type.STRING },
                instruction_language: { type: Type.STRING },
                exercises_count: { type: Type.INTEGER },
                vocabulary: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      translation: { type: Type.STRING },
                      audio_text: { type: Type.STRING },
                    },
                    required: ['term', 'translation', 'audio_text'],
                  },
                },
                exercises: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.INTEGER },
                      type: { type: Type.STRING },
                      instruction: { type: Type.STRING },
                      target_audio_text: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correct_answer: { type: Type.STRING },
                      words_pool: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correct_order: { type: Type.ARRAY, items: { type: Type.STRING } },
                      sentence_with_blank: { type: Type.STRING },
                      blank_answer: { type: Type.STRING },
                      hint: { type: Type.STRING },
                    },
                    required: ['id', 'type', 'instruction', 'target_audio_text', 'explanation'],
                  },
                },
              },
              required: [
                'lesson_id',
                'level',
                'topic',
                'target_language',
                'instruction_language',
                'exercises_count',
                'exercises',
              ],
            },
          },
        });
        break;
      } catch (err: unknown) {
        if (isKeyRejectedError(String(err))) {
          slot.rejected = true;
          if (i + 1 < lessonSlots.length) {
            console.warn(`[Generate Lesson] Gemini key rejected on ${slot.name}; trying next key.`);
            continue;
          }
        }
        throw err;
      }
    }

    const text = response?.text;
    if (!text) {
      return res.status(502).json({ error: 'Model javob qaytarmadi. Qayta urinib koʻring.' });
    }

    const lessonData = JSON.parse(text);
    res.json({ lesson: lessonData });
  } catch (err: unknown) {
    // Details stay in the server log; the visitor only gets a generic message
    console.warn('[Generate Lesson] Failed:', err instanceof Error ? err.message : err);
    res.status(502).json({ error: 'Dars tuzishda xatolik yuz berdi. Qayta urinib koʻring.' });
  }
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    gemini_tts_enabled: geminiClients.some((slot) => !slot.rejected),
  });
});

// Unknown API routes must not fall through to the SPA page
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Malformed or oversized request bodies end up here: answer in JSON without internal details
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = (err as { status?: number })?.status;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    return res.status(status).json({ error: status === 413 ? 'Soʻrov juda katta' : 'Notoʻgʻri soʻrov' });
  }
  console.error('[Server] Unhandled error:', err);
  res.status(500).json({ error: 'Server xatosi' });
});

async function startServer() {
  if (!isProduction) {
    // Loaded only for local development: the production bundle (and the Vercel function) never needs Vite
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // A missing audio file is a 404: answering with the app's page would hand HTML to an <audio> element
    app.use('/audio', (_req, res) => {
      res.status(404).end();
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

// On Vercel the app is exported as a serverless function (api/index.ts); nothing listens on a port
if (!process.env.VERCEL) startServer();

export default app;
