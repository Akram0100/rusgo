// Role-play dialogues. A scenario alternates the other person's lines (npc) with lines the learner picks
// (user, with options of which exactly one is correct), starting with the other person.

export interface DialogueStep {
  speaker: 'npc' | 'user';
  name: string;
  ru: string;
  uz: string;
  options?: {
    text: string;
    uz: string;
    isCorrect: boolean;
  }[];
}

export interface Scenario {
  id: string;
  title: string;
  topicUz: string;
  icon: string;
  steps: DialogueStep[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'cafe',
    title: 'В кафе (Kafeda)',
    topicUz: 'Qahva va nonushta buyurtma berish',
    icon: '☕',
    steps: [
      {
        speaker: 'npc',
        name: 'Ofitsiant',
        ru: 'Здравствуйте! Что будете заказывать?',
        uz: 'Assalomu alaykum! Nima buyurtma qilasiz?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Здравствуйте! Кофе, пожалуйста.',
        uz: 'Assalomu alaykum! Qahva bering, iltimos.',
        options: [
          { text: 'Здравствуйте! Кофе, пожалуйста.', uz: 'Assalomu alaykum! Qahva bering, iltimos.', isCorrect: true },
          { text: 'Счёт, пожалуйста, я уже поел.', uz: 'Hisobni bering, iltimos, men ovqatlanib boʻldim.', isCorrect: false },
          { text: 'Спасибо, было очень вкусно.', uz: 'Rahmat, juda mazali boʻldi.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Ofitsiant',
        ru: 'Вам с молоком или без молока?',
        uz: 'Sizga sutli boʻlsinmi yoki sutsizmi?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'С молоком и сахаром, спасибо.',
        uz: 'Sut va shakar bilan, rahmat.',
        options: [
          { text: 'С молоком и сахаром, спасибо.', uz: 'Sut va shakar bilan, rahmat.', isCorrect: true },
          { text: 'Мне, пожалуйста, тарелку супа.', uz: 'Menga bir kosa shoʻrva bering, iltimos.', isCorrect: false },
          { text: 'Я заплачу банковской картой.', uz: 'Men bank kartasi bilan toʻlayman.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Ofitsiant',
        ru: 'Отлично! Ваш кофе будет готов через пять минут.',
        uz: 'Ajoyib! Qahvangiz besh daqiqada tayyor boʻladi.',
      },
    ],
  },
  {
    id: 'meeting',
    title: 'Знакомство (Tanishuv)',
    topicUz: 'Yangi doʻst bilan tanishish va suhbatlashish',
    icon: '🤝',
    steps: [
      {
        speaker: 'npc',
        name: 'Maksim',
        ru: 'Привет! Как тебя зовут?',
        uz: 'Salom! Isming nima?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Привет! Меня зовут Азиз. А тебя?',
        uz: 'Salom! Mening ismim Aziz. Seniki-chi?',
        options: [
          { text: 'Привет! Меня зовут Азиз. А тебя?', uz: 'Salom! Mening ismim Aziz. Seniki-chi?', isCorrect: true },
          { text: 'Привет! Мне двадцать пять лет.', uz: 'Salom! Men yigirma besh yoshdaman.', isCorrect: false },
          { text: 'Привет! Я работаю водителем.', uz: 'Salom! Men haydovchi boʻlib ishlayman.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Maksim',
        ru: 'Очень приятно! Ты откуда приехал?',
        uz: 'Juda xursandman! Qayerdan kelgansan?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Я из Узбекистана, из Ташкента.',
        uz: 'Men Oʻzbekistondanman, Toshkentdan.',
        options: [
          { text: 'Я из Узбекистана, из Ташкента.', uz: 'Men Oʻzbekistondanman, Toshkentdan.', isCorrect: true },
          { text: 'Я приехал сюда вчера вечером.', uz: 'Men bu yerga kecha kechqurun keldim.', isCorrect: false },
          { text: 'Я живу здесь рядом с метро.', uz: 'Men shu yerda metro yonida yashayman.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Maksim',
        ru: 'Замечательно! Добро пожаловать!',
        uz: 'Ajoyib! Xush kelibsan!',
      },
    ],
  },
  {
    id: 'taxi',
    title: 'В такси (Taksida)',
    topicUz: 'Haydovchiga manzil aytish va hisoblashish',
    icon: '🚕',
    steps: [
      {
        speaker: 'npc',
        name: 'Haydovchi',
        ru: 'Добрый день! Куда едем?',
        uz: 'Xayrli kun! Qayerga boramiz?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Добрый день! До вокзала, пожалуйста.',
        uz: 'Xayrli kun! Vokzalgacha, iltimos.',
        options: [
          { text: 'Добрый день! До вокзала, пожалуйста.', uz: 'Xayrli kun! Vokzalgacha, iltimos.', isCorrect: true },
          { text: 'Добрый день! Остановите здесь, пожалуйста.', uz: 'Xayrli kun! Shu yerda toʻxtating, iltimos.', isCorrect: false },
          { text: 'Добрый день! Сколько стоит поездка?', uz: 'Xayrli kun! Yoʻl haqi qancha?', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Haydovchi',
        ru: 'Хорошо. Мы приехали. С вас триста рублей.',
        uz: 'Yaxshi. Yetib keldik. Sizdan uch yuz rubl.',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Вот, возьмите, спасибо большое!',
        uz: 'Mana oling, katta rahmat!',
        options: [
          { text: 'Вот, возьмите, спасибо большое!', uz: 'Mana oling, katta rahmat!', isCorrect: true },
          { text: 'Поверните, пожалуйста, направо.', uz: 'Iltimos, oʻngga buriling.', isCorrect: false },
          { text: 'А сколько ехать до вокзала?', uz: 'Vokzalgacha qancha vaqt yuriladi?', isCorrect: false },
        ],
      },
    ],
  },
  {
    id: 'police_docs',
    title: 'Проверка документов (Hujjat tekshiruvi)',
    topicUz: 'Politsiya xodimi bilan xotirjam va toʻgʻri muloqot',
    icon: '🛂',
    steps: [
      {
        speaker: 'npc',
        name: 'Politsiya xodimi',
        ru: 'Добрый день! Предъявите, пожалуйста, ваши документы.',
        uz: 'Xayrli kun! Iltimos, hujjatlaringizni koʻrsating.',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Добрый день! Вот мой паспорт и регистрация.',
        uz: 'Xayrli kun! Mana mening pasportim va registratsiyam.',
        options: [
          { text: 'Добрый день! Вот мой паспорт и регистрация.', uz: 'Xayrli kun! Mana mening pasportim va registratsiyam.', isCorrect: true },
          { text: 'Добрый день! Подскажите, где станция метро?', uz: 'Xayrli kun! Aytingchi, metro bekati qayerda?', isCorrect: false },
          { text: 'Извините, я уже оплатил проезд.', uz: 'Kechirasiz, men yoʻl haqini toʻlab boʻldim.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Politsiya xodimi',
        ru: 'Спасибо. У вас есть патент на работу?',
        uz: 'Rahmat. Ishlash uchun patentingiz bormi?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Да, конечно. Вот патент и чек об оплате.',
        uz: 'Ha, albatta. Mana patent va toʻlov cheki.',
        options: [
          { text: 'Да, конечно. Вот патент и чек об оплате.', uz: 'Ha, albatta. Mana patent va toʻlov cheki.', isCorrect: true },
          { text: 'Нет, я не покупал билет на поезд.', uz: 'Yoʻq, men poyezdga chipta olmadim.', isCorrect: false },
          { text: 'Я работаю с девяти до шести.', uz: 'Men toʻqqizdan oltigacha ishlayman.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Politsiya xodimi',
        ru: 'По какому адресу вы сейчас проживаете?',
        uz: 'Hozir qaysi manzilda yashaysiz?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Я живу по адресу, который указан в регистрации.',
        uz: 'Men registratsiyada koʻrsatilgan manzilda yashayman.',
        options: [
          { text: 'Я живу по адресу, который указан в регистрации.', uz: 'Men registratsiyada koʻrsatilgan manzilda yashayman.', isCorrect: true },
          { text: 'Я приехал из Узбекистана на работу.', uz: 'Men Oʻzbekistondan ishlashga kelganman.', isCorrect: false },
          { text: 'Мне нужно доехать до центра.', uz: 'Menga markazgacha borish kerak.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Politsiya xodimi',
        ru: 'Всё в порядке, спасибо. Всего доброго!',
        uz: 'Hammasi joyida, rahmat. Yaxshi qoling!',
      },
    ],
  },
  {
    id: 'job_foreman',
    title: 'На работе (Ishga kirish / brigadir)',
    topicUz: 'Ish haqi, jadval va vazifalarni kelishib olish',
    icon: '👷',
    steps: [
      {
        speaker: 'npc',
        name: 'Brigadir',
        ru: 'Здравствуйте! Вы пришли устраиваться на работу?',
        uz: 'Assalomu alaykum! Ishga kirish uchun keldingizmi?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Здравствуйте! Да, у меня есть опыт и все документы.',
        uz: 'Assalomu alaykum! Ha, tajribam va hamma hujjatlarim bor.',
        options: [
          { text: 'Здравствуйте! Да, у меня есть опыт и все документы.', uz: 'Assalomu alaykum! Ha, tajribam va hamma hujjatlarim bor.', isCorrect: true },
          { text: 'Здравствуйте! Я хочу снять комнату на месяц.', uz: 'Assalomu alaykum! Bir oyga xona ijaraga olmoqchiman.', isCorrect: false },
          { text: 'Спасибо, я сегодня выходной.', uz: 'Rahmat, bugun dam olish kunim.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Brigadir',
        ru: 'Отлично. График с восьми до семи, один выходной в неделю. Вас устраивает?',
        uz: 'Ajoyib. Ish vaqti sakkizdan yettigacha, haftada bir kun dam. Sizga maʼqulmi?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Да, устраивает. А когда и как выплачивается зарплата?',
        uz: 'Ha, maʼqul. Maosh qachon va qanday toʻlanadi?',
        options: [
          { text: 'Да, устраивает. А когда и как выплачивается зарплата?', uz: 'Ha, maʼqul. Maosh qachon va qanday toʻlanadi?', isCorrect: true },
          { text: 'Извините, а где здесь ближайшая аптека?', uz: 'Kechirasiz, bu yerda eng yaqin dorixona qayerda?', isCorrect: false },
          { text: 'Я уже закончил работу на сегодня.', uz: 'Men bugungi ishni tugatib boʻldim.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Brigadir',
        ru: 'Зарплата два раза в месяц, на карту. Когда сможете выйти?',
        uz: 'Maosh oyiga ikki marta, kartaga tushadi. Qachon ishga chiqa olasiz?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Я готов выйти завтра утром в восемь часов.',
        uz: 'Men ertaga ertalab soat sakkizda chiqishga tayyorman.',
        options: [
          { text: 'Я готов выйти завтра утром в восемь часов.', uz: 'Men ertaga ertalab soat sakkizda chiqishga tayyorman.', isCorrect: true },
          { text: 'Мне нужна справка о зарплате.', uz: 'Menga maosh haqida maʼlumotnoma kerak.', isCorrect: false },
          { text: 'Я увольняюсь на следующей неделе.', uz: 'Men kelasi hafta ishdan boʻshayman.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Brigadir',
        ru: 'Договорились! Жду вас завтра утром.',
        uz: 'Kelishdik! Ertaga ertalab kutaman.',
      },
    ],
  },
  {
    id: 'rent_room',
    title: 'Аренда комнаты (Xona ijarasi)',
    topicUz: 'Uy egasi bilan narx, depozit va sharoitlarni kelishish',
    icon: '🔑',
    steps: [
      {
        speaker: 'npc',
        name: 'Uy egasi',
        ru: 'Здравствуйте! Вы звонили по поводу комнаты?',
        uz: 'Assalomu alaykum! Xona boʻyicha qoʻngʻiroq qilganmidingiz?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Здравствуйте! Да, можно посмотреть комнату?',
        uz: 'Assalomu alaykum! Ha, xonani koʻrsam boʻladimi?',
        options: [
          { text: 'Здравствуйте! Да, можно посмотреть комнату?', uz: 'Assalomu alaykum! Ha, xonani koʻrsam boʻladimi?', isCorrect: true },
          { text: 'Здравствуйте! Я хочу заказать еду на дом.', uz: 'Assalomu alaykum! Uyga ovqat buyurtma qilmoqchiman.', isCorrect: false },
          { text: 'Нет, спасибо, я просто ищу вокзал.', uz: 'Yoʻq, rahmat, men shunchaki vokzal qidiryapman.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Uy egasi',
        ru: 'Проходите, смотрите. Комната стоит двадцать тысяч рублей в месяц.',
        uz: 'Kiring, koʻring. Xona oyiga yigirma ming rubl turadi.',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Скажите, коммунальные услуги включены в эту цену?',
        uz: 'Aytingchi, kommunal toʻlovlar shu narx ichidami?',
        options: [
          { text: 'Скажите, коммунальные услуги включены в эту цену?', uz: 'Aytingchi, kommunal toʻlovlar shu narx ichidami?', isCorrect: true },
          { text: 'А во сколько открывается магазин?', uz: 'Doʻkon soat nechada ochiladi?', isCorrect: false },
          { text: 'Сколько стоит билет на метро?', uz: 'Metro chiptasi qancha turadi?', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Uy egasi',
        ru: 'Да, вода и свет включены. Депозит можно разделить на два месяца.',
        uz: 'Ha, suv va elektr ichida. Depozitni ikki oyga boʻlib toʻlash mumkin.',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Хорошо, меня всё устраивает. Оформим договор?',
        uz: 'Yaxshi, hammasi maʼqul. Shartnoma tuzamizmi?',
        options: [
          { text: 'Хорошо, меня всё устраивает. Оформим договор?', uz: 'Yaxshi, hammasi maʼqul. Shartnoma tuzamizmi?', isCorrect: true },
          { text: 'Извините, мне нужно к врачу.', uz: 'Kechirasiz, men shifokorga borishim kerak.', isCorrect: false },
          { text: 'Я забыл ключи на работе.', uz: 'Men kalitlarni ishda unutib qoldirdim.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Uy egasi',
        ru: 'Конечно, давайте подпишем договор.',
        uz: 'Albatta, keling shartnomani imzolaymiz.',
      },
    ],
  },
  {
    id: 'pharmacy',
    title: 'В аптеке (Dorixonada)',
    topicUz: 'Bosh ogʻrigʻi va shamollash uchun dori soʻrash',
    icon: '💊',
    steps: [
      {
        speaker: 'npc',
        name: 'Farmatsevt',
        ru: 'Здравствуйте! Чем я могу вам помочь?',
        uz: 'Assalomu alaykum! Sizga qanday yordam bera olaman?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Здравствуйте! У меня болит голова и высокая температура.',
        uz: 'Assalomu alaykum! Boshim ogʻriyapti va haroratim baland.',
        options: [
          { text: 'Здравствуйте! У меня болит голова и высокая температура.', uz: 'Assalomu alaykum! Boshim ogʻriyapti va haroratim baland.', isCorrect: true },
          { text: 'Здравствуйте! Взвесьте, пожалуйста, килограмм яблок.', uz: 'Assalomu alaykum! Iltimos, bir kilo olma tortib bering.', isCorrect: false },
          { text: 'Здравствуйте! Я хочу поменять доллары на рубли.', uz: 'Assalomu alaykum! Dollarni rublga almashtirmoqchiman.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Farmatsevt',
        ru: 'Понятно. У вас есть аллергия на лекарства?',
        uz: 'Tushunarli. Dorilarga allergiyangiz bormi?',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Нет, аллергии нет. Посоветуйте, пожалуйста, хорошее средство.',
        uz: 'Yoʻq, allergiyam yoʻq. Iltimos, yaxshi dori tavsiya qiling.',
        options: [
          { text: 'Нет, аллергии нет. Посоветуйте, пожалуйста, хорошее средство.', uz: 'Yoʻq, allergiyam yoʻq. Iltimos, yaxshi dori tavsiya qiling.', isCorrect: true },
          { text: 'Да, я принимал эти таблетки вчера.', uz: 'Ha, bu tabletkalarni kecha ichganman.', isCorrect: false },
          { text: 'Мне нужна справка для работы.', uz: 'Menga ish uchun maʼlumotnoma kerak.', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Farmatsevt',
        ru: 'Возьмите эти таблетки. Принимайте по одной таблетке после еды.',
        uz: 'Mana bu tabletkalarni oling. Ovqatdan keyin bittadan iching.',
      },
      {
        speaker: 'user',
        name: 'Siz',
        ru: 'Спасибо! Сколько раз в день их нужно принимать?',
        uz: 'Rahmat! Ularni kuniga necha marta ichish kerak?',
        options: [
          { text: 'Спасибо! Сколько раз в день их нужно принимать?', uz: 'Rahmat! Ularni kuniga necha marta ichish kerak?', isCorrect: true },
          { text: 'А где находится ближайшая больница?', uz: 'Eng yaqin kasalxona qayerda joylashgan?', isCorrect: false },
          { text: 'Можно мне ещё один стакан воды?', uz: 'Menga yana bir stakan suv bersangiz boʻladimi?', isCorrect: false },
        ],
      },
      {
        speaker: 'npc',
        name: 'Farmatsevt',
        ru: 'Два раза в день — утром и вечером. Выздоравливайте!',
        uz: 'Kuniga ikki marta — ertalab va kechqurun. Tezroq tuzaling!',
      },
    ],
  },
];
