export type AlphabetGroupId =
  | 'familiar'
  | 'false_friends'
  | 'new_consonants'
  | 'special'
  | 'new_vowels';

export interface AlphabetLetter {
  upper: string;
  lower: string;
  latinApprox: string;
  tip: string;
  trapNote?: string;
  exampleRu: string;
  examplePron: string;
  exampleUz: string;
  audioText: string;
}

export interface AlphabetGroup {
  id: AlphabetGroupId;
  title: string;
  subtitle: string;
  badge: string;
  tone: 'emerald' | 'amber' | 'blue' | 'violet' | 'indigo';
  letters: AlphabetLetter[];
}

export interface ReadingRuleExample {
  ru: string;
  pron: string;
  uz: string;
  audioText: string;
}

export interface ReadingRule {
  id: string;
  title: string;
  summary: string;
  examples: ReadingRuleExample[];
}

export interface AlphabetQuizQuestion {
  id: string;
  kind: 'letter' | 'word';
  promptUz: string;
  displayRu: string;
  options: string[];
  correctAnswer: string;
  explanationUz: string;
  audioText?: string;
}

export const ALPHABET_GROUPS: AlphabetGroup[] = [
  {
    id: 'familiar',
    title: 'Tanish harflar',
    subtitle: 'Yozilishi ham, oʻqilishi ham lotin alifbosi bilan deyarli bir xil',
    badge: 'Oson • 5 ta',
    tone: 'emerald',
    letters: [
      {
        upper: 'А',
        lower: 'а',
        latinApprox: 'a',
        tip: 'Lotincha «A» kabi ochiq «a» tovushini beradi.',
        exampleRu: 'Мама',
        examplePron: 'mama',
        exampleUz: 'ona',
        audioText: 'Мама',
      },
      {
        upper: 'К',
        lower: 'к',
        latinApprox: 'k',
        tip: 'Lotincha «K» kabi qisqa «k» oʻqiladi.',
        exampleRu: 'Кот',
        examplePron: 'kot',
        exampleUz: 'mushuk',
        audioText: 'Кот',
      },
      {
        upper: 'М',
        lower: 'м',
        latinApprox: 'm',
        tip: 'Lotincha «M» bilan bir xil oʻqiladi.',
        exampleRu: 'Метро',
        examplePron: 'metro',
        exampleUz: 'metro',
        audioText: 'Метро',
      },
      {
        upper: 'О',
        lower: 'о',
        latinApprox: 'o / urgʻusiz: a',
        tip: 'Urgʻu tushganda «o», urgʻusiz boʻgʻinda esa «a» ga yaqin oʻqiladi.',
        exampleRu: 'Окно',
        examplePron: 'akno',
        exampleUz: 'deraza',
        audioText: 'Окно',
      },
      {
        upper: 'Т',
        lower: 'т',
        latinApprox: 't',
        tip: 'Lotincha «T» kabi oʻqiladi.',
        exampleRu: 'Такси',
        examplePron: 'taksi',
        exampleUz: 'taksi',
        audioText: 'Такси',
      },
    ],
  },
  {
    id: 'false_friends',
    title: 'Chalgʻituvchi harflar',
    subtitle: 'Lotinchaga oʻxshab koʻrinadi, lekin rus tilida mutlaqo boshqa tovush beradi',
    badge: 'Diqqat • 7 ta',
    tone: 'amber',
    letters: [
      {
        upper: 'В',
        lower: 'в',
        latinApprox: 'v',
        tip: 'Lotincha «B» ga oʻxshasa ham, doim «v» deb oʻqiladi.',
        trapNote: 'Lotincha B emas!',
        exampleRu: 'Вода',
        examplePron: 'vada',
        exampleUz: 'suv',
        audioText: 'Вода',
      },
      {
        upper: 'Е',
        lower: 'е',
        latinApprox: 'ye / e',
        tip: 'Soʻz boshida yoki unlidan keyin «ye», undoshdan keyin yumshoq «e» beradi.',
        trapNote: 'Soʻz boshida ye!',
        exampleRu: 'Нет',
        examplePron: 'nyet',
        exampleUz: 'yoʻq',
        audioText: 'Нет',
      },
      {
        upper: 'Н',
        lower: 'н',
        latinApprox: 'n',
        tip: 'Lotincha «H» shakliga ega, lekin rus tilida «n» tovushini beradi.',
        trapNote: 'Lotincha H emas!',
        exampleRu: 'Нос',
        examplePron: 'nos',
        exampleUz: 'burun',
        audioText: 'Нос',
      },
      {
        upper: 'Р',
        lower: 'р',
        latinApprox: 'r',
        tip: 'Lotincha «P» ga oʻxshaydi, ammo doim titroq «r» deb oʻqiladi.',
        trapNote: 'Lotincha P emas!',
        exampleRu: 'Работа',
        examplePron: 'rabota',
        exampleUz: 'ish',
        audioText: 'Работа',
      },
      {
        upper: 'С',
        lower: 'с',
        latinApprox: 's',
        tip: 'Lotincha «C» koʻrinishida boʻlsa-da, faqat «s» deb oʻqiladi.',
        trapNote: 'Lotincha C emas!',
        exampleRu: 'Сок',
        examplePron: 'sok',
        exampleUz: 'sharbat',
        audioText: 'Сок',
      },
      {
        upper: 'У',
        lower: 'у',
        latinApprox: 'u',
        tip: 'Lotincha «Y» harfiga oʻxshab koʻrinadi, lekin «u» tovushini beradi.',
        trapNote: 'Lotincha Y emas!',
        exampleRu: 'Утро',
        examplePron: 'utra',
        exampleUz: 'tong',
        audioText: 'Утро',
      },
      {
        upper: 'Х',
        lower: 'х',
        latinApprox: 'x',
        tip: 'Lotincha «X» (ks) emas, oʻzbekcha «x» tovushi kabi talaffuz qilinadi.',
        trapNote: 'ks emas, x!',
        exampleRu: 'Хлеб',
        examplePron: 'xlep',
        exampleUz: 'non',
        audioText: 'Хлеб',
      },
    ],
  },
  {
    id: 'new_consonants',
    title: 'Asosiy undoshlar',
    subtitle: 'Kundalik soʻzlarda eng koʻp uchraydigan yangi kirill undoshlari',
    badge: 'Yangi • 10 ta',
    tone: 'blue',
    letters: [
      {
        upper: 'Б',
        lower: 'б',
        latinApprox: 'b',
        tip: 'Jarangli «b» tovushi. Soʻz oxirida «p» ga yaqinlashadi.',
        exampleRu: 'Банк',
        examplePron: 'bank',
        exampleUz: 'bank',
        audioText: 'Банк',
      },
      {
        upper: 'Г',
        lower: 'г',
        latinApprox: 'g',
        tip: 'Oʻzbekcha «g» tovushi. «-ого/-его» qoʻshimchasida «v» oʻqiladi.',
        exampleRu: 'Город',
        examplePron: 'gorat',
        exampleUz: 'shahar',
        audioText: 'Город',
      },
      {
        upper: 'Д',
        lower: 'д',
        latinApprox: 'd',
        tip: 'Jarangli «d» tovushi. Soʻz oxirida «t» kabi eshitiladi.',
        exampleRu: 'Дом',
        examplePron: 'dom',
        exampleUz: 'uy',
        audioText: 'Дом',
      },
      {
        upper: 'Ж',
        lower: 'ж',
        latinApprox: 'j (qattiq)',
        tip: 'Doim qattiq «j» tovushini beradi («jurnal» dagi «j» kabi).',
        exampleRu: 'Жена',
        examplePron: 'jina',
        exampleUz: 'xotin / rafiqa',
        audioText: 'Жена',
      },
      {
        upper: 'З',
        lower: 'з',
        latinApprox: 'z',
        tip: '«Z» tovushi. Soʻz oxirida «s» ga aylanishi mumkin.',
        exampleRu: 'Завтра',
        examplePron: 'zaftra',
        exampleUz: 'ertaga',
        audioText: 'Завтра',
      },
      {
        upper: 'Л',
        lower: 'л',
        latinApprox: 'l',
        tip: 'Oddiy «l» tovushi; yumshoq unlilardan oldin mayinroq chiqadi.',
        exampleRu: 'Лампа',
        examplePron: 'lampa',
        exampleUz: 'lampa',
        audioText: 'Лампа',
      },
      {
        upper: 'П',
        lower: 'п',
        latinApprox: 'p',
        tip: 'Teshikli eshikchaga oʻxshagan «П» harfi oʻzbekcha «p» tovushini beradi.',
        exampleRu: 'Паспорт',
        examplePron: 'paspart',
        exampleUz: 'pasport',
        audioText: 'Паспорт',
      },
      {
        upper: 'Ф',
        lower: 'ф',
        latinApprox: 'f',
        tip: '«F» tovushi, koʻpincha xorijiy va xalqaro soʻzlarda keladi.',
        exampleRu: 'Фото',
        examplePron: 'fota',
        exampleUz: 'rasm',
        audioText: 'Фото',
      },
      {
        upper: 'Ц',
        lower: 'ц',
        latinApprox: 'ts',
        tip: '«T» va «s» tovushlari qoʻshilib bitta qisqa «ts» sifatida aytiladi.',
        exampleRu: 'Цена',
        examplePron: 'tsina',
        exampleUz: 'narx',
        audioText: 'Цена',
      },
      {
        upper: 'Ч',
        lower: 'ч',
        latinApprox: 'ch (yumshoq)',
        tip: 'Doim mayin va yumshoq «ch» tovushi.',
        exampleRu: 'Чай',
        examplePron: 'chay',
        exampleUz: 'choy',
        audioText: 'Чай',
      },
    ],
  },
  {
    id: 'special',
    title: 'Qoʻshimcha undoshlar va belgilar',
    subtitle: 'Oʻziga xos kirill undoshlari hamda «ъ» va «ь» belgilari',
    badge: 'Maxsus • 5 ta',
    tone: 'violet',
    letters: [
      {
        upper: 'Й',
        lower: 'й',
        latinApprox: 'y',
        tip: 'Qisqa «y» tovushi («choy», «mening» soʻzlaridagi kabi).',
        exampleRu: 'Мой',
        examplePron: 'moy',
        exampleUz: 'mening',
        audioText: 'Мой',
      },
      {
        upper: 'Ш',
        lower: 'ш',
        latinApprox: 'sh (qattiq)',
        tip: 'Doim qattiq va yoʻgʻon «sh» tovushi.',
        exampleRu: 'Школа',
        examplePron: 'shkola',
        exampleUz: 'maktab',
        audioText: 'Школа',
      },
      {
        upper: 'Щ',
        lower: 'щ',
        latinApprox: 'shch (yumshoq)',
        tip: '«Ш» dan farqli ravishda choʻziqroq va yumshoq «shch» eshitiladi.',
        exampleRu: 'Борщ',
        examplePron: 'borshch',
        exampleUz: 'borshch (shoʻrva)',
        audioText: 'Борщ',
      },
      {
        upper: 'Ъ',
        lower: 'ъ',
        latinApprox: 'ayirish belgisi',
        tip: 'Alohida tovush bermaydi; undoshni keyingi unlidan qattiq ajratadi.',
        exampleRu: 'Объект',
        examplePron: 'abyekt',
        exampleUz: 'obyekt',
        audioText: 'Объект',
      },
      {
        upper: 'Ь',
        lower: 'ь',
        latinApprox: 'yumshatish belgisi',
        tip: 'Tovush bermaydi, lekin oldingi undoshni yumshoq aytishga majbur qiladi.',
        exampleRu: 'День',
        examplePron: 'denʼ',
        exampleUz: 'kun',
        audioText: 'День',
      },
    ],
  },
  {
    id: 'new_vowels',
    title: 'Qolgan unlilar',
    subtitle: 'Yumshoq, qoʻsh tovushli va qattiq rus unlilari',
    badge: 'Unlilar • 6 ta',
    tone: 'indigo',
    letters: [
      {
        upper: 'Ё',
        lower: 'ё',
        latinApprox: 'yo',
        tip: 'Doim urgʻuli «yo» tovushini beradi (yozuvda baʼzan nuqtalarsiz «е» koʻrinadi).',
        exampleRu: 'Тётя',
        examplePron: 'tyotya',
        exampleUz: 'xola / amma',
        audioText: 'Тётя',
      },
      {
        upper: 'И',
        lower: 'и',
        latinApprox: 'i',
        tip: 'Mayin «i» tovushi (oldingi undoshni ham yumshatadi).',
        exampleRu: 'Имя',
        examplePron: 'imya',
        exampleUz: 'ism',
        audioText: 'Имя',
      },
      {
        upper: 'Ы',
        lower: 'ы',
        latinApprox: 'qattiq i',
        tip: 'Tilni orqaga tortib aytiladigan qattiq, chuqur «i» tovushi.',
        exampleRu: 'Сыр',
        examplePron: 'sir',
        exampleUz: 'pishloq',
        audioText: 'Сыр',
      },
      {
        upper: 'Э',
        lower: 'э',
        latinApprox: 'e',
        tip: 'Toza, «y» qoʻshilmaydigan «e» tovushi («erkin» soʻzidagi kabi).',
        exampleRu: 'Это',
        examplePron: 'eta',
        exampleUz: 'bu',
        audioText: 'Это',
      },
      {
        upper: 'Ю',
        lower: 'ю',
        latinApprox: 'yu',
        tip: 'Soʻz boshida «yu», undoshdan keyin esa yumshoq «u» eshitiladi.',
        exampleRu: 'Юг',
        examplePron: 'yuk',
        exampleUz: 'janub',
        audioText: 'Юг',
      },
      {
        upper: 'Я',
        lower: 'я',
        latinApprox: 'ya',
        tip: 'Soʻz boshida yoki unlidan keyin «ya», undoshdan keyin yumshoq «a» beradi.',
        exampleRu: 'Яблоко',
        examplePron: 'yablaka',
        exampleUz: 'olma',
        audioText: 'Яблоко',
      },
    ],
  },
];

export const ALL_ALPHABET_LETTERS: AlphabetLetter[] = ALPHABET_GROUPS.flatMap(
  (group) => group.letters,
);

export const READING_RULES: ReadingRule[] = [
  {
    id: 'akanie',
    title: '1. Urgʻusiz «О» koʻpincha «А» kabi eshitiladi',
    summary:
      'Rus tilida «О» harfiga urgʻu tushmasa, u toʻliq «o» emas, qisqa «a» tovushi kabi talaffuz qilinadi. Yozuvda esa «о» saqlanib qoladi.',
    examples: [
      { ru: 'Молоко', pron: 'malako', uz: 'sut', audioText: 'Молоко' },
      { ru: 'Хорошо', pron: 'xarasho', uz: 'yaxshi', audioText: 'Хорошо' },
      { ru: 'Спасибо', pron: 'spasiba', uz: 'rahmat', audioText: 'Спасибо' },
    ],
  },
  {
    id: 'g_as_v',
    title: '2. «-ого / -его» qoʻshimchasida «Г» harfi «В» oʻqiladi',
    summary:
      'Sifatlar va ayrim koʻp ishlatiladigan soʻzlar oxiridagi «-ого», «-его» boʻlaklarida «г» harfi «v» tovushini beradi.',
    examples: [
      { ru: 'Сегодня', pron: 'sivodnya', uz: 'bugun', audioText: 'Сегодня' },
      { ru: 'Ничего', pron: 'nichivo', uz: 'hechqisi yoʻq / hech narsa', audioText: 'Ничего' },
    ],
  },
  {
    id: 'final_devoicing',
    title: '3. Soʻz oxiridagi jarangli undosh jarangsizlashadi',
    summary:
      'Soʻz oxirida turgan «б → п», «в → ф», «г → к», «д → т», «з → с» kabi jarangli undoshlar talaffuzda jarangsiz eshitiladi.',
    examples: [
      { ru: 'Хлеб', pron: 'xlep', uz: 'non', audioText: 'Хлеб' },
      { ru: 'Город', pron: 'gorat', uz: 'shahar', audioText: 'Город' },
      { ru: 'Друг', pron: 'druk', uz: 'doʻst', audioText: 'Друг' },
    ],
  },
  {
    id: 'soft_hard_signs',
    title: '4. «Ь» (yumshatish) va «Ъ» (ayirish) belgilari',
    summary:
      '«Ь» harfi oldingi undoshni yumshatadi va unlidan oldin «y» qoʻshadi; «Ъ» esa oldingi undoshni qattiq ajratib turadi.',
    examples: [
      { ru: 'День', pron: 'denʼ', uz: 'kun', audioText: 'День' },
      { ru: 'Семья', pron: 'semya', uz: 'oila', audioText: 'Семья' },
      { ru: 'Объект', pron: 'abyekt', uz: 'obyekt', audioText: 'Объект' },
    ],
  },
  {
    id: 'iotated_vowels',
    title: '5. «Е, Ё, Ю, Я» harflari ikki tovush berishi mumkin',
    summary:
      'Bu toʻrtta unli soʻz boshida, boshqa unlidan keyin yoki «ь / ъ» dan keyin kelganda «y + unli» (ye, yo, yu, ya) boʻlib oʻqiladi.',
    examples: [
      { ru: 'Яблоко', pron: 'yablaka', uz: 'olma', audioText: 'Яблоко' },
      { ru: 'Моя', pron: 'maya', uz: 'mening (ayol jinsi)', audioText: 'Моя' },
      { ru: 'Семья', pron: 'semya', uz: 'oila', audioText: 'Семья' },
    ],
  },
];

export const ALPHABET_QUIZ: AlphabetQuizQuestion[] = [
  {
    id: 'q_letter_v',
    kind: 'letter',
    promptUz: 'Bu kirill harfi rus tilida qaysi tovushni beradi?',
    displayRu: 'В в',
    options: ['v', 'b', 'p', 'd'],
    correctAnswer: 'v',
    explanationUz: '«В» — lotincha B emas, «v» deb oʻqiladi (masalan: Вода — suv).',
    audioText: 'Вода',
  },
  {
    id: 'q_letter_n',
    kind: 'letter',
    promptUz: 'Lotincha «H» ga oʻxshagan bu kirill harfi qanday oʻqiladi?',
    displayRu: 'Н н',
    options: ['n', 'h', 'm', 'x'],
    correctAnswer: 'n',
    explanationUz: '«Н» — rus tilida «n» tovushini beradi (masalan: Нос — burun).',
    audioText: 'Нос',
  },
  {
    id: 'q_letter_r',
    kind: 'letter',
    promptUz: 'Bu kirill harfi qaysi tovushga mos keladi?',
    displayRu: 'Р р',
    options: ['r', 'p', 'f', 't'],
    correctAnswer: 'r',
    explanationUz: '«Р» — lotincha P emas, titroq «r» deb oʻqiladi (Работа — ish).',
    audioText: 'Работа',
  },
  {
    id: 'q_letter_s',
    kind: 'letter',
    promptUz: '«С с» harfi qanday talaffuz qilinadi?',
    displayRu: 'С с',
    options: ['s', 'k', 'ts', 'ch'],
    correctAnswer: 's',
    explanationUz: '«С» — faqat «s» deb oʻqiladi (masalan: Сок — sharbat).',
    audioText: 'Сок',
  },
  {
    id: 'q_letter_shch',
    kind: 'letter',
    promptUz: '«Щ щ» harfi qaysi tovushni bildiradi?',
    displayRu: 'Щ щ',
    options: ['shch (yumshoq)', 'sh (qattiq)', 'ts', 'ch'],
    correctAnswer: 'shch (yumshoq)',
    explanationUz: '«Щ» harfi yumshoq va choʻziq «shch» tovushini beradi (Борщ).',
    audioText: 'Борщ',
  },
  {
    id: 'q_letter_yery',
    kind: 'letter',
    promptUz: '«Ы ы» unlisi qanday oʻqiladi?',
    displayRu: 'Ы ы',
    options: ['qattiq i', 'u', 'yu', 'e'],
    correctAnswer: 'qattiq i',
    explanationUz: '«Ы» — tilni orqaga tortib aytiladigan qattiq «i» tovushi (Сыр — pishloq).',
    audioText: 'Сыр',
  },
  {
    id: 'q_word_metro',
    kind: 'word',
    promptUz: 'Koʻchadagi bu yozuv qanday oʻqiladi?',
    displayRu: 'Метро',
    options: ['metro', 'netro', 'metpo', 'mebro'],
    correctAnswer: 'metro',
    explanationUz: '«Р» harfi «r» oʻqilgani uchun bu soʻz «metro» boʻladi.',
    audioText: 'Метро',
  },
  {
    id: 'q_word_apteka',
    kind: 'word',
    promptUz: 'Bu yozuv qaysi joyni bildiradi va qanday oʻqiladi?',
    displayRu: 'Аптека',
    options: ['apteka (dorixona)', 'arteka (doʻkon)', 'abteka (bank)', 'axteka (kafe)'],
    correctAnswer: 'apteka (dorixona)',
    explanationUz: '«П» — p tovushi. «Аптека» dorixona degani.',
    audioText: 'Аптека',
  },
  {
    id: 'q_word_vokzal',
    kind: 'word',
    promptUz: 'Bu yozuvning toʻgʻri oʻqilishini toping:',
    displayRu: 'Вокзал',
    options: ['vakzal', 'bokzal', 'voksal', 'nokzal'],
    correctAnswer: 'vakzal',
    explanationUz: '«В» — v, urgʻusiz «о» — a ga yaqin, «к» dan oldin «з» saqlanadi: «vakzal».',
    audioText: 'Вокзал',
  },
  {
    id: 'q_word_pasport',
    kind: 'word',
    promptUz: 'Hujjatdagi ushbu soʻz qanday oʻqiladi?',
    displayRu: 'Паспорт',
    options: ['paspart', 'rasport', 'pasrort', 'basbort'],
    correctAnswer: 'paspart',
    explanationUz: '«П» — p, «с» — s, «р» — r, urgʻusiz «о» esa «a» kabi eshitiladi: «paspart».',
    audioText: 'Паспорт',
  },
  {
    id: 'q_word_vykhod',
    kind: 'word',
    promptUz: 'Bino eshigidagi «Выход» yozuvi nimani anglatadi?',
    displayRu: 'Выход',
    options: ['vixat (chiqish)', 'vixod (kirish)', 'bixod (kassa)', 'nixat (metro)'],
    correctAnswer: 'vixat (chiqish)',
    explanationUz: '«В» — v, «ы» — qattiq i, «х» — x, soʻz oxirida «д» jarangsiz «т» ga oʻtadi: «vixat».',
    audioText: 'Выход',
  },
  {
    id: 'q_word_kassa',
    kind: 'word',
    promptUz: 'Doʻkon yoki vokzaldagi «Касса» yozuvi qanday oʻqiladi?',
    displayRu: 'Касса',
    options: ['kassa', 'katsa', 'xassa', 'kasha'],
    correctAnswer: 'kassa',
    explanationUz: '«К» — k, «а» — a, «с» — s: «kassa».',
    audioText: 'Касса',
  },
];
