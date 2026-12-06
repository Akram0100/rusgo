import { LessonPackage } from '../types/lesson';

export const LESSON_1_DATA: LessonPackage = {
  lesson_id: "a1_lesson_01",
  level: "A1",
  topic: "Tanishuv va salomlashish",
  target_language: "ru",
  instruction_language: "uz",
  exercises_count: 10,
  vocabulary: [
    { term: "Здравствуйте", translation: "Assalomu alaykum (rasmiy salom)", audio_text: "Здравствуйте" },
    { term: "Привет", translation: "Salom (doʻstona, norasmiy)", audio_text: "Привет" },
    { term: "Меня зовут...", translation: "Mening ismim...", audio_text: "Меня зовут" },
    { term: "Как вас зовут?", translation: "Sizning ismingiz nima?", audio_text: "Как вас зовут?" },
    { term: "Очень приятно", translation: "Tanishganimdan xursandman", audio_text: "Очень приятно" },
    { term: "Как дела?", translation: "Ishlar qalay?", audio_text: "Как дела?" },
    { term: "Хорошо, спасибо", translation: "Yaxshi, rahmat", audio_text: "Хорошо, спасибо" },
    { term: "Доброе утро", translation: "Xayrli tong", audio_text: "Доброе утро" },
    { term: "До свидания", translation: "Xayr (koʻrishguncha)", audio_text: "До свидания" },
    { term: "До скорой встречи", translation: "Tez orada koʻrishguncha!", audio_text: "До скорой встречи" },
  ],
  exercises: [
    {
      id: 1,
      type: "multiple_choice",
      instruction: "Rasmiy vaziyatda 'Assalomu alaykum' deb salomlashish uchun qaysi soʻz ishlatiladi?",
      target_audio_text: "Здравствуйте!",
      options: [
        "Здравствуйте",
        "До свидания",
        "Пожалуйста",
        "Спасибо"
      ],
      correct_answer: "Здравствуйте",
      explanation: "‘Здравствуйте’ — rus tilida kattalarga, hamkasblarga yoki notanish insonlarga aytiladigan rasmiy salomlashuv boʻlib, 'sogʻ-omon boʻling' maʼnosini bildiradi."
    },
    {
      id: 2,
      type: "translate_order",
      instruction: "Soʻzlarni toʻgʻri tartibda terib: 'Mening ismim Anvar' jumlasini hosil qiling.",
      target_audio_text: "Меня зовут Анвар.",
      words_pool: [
        "Анвар",
        "Меня",
        "зовут",
        "Привет",
        "как"
      ],
      correct_order: [
        "Меня",
        "зовут",
        "Анвар"
      ],
      explanation: "Rus tilida ism aytishda soʻzma-soʻz 'Meni chaqirishadi' maʼnosini anglatuvchi ‘Меня зовут + Ism’ qolipi qoʻllaniladi."
    },
    {
      id: 3,
      type: "fill_blank",
      instruction: "Boʻsh joyga mos soʻzni qoʻying: 'Sizning ismingiz nima?' (rasmiy hurmat shakli)",
      sentence_with_blank: "Как ___ зовут?",
      blank_answer: "вас",
      hint: "Hurmat maʼnosidagi kishilik olmoshi",
      options: [
        "вас",
        "тебя",
        "меня",
        "его"
      ],
      target_audio_text: "Как вас зовут?",
      explanation: "Rasmiy va hurmat ohangida kattalarga ‘Как вас зовут?’ deyiladi. Norasmiy tengdoshlar orasida esa ‘Как тебя зовут?’ ishlatiladi."
    },
    {
      id: 4,
      type: "multiple_choice",
      instruction: "Tanishuv paytida 'Tanishganimdan juda xursandman' maʼnosini bildiruvchi toʻgʻri iborani tanlang:",
      target_audio_text: "Очень приятно!",
      options: [
        "Очень приятно",
        "Доброе утро",
        "Не за что",
        "Извините"
      ],
      correct_answer: "Очень приятно",
      explanation: "‘Очень приятно’ iborasi yangi kishi bilan tanishganda 'Siz bilan tanishish menga juda yoqimli/mamnunman' maʼnosida aytiladi."
    },
    {
      id: 5,
      type: "translate_order",
      instruction: "Doʻstingiz bilan salomlashing: 'Salom! Ishlar qalay?'",
      target_audio_text: "Привет! Как дела?",
      words_pool: [
        "Привет!",
        "Как",
        "дела?",
        "Добро",
        "пожаловать"
      ],
      correct_order: [
        "Привет!",
        "Как",
        "дела?"
      ],
      explanation: "‘Привет’ — doʻstlar orasidagi salom (kattalarga ‘Здравствуйте’). ‘Как дела?’ — ishlar qalay?"
    },
    {
      id: 6,
      type: "fill_blank",
      instruction: "Xayrlashing: 'Tez orada koʻrishguncha!'",
      sentence_with_blank: "До скорой ___!",
      blank_answer: "встречи",
      hint: "Uchrashuv soʻzi",
      options: [
        "встречи",
        "дела",
        "утро",
        "зовут"
      ],
      target_audio_text: "До скорой встречи!",
      explanation: "‘До скорой встречи!’ — tez orada koʻrishguncha! ‘Встреча’ — uchrashuv."
    },
    {
      id: 7,
      type: "multiple_choice",
      instruction: "'Как дела?' savoliga 'Yaxshi, rahmat!' deb qanday javob beriladi?",
      target_audio_text: "Хорошо, спасибо!",
      options: [
        "Хорошо, спасибо",
        "Плохо, извините",
        "Меня зовут",
        "До свидания"
      ],
      correct_answer: "Хорошо, спасибо",
      explanation: "‘Хорошо, спасибо!’ — eng xushmuomala va ommabop javob hisoblanadi."
    },
    {
      id: 8,
      type: "translate_order",
      instruction: "Ertalabki 'Xayrli tong, doʻstim!' jumlasini rus tilida toʻgʻri tartibda tering.",
      target_audio_text: "Доброе утро, мой друг!",
      accepted_orders: ["Мой друг, доброе утро!"],
      words_pool: [
        "Доброе",
        "утро,",
        "мой",
        "друг!",
        "Добрый",
        "день"
      ],
      correct_order: [
        "Доброе",
        "утро,",
        "мой",
        "друг!"
      ],
      explanation: "‘Утро’ oʻrta jinsdagi soʻz boʻlgani uchun ‘Доброе утро’ shaklida aytiladi."
    },
    {
      id: 9,
      type: "multiple_choice",
      instruction: "Xayrlashuv paytida 'Xayr, koʻrishguncha' (rasmiy) maʼnosida qaysi soʻz aytiladi?",
      target_audio_text: "До свидания!",
      options: [
        "До свидания",
        "Здравствуйте",
        "Пожалуйста",
        "Привет"
      ],
      correct_answer: "До свидания",
      explanation: "‘До свидания’ soʻzma-soʻz 'Koʻrishguncha' maʼnosini anglatuvchi eng asosiy rasmiy xayrlashuvdir."
    },
    {
      id: 10,
      type: "fill_blank",
      instruction: "'Mening doʻstimning ismi Timur' gapini toʻldiring:",
      sentence_with_blank: "Моего друга ___ Тимур.",
      blank_answer: "зовут",
      hint: "Chaqiradilar maʼnosidagi feʼl",
      options: [
        "зовут",
        "дела",
        "приятно",
        "утро"
      ],
      target_audio_text: "Моего друга зовут Тимур.",
      explanation: "Uchinchi shaxs uchun ham 'зовут' feʼli saqlanadi: ‘Моего друга зовут Тимур’."
    }
  ]
};
