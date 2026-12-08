# RusGo: AI agent uchun ko'rsatma

Bu fayl loyihani davom ettiradigan AI agent uchun yozilgan. Ishni boshlashdan oldin to'liq o'qing.

## 1. Loyiha nima

**RusGo** — o'zbek tilida so'zlashuvchilar (asosan Rossiyadagi mehnat muhojirlari) uchun rus tili ilovasi, Duolingo uslubida. Asosiy daraja A1. A2 va B1 darslari ham bor.

- Sayt: https://rusgo.vercel.app. `main` branchga har push bo'lganda Vercel avtomatik deploy qiladi, odatda 1–2 daqiqada.
- Repo: https://github.com/Akram0100/rusgo, branch `main`.
- Stek:
  - Vite + React + TypeScript + Tailwind;
  - Express server (`server.ts`, Vercelda `api/index.ts`);
  - Firebase (login, Firestore sinxron);
  - Gemini API: ovoz (TTS) va AI dars yaratish;
  - PWA (service worker).

## 2. Foydalanuvchi bilan ishlash qoidalari (MAJBURIY)

1. **Foydalanuvchiga o'zbek tilida javob bering.** Har javob oxirida aniq bitta taklif bering, foydalanuvchi uni "ok" bilan tasdiqlaydi.
2. **Commit va push faqat foydalanuvchi "ok" degandan keyin qilinadi**, har to'plam alohida tasdiqlanadi. Force-push, rebase, amend qilmang, git config va remote URLni o'zgartirmang.
3. **`.env` faylini hech qachon ochmang, chiqarmang, commit qilmang.** Unda Gemini kalitlari turadi: `GEMINI_API_KEY`, `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`, ... (istalgan raqamli kalitlar qo'llab-quvvatlanadi). Skriptlar uni o'zi o'qiydi.
4. **Yangi darslar yozilsa, push qilishdan oldin foydalanuvchiga so'z ro'yxatini ko'rsating.**
5. **Push qilgandan keyin saytda tekshiring.** Service worker deploydan keyingi birinchi yuklashda eski bundle beradi, shuning uchun sahifani 2 marta yuklang. Yangi bundle borligini `/assets/index-*.js` nomi o'zgarganidan bilasiz.
6. **Foydalanuvchiga real holatni ayting.** Test o'tmasa, buni yashirmang.

## 3. Buyruqlar

```bash
npm install            # bog'liqliklar (node_modules bor)
npm run lint           # tsc --noEmit — tip tekshiruvi
npm test               # logic + audio (155) va server (33) testlari
npm run test:rules     # Firestore qoidalari (58 test, emulyator)
npx vite build         # build tekshiruvi
npm run audio:generate # MP3 yaratish (Gemini TTS, kunlik limit)
npm run dev            # lokal server (tsx server.ts)
```

Har o'zgarishdan keyin quyidagilar o'tishi shart:
- `npm run lint` — xatosiz;
- `npm test` — hammasi pass;
- build — ishlaydi.

## 4. Kod tuzilishi

| Fayl | Nima |
|---|---|
| `src/data/lessons.ts`, `src/data/lesson1.ts` | `LESSON_1_DATA` (`lesson1.ts` ga tez boshlangʻich yuklash uchun ajratilgan), eski darslar `LESSON_2_DATA`…`LESSON_8_DATA`, **`A1_UNITS`** (12 ta boʻlim) va **`INITIAL_A1_LESSONS`**. Bu 72 ta A1 darsi osondan qiyinga tartibda, 12 bosqichda. O'quvchi ko'radigan dars raqami shu ro'yxatdagi o'rin. `INITIAL_LESSONS` = A1 + A2 + B1. |
| `src/data/a1Unit1.ts` … `a1Unit12.ts` | 9–72-darslar (`LESSON_9_DATA`…`LESSON_72_DATA`). Dars `lesson_id` lari yozilgan tartibni saqlaydi, o'qitish tartibi esa `INITIAL_A1_LESSONS` da. |
| `src/data/advancedLessons.ts` | A2 (3 dars), B1 (2 dars). |
| `src/data/alphabet.ts`, `src/components/AlphabetModal.tsx` | 0-dars — 33 ta kirill harfi, 5 ta oʻqish qoidasi va 12 savollik oʻqish mashqi (`React.lazy` orqali yuklanadi). |
| `src/data/grammar.ts`, `src/data/roleplay.ts` | Grammatika eslatmalari va 7 ta hayotiy rolli o'yin dialoglari. |
| `src/utils/units.ts`, `src/components/CourseRoadmap.tsx` | 12 ta A1 bo'limi xaritasi; har bir bo'limning 1-darsi boshidan ochiq (Ish, Hujjatlar, Sog'liq darhol ochiladi). |
| `src/types/lesson.ts` | `LessonPackage`. Mashq turlari: `multiple_choice`, `translate_order` (+ `accepted_orders`), `fill_blank`, `learn_word`, `type_word`. Lug'atda `alternatives` maydoni bor. |
| `src/utils/duolingoFlow.ts` | `buildDuolingoProgression` (pastda batafsil), `addRetry`, `lessonStepsDone`. |
| `src/utils/typing.ts` | Javob tekshiruvi (pastda batafsil). |
| `src/utils/review.ts` | Takrorlash: Leitner qutilari, 1/2/4/7/14/30 kun. Ma'lumot localStorage `rusgo_review_deck` va Firestore `reviewCards` da sinxronlanadi. |
| `src/utils/xp.ts` | XP: birinchi marta 50 + har karta uchun 5; takror o'tganda 10. |
| `src/App.tsx` | Asosiy holat, dinamik dars katalogi (`import('./data/lessons')`), `React.lazy` modallar va bulut sinxronizatsiyasi (`unlockedAchievements`, `completedRoleplays`, `lastActiveDate`, `reviewCards`). Keyingi dars ro'yxatdagi indeks bo'yicha ochiladi. |
| `src/utils/audioTexts.ts` | Ovozlanadigan hamma iboralar ro'yxati. |
| `scripts/generate-audio.ts` | Gemini TTS bilan `public/audio/*.mp3` va `public/audio/manifest.json` yaratadi. |
| `tests/logic.test.ts`, `tests/audio.test.ts`, `tests/server.test.mjs`, `tests/firestore-rules.test.mjs` | Testlar. Ular dars ma'lumotlari, audio, server va Firestore qoidalarini tekshiradi. |

`buildDuolingoProgression` darsni qadamlarga aylantiradi:
- lug'atdagi so'z birinchi uchragan mashqdan oldin "Yangi so'z" kartasi qo'yiladi;
- dars oxiriga bitta "Ruscha yozing" qadami qo'shiladi: lug'atdagi eng qisqa 1–2 so'zli ibora, so'roq sifatida o'zbekcha tarjimasi ko'rsatiladi;
- undan keyin 2 ta tinglash qadami keladi.

`src/utils/typing.ts`:
- `normalizeTyped`, `checkTyped`: katta-kichik harf, ё/е va tinish belgilari hisobga olinmaydi; 4+ harfli so'zda bitta harf xato bo'lsa, javob ✏️ eslatma bilan qabul qilinadi;
- `checkTypedAgainst` muqobil javoblarni ham tekshiradi;
- `isRightOrder` gap tuzish mashqini tekshiradi va muqobil tartiblarni qabul qiladi;
- `formatWordTile` gap tuzish (`translate_order`) bloklaridan oxirgi tinish belgisini koʻrinishda olib tashlaydi.

## 5. Dars yozish qoidalari (testlar ham tekshiradi)

1. **Lug'atdagi `term` lar butun kursda takrorlanmasligi kerak.**
2. **Har bir lug'at so'zi kartada o'rgatilishi va har dars karta bilan boshlanishi kerak.**
   - So'z o'sha darsdagi biror mashqning shu maydonlaridan birida aynan uchrashi shart: `target_audio_text`, `instruction`, `correct_answer`, `blank_answer`, `correct_order`. Taqqoslashda katta-kichik harf va tinish belgilari hisobga olinmaydi.
   - Variantlar (`options`) bu yerda hisobga olinmaydi.
3. **`fill_blank` qoidasi:** `sentence_with_blank` dagi `___` o'rniga `blank_answer` qo'yilsa, natija `target_audio_text` bilan aynan bir xil bo'lishi kerak.
4. **`translate_order` qoidalari:**
   - `words_pool` ichida `correct_order` dagi hamma so'z bo'lsin.
   - Ortiqcha bo'laklar bilan boshqa **to'g'ri** tarjima tuzilib qolmasin. Masalan, "день" bo'lagi bilan "Сегодня у меня выходной день" ham to'g'ri bo'lib qolardi.
   - Tabiiy muqobil tartiblar `accepted_orders` ga yoziladi va faqat o'sha so'zlardan tuziladi.
5. **Topshiriq yozish:**
   - Variantlari o'zbekcha bo'lgan savolda ruscha gap topshiriq matnida keltiriladi, chunki u faqat ovozda eshitiladi.
   - Topshiriq va yordamchi izoh (`hint`) javobni oldindan aytib qo'ymasin.
   - Topshiriqdagi o'zbekcha gap ruscha javobga aniq mos kelsin. Yarim ruscha gapni bo'sh joy bilan keltirmang, o'zbekcha nima deyish kerakligini yozing.
6. **Jins va murojaat shakli:**
   - Jinsli 1-shaxs iboralarga `alternatives` qo'shing, masalan "Я узбек" uchun "Я узбечка".
   - Do'stga "ты" va "Давай" ishlatiladi. Hamkasb yoki notanishga "вы" va "Возьмите" ishlatiladi.
7. **"Ruscha yozing" topshirig'i** (lug'atdagi tarjima) **bir ma'noli bo'lsin.** Masalan, "Issiq (havo haqida)" → "Жарко". Faqat "Issiq" bo'lsa, o'quvchi "тепло" deb yozishi mumkin.
8. **O'zbek imlosi:**
   - oʻ va gʻ da U+02BB (ʻ), tutuq belgisida U+02BC (ʼ) ishlatiladi;
   - "Aytingchi" deb yoziladi, "Ayting-chi" emas.
9. **Ruscha iborani o'zgartirsangiz:** agar uning MP3 fayli bo'lsa, manifestda eskirgan yozuv qoladi va `tests/audio.test.ts` ("holds nothing stale") yiqiladi.
   - Eskirgan yozuvni `public/audio/manifest.json` dan o'chiring, MP3 faylini ham o'chiring.
   - Manifest formati: `JSON.stringify({version:1, complete, files}, null, 1) + '\n'`, `files` kalit bo'yicha saralangan.
   - Generator buni faqat to'liq yugurishda o'zi tozalaydi.

## 6. Audio (MP3)

- **Holat:** 1554 ta iboradan 464 tasining MP3 fayli bor (29.9%, ~5.92 MB). Qolganlarini sayt `/api/tts` orqali faqat o'quvchi bosganda Gemini TTS bilan jonli ovozlaydi (fonda oldindan yuklash `60d7f7d` da, Google Translate robot fallback ovozi esa `57d0c6e` da to'liq olib tashlangan); kvota tugasa yoki kalitlar rad etilsa `/api/tts` `503` qaytaradi.
- **Kunlik limit:**
  - `GEMINI_API_KEY` — kuniga ~100 so'rov (yoki free tierda ~10). Bu kvotani saytning `/api/tts` i ham ishlatadi.
  - `GEMINI_API_KEY_2`, `_3`, `_4`, `_5`, `_6`, ... — istalgan raqamli kalitlar generator (`0ca45e4`) va `server.ts` (`536cc33`) da avtomatik o'qiladi, har bir alohida loyiha kuniga ~10 tadan beradi.
  - Kvota kalitga emas, Google Cloud **loyihasiga** beriladi. Generator ham (`0ca45e4`), server ham (`536cc33`) bir kalitning limiti tugasa yoki `403`/billing xatosi chiqsa, darhol keyingisiga o'tadi.
- **Kunlik ish tartibi.** `.github/workflows/daily-audio.yml` (`8021c62`) har kuni `08:15 UTC` (Toshkent vaqti `13:15`) da avtomatik ishga tushadi (GitHub Actions Secrets da `GEMINI_API_KEY`, `GEMINI_API_KEY_2`, ... `_15` gacha sozlangach, limitga yetguncha yaratilgan MP3 larni `npm run test:logic` dan o'tkazib `public/audio` ga push qiladi). Qo'lda:
  1. `npm run audio:generate`
  2. `npm test`
  3. faqat `public/audio` papkasini commit qiling;
  4. push qiling, faqat foydalanuvchi "ok" desa.
- **Yo'l:** papka `public/audio`, `audio/` emas.

## 7. Hozirgi holat (2026-12-09)

Hammasi oxirgi commit `f919ce4` gacha push qilingan va saytda ishlayapti (`index-RkuUfU1w.js`).

- **Kontent:**
  - 72 ta A1 darsi (720 so'z; A2/B1 bilan jami 77 dars, 760 so'z) osondan qiyinga 12 bosqichda tartiblangan.
  - Har darsda taxminan 10 so'z va 10 mashq. Dars oqimi: kartalar, mashqlar, 1 yozish va 2 tinglash qadami.
  - Xato javob berilgan mashq dars oxirida qaytib keladi.
  - Takrorlash (spaced repetition) ishlaydi.
- **Sifat:**
  - Kontent ikki marta to'liq tekshirildi.
  - Har bir so'z kartada o'rgatiladi.
  - 100 ta gap tuzish mashqi erkin so'z tartibini qabul qiladi.
- **Saytda sinov:** 1–4-darslar yangi o'quvchi sifatida boshidan oxirigacha o'tildi, hammasi ishladi.
- **Oxirgi commit `196e44a`.** Unda uchta tuzatish bor:
  - yangi yoki qayta boshlangan dars sahifaning tepasidan ochiladi;
  - natija ekranidan "JSON kodini koʻrish" tugmasi olib tashlandi (u menyuda qoldi);
  - "Kunlik maqsad" oynasi telefonda (`sm` dan tor ekranda) ko'rsatilmaydi.

  Bu uchala tuzatish hamda natija ekranidan "Keyingi darsga oʻtish" bossangiz yangi dars tepadan ochilishi brauzerda tekshirilib tasdiqlandi (`4/4` PASS).
- **Keyingi commitlar:**
  - `d35fdb2`: +159 ta MP3 qo'shildi (jami 307/1013);
  - `60d7f7d`: `/api/tts` ni fonda oldindan chaqirish olib tashlandi;
  - `a80ae42`: ishlatilmayotgan `motion` paketi va 3 ta keraksiz fayl (`LessonSelector.tsx`, `PWAInstallButton.tsx`, `usePWAInstall.ts`) o'chirildi, `bun.lock` yangilandi; saytda `index-Da1q6akg.js` bilan tekshirildi;
  - `0ca45e4` va `7aceeb3`: istalgan raqamli Gemini kalitlari + `403` kalitni tashlab o'tish qo'shildi, +56 ta MP3 yaratildi (jami `363/1041`);
  - `aea18f7`: 8 bo'limli A1 kurs xaritasi (`CourseRoadmap`) va har bo'limning 1-darsini darhol ochish qo'shildi;
  - `6e6311b`: muloqot simulyatoriga 4 ta hayotiy dialog qo'shildi (jami 7 ta), variantlar aralashtirildi;
  - `b3a0459`: `reviewCards`, `unlockedAchievements`, `completedRoleplays`, `lastActiveDate` Firestore'ga sinxronlandi va `firestore.rules` yangilandi;
  - `57d0c6e`: Google Translate robot fallback ovozi olib tashlandi (faqat Gemini TTS + `v6_` brauzer keshi); saytda `index-BrCudgc9.js` bilan tekshirildi;
  - `a0eee1b`: `AGENTS.md` yangilandi;
  - `5247c0d`: kod-splitting (`LESSON_1_DATA` ajratildi, 15 ta modal/xarita lazy qilindi; asosiy bandl `721 kB` → `294 kB`); saytda `index-CBdrO-HA.js` bilan tekshirildi;
  - `e33cdcd`: `0-dars` — Kirill alifbosi (33 harf), 5 ta oʻqish qoidasi va 12 savollik oʻqish mashqi (`AlphabetModal`) qoʻshildi; saytda `index-DboS83N_.js` bilan tekshirildi;
  - `536cc33`: serverda koʻp kalitli Gemini almashish (`GEMINI_API_KEY`, `_2`, ...), `403`/rad etilgan kalitda `503` qaytarish, eski `aistudio-build` sarlavhasini olib tashlash va PWA `navigateFallbackDenylist` (`/api/`, `/audio/`) qoʻshildi; saytda `/api/health` (`200 JSON`) va `/api/tts` (`503`) tekshirildi;
  - `f02bb99`: `AGENTS.md` yangilandi;
  - `373de04`: `formatWordTile` orqali gap tuzish (`translate_order`) bloklaridan oxirgi tinish belgilari olib tashlandi; saytda `index-CpbZSn_e.js` bilan tekshirildi;
  - `8021c62`: kunlik avtomatik MP3 yaratish uchun `.github/workflows/daily-audio.yml` GitHub Actions workflow qoʻshildi;
  - `bd9ed56`: 9-boʻlim (`a1Unit9.ts`, 49–54-darslar — bank, tarif, kommunal, dostavka, maishiy xizmatlar, MFTS; +60 soʻz) qoʻshildi; saytda `index-_rngeNHl.js` bilan tekshirildi;
  - `9554cb3`: `AGENTS.md` yangilandi;
  - `5e9a082`: 10-boʻlim (`a1Unit10.ts`, 55–60-darslar — ombor/logistika, avtomobil/yoʻl harakati, bogʻcha/maktab, tabiat/dam olish, fikr bildirish, mehmondorchilik; +60 soʻz) qoʻshildi; saytda `index-CEvh0OpV.js` bilan tekshirildi;
  - `0aac391`: +54 ta MP3 qoʻshildi (jami `417/1314`, `5.41 MB`);
  - `036ff4f`: `AGENTS.md` yangilandi;
  - `46545be`: +47 ta MP3 qoʻshildi (jami `464/1314`, `5.92 MB`);
  - `68e2170`: 11-boʻlim (`a1Unit11.ts`, 61–66-darslar — hayvonlar, sport, kino/teatr, uy texnikasi, vaqt/muddat/reja, asosiy sifatlar; +60 soʻz) qoʻshildi; saytda `index-DI4iJk67.js` bilan tekshirildi;
  - `7e77ffe`: `AGENTS.md` yangilandi;
  - `f919ce4`: 12-boʻlim (`a1Unit12.ts`, 67–72-darslar — taʼlim/imtihon, oyoq kiyim/aksessuarlar, stomatolog/tahlillar, kundalik va muloqot feʼllari, joylashuv/bogʻlovchilar; +60 soʻz) qoʻshildi; saytda `index-RkuUfU1w.js` bilan tekshirildi.

## 8. Ochiq ishlar (taklif tartibida)

1. **Vercelda ishlayotgan `GEMINI_API_KEY` (va istalsa `GEMINI_API_KEY_2`, `_3`, ...) ni yangilash:** jonli saytda `POST /api/tts` hozir `503` (`"Ovoz xizmati kaliti yaroqsiz yoki bloklangan."`) qaytaryapti. Vercel → Settings → Environment Variables da ishlayotgan kalitni qoʻshib qayta deploy qilish kerak.
2. **GitHub Actions Secrets ni sozlash:** `.github/workflows/daily-audio.yml` har kuni avtomatik MP3 yaratishi uchun Repo → Settings → Secrets and variables → Actions da `GEMINI_API_KEY` (va zaxira `_2`, `_3`, ...) ni kiritish kerak.
3. **Kichik ekranda 4-variant pastki "Tekshirish" paneli ostida qolishi mumkin.** Sahifa aylanadi, shuning uchun bu hozircha qoldirilgan.
4. **Texnik qarzlar:**
   - `firestore.rules` yangilandi (emulyatorda 58/58 pass), lekin Firebase'ga hali deploy qilinmagan (`gen-lang-client-0819871674` loyihasiga ruxsati bor Firebase CLI hisobi orqali deploy qilish kerak).
   - Firebase web apiKey ommaviy repoda turibdi; Google Cloud'da kalitga cheklov qo'yish kerak.
   - XP brauzerda hisoblanadi; haqiqiy reyting uchun server tomonida hisoblash kerak.
   - Oflayn ijro sinalmagan.
5. **Kontentni kengaytirish:** TRKI A1 minimumi ~780 so'z, hozir 720 ta A1 soʻz (jami 760 soʻz) bor. Yangi bo'lim yozishdan oldin mavzular va so'z ro'yxatini foydalanuvchiga ko'rsating.
6. **Rus tili egasi tekshiruvi:** Claude artifact sahifasi bor (https://claude.ai/artifact/JjtLKzSefs8N9bjkaQJmcA), lekin hali ishlatilmagan.
   - Tekshiruvchi natijani matn sifatida yuboradi. Satr formati: `- [a1_lesson_05/e9] Mashq 9 (XATO): ...` va keyingi qatorda `Izoh: ...`.
   - Kalitlar: `w<n>` — n-chi lug'at so'zi (0 dan sanaladi); `e<id>` — mashq id si.
