// Все тексты сайта. Ключи во всех языках одинаковые: render.mjs это проверяет.
// {winSize}, {winVer} и подобное подставляется из выпусков GitHub при сборке.

export const LANGS = ['en', 'uk', 'ru']

const en = {
  langName: 'English',
  title: 'Sufler: free AI prompter for interviews and business calls',
  desc: 'Sufler listens to your Zoom, Google Meet or Teams call and shows a short, ready answer below your webcam, based on your own materials. Free for Windows and Mac.',
  nav: { how: 'How it works', app: 'Advantages', get: 'Download free', privacy: 'Privacy', support: 'Support', lang: 'Language', skip: 'Skip to download' },
  hero: {
    h: 'The answer, right under your camera',
    p: 'Sufler is a desktop app that listens to your video call, understands the question and shows a short answer where you are already looking. You say it in your own words.',
    win: 'Download free for Windows', mac: 'Download free for Mac', phone: 'See what you download', see: 'See how it works',
    free: 'The app is completely free', free2: 'No card, no trial period, every feature is open.',
    note: 'Early version {winVer}. Windows 10/11 and macOS 13+.'
  },
  beats: [
    { h: 'They ask, it checks your materials', p: 'Sufler hears the question in Zoom, Google Meet, Teams or any other call and looks in what you added before it: a résumé, a price list, a contract, slides, photos of notes. Nothing added? It answers from what the AI already knows.' },
    { h: 'You read the answer', p: 'One or two sentences appear just below the webcam a couple of seconds later. Your eyes stay on the other person.' }
  ],
  cap: { idle: 'Sufler is ready', listening: 'Listening', thinking: 'Finding the answer', end: 'End' },
  call: { host: 'Interviewer', client: 'Client', supplier: 'Supplier', you: 'You', tools: ['Mute', 'Video', 'People', 'Chat', 'Share'], leave: 'Leave' },
  docs: ['Resume', 'Job description', 'Price list', 'Slides', 'Notes'],
  demo: {
    h: 'Choose a call and watch it answer',
    p: 'These are sample conversations. The capsule looks and behaves like the real one.',
    replay: 'Play again', from: 'Answers from',
    items: [
      { t: 'Job interview', d: 'Precise answers to technical and personal questions', who: 'host', files: ['Resume.pdf', 'PostgreSQL notes.docx'],
        q: 'How does an index speed up a query in PostgreSQL?',
        a: 'A B-tree index keeps keys sorted, so the row is found in logarithmic time without scanning the whole table. The cost is slower writes and extra disk space.' },
      { t: 'Negotiation', d: 'Prices and terms from your own documents', who: 'supplier', files: ['Price list 2027.xlsx', 'Contract.pdf'],
        q: 'What discount can we expect if we order 500 units?',
        a: 'From 500 units the price drops by 12%, and delivery is on us. We can fix it until the end of March if the contract is signed this month.' },
      { t: 'Client call', d: 'Dates and decisions without “I’ll get back to you”', who: 'client', files: ['Project plan.pptx', 'Meeting notes.pdf'],
        q: 'When will the new website be ready to launch?',
        a: 'We launch on 14 April. The design is approved, the catalogue goes live by the end of February, and March is for payments and testing.' }
    ]
  },
  adv: {
    h: 'Why it helps on a call',
    facts: [
      ['Completely free', 'No bank card, no trial period, no ads. Every feature is open.'],
      ['Your hands stay on the desk', 'Turn it on before the call. It tells a question from small talk by itself, no keys to press.'],
      ['Works with or without materials', 'Add PDF, Word, Excel, PowerPoint or photos, even whole books, and it relies on them. No materials? It answers from the AI’s general knowledge, and with Claude it can also search the web.'],
      ['It speaks your language', 'It understands 25 European languages and usually answers in the language of the other person.'],
      ['The sound never leaves your computer', 'Chats, files and transcripts are stored with you too. To get an answer, the text of the conversation and this chat’s materials go to Google Gemini or Anthropic Claude, with your own key.'],
      ['Every call is written down', 'The transcript, with every prompt, stays in the chat, so you can come back to it later.']
    ],
    link: 'Read the privacy policy'
  },
  share: {
    h: 'You see the capsule. They don’t.',
    p: 'The capsule and the Sufler window stay out of screen sharing, recordings and screenshots. A phone or a camera pointed at your screen will still see them.',
    you: 'Your screen', they: 'What they see', drag: 'Drag to compare', slide: 'Sales by quarter'
  },
  app: {
    h: 'One chat for each conversation',
    p: 'Describe who you are talking to and drop in your files. Next time, just open the chat and turn Sufler on.',
    alt: 'The Sufler window: a chat for a backend interview with four PDF files added', zoom: 'Open the picture full size'
  },
  get: {
    h: 'Download Sufler', free: 'Free', price: '$0',
    freeList: ['No bank card', 'No trial period', 'Every feature is open', 'No ads'],
    ai: 'You connect the AI with your own key. Google Gemini has a free limit. If you need more, you pay Google or Anthropic directly, not us.',
    win: 'Windows', arm: 'Mac with Apple chip', x64: 'Mac with Intel', forYou: 'For this computer',
    winReq: 'Windows 10 or 11, 64-bit', macReq: 'macOS 13 or later',
    macNote: 'The Mac version is brand new and has not been tested on a real call yet. macOS 14.2 or later is the safer choice.',
    chip: 'Not sure which Mac? Open the Apple menu, then About This Mac.',
    phone: 'Sufler runs on a computer. Open this page there, or send yourself the link.', send: 'Send me the link', copied: 'Link copied',
    ver: 'version {v}, {date}', size: '{n} MB',
    whatH: 'What you are downloading',
    what: [
      ['The app', '{winSize} MB for Windows, about {macSize} MB for Mac. It installs like any other program.'],
      ['Speech recognition', 'Another 672 MB, once. The app offers it on first start, then it works offline.'],
      ['An AI key', 'You need your own key from Google Gemini or Anthropic Claude. Gemini has a free limit, which may not last through a long call.']
    ],
    signin: ['A Google sign-in', 'One click on first start. We only get your name, email and picture.'],
    warn: 'The app is not digitally signed yet, so Windows and macOS will show a warning. How to pass it is in “First start”.',
    stepsH: 'First start and the security warning',
    winSteps: [
      ['Open Sufler-Setup.exe', 'It installs by itself and puts a shortcut on the desktop.'],
      ['Windows shows a warning', 'It says “Windows protected your PC” because the app is not digitally signed yet. Click More info, then Run anyway. On some Windows 11 computers Smart App Control may block it completely.'],
      ['Add your AI key', 'Get one from {gemini} and paste it into Settings → AI.'],
      ['Create a chat and turn it on', 'Add your materials, press Turn on Sufler and join the call.']
    ],
    macSteps: [
      ['Drag Sufler to Applications', 'Open the .dmg file you downloaded.'],
      ['Allow it to open', 'The app is not signed by Apple yet. Click Done, open System Settings → Privacy & Security, scroll down and click Open Anyway. On macOS 13 and 14, right-click the app and choose Open.'],
      ['Allow the sound', 'macOS asks for the microphone and system audio. Sufler needs both to hear the call.'],
      ['Add your AI key', 'Get one from {gemini} and paste it into Settings → AI. Then create a chat and turn Sufler on.']
    ]
  },
  faq: {
    h: 'Before you install',
    del: ['How do I delete my account?', 'In the app: Profile → Data → Delete account. Your name and email are erased from our server right away, while chats and files stay on your computer. For a year we keep a mark without your name or email, so that free offers and blocks don’t start over.'],
    items: [
      ['How much does it cost?', 'The app is free. You pay only the AI provider for what you use, or nothing while you stay within the free Gemini limit.'],
      ['Is the free Gemini limit safe for confidential data?', 'No. On the free tier Google may use what you send to improve its products. For confidential calls, or if you are in the EU, the UK or Switzerland, use a paid tier. Gemini API is for people aged 18 and over.'],
      ['Which languages does it understand?', '25 European languages, including English, Ukrainian, Russian, German, French, Spanish and Polish.'],
      ['Does it work without internet?', 'Speech recognition does. Answers need a connection, because the AI runs at Google or Anthropic.'],
      ['How do I update it?', 'On Windows it updates by itself, never during a call. On Mac it tells you about a new version, and you download it here.'],
      ['Am I allowed to use it?', 'Sufler turns the conversation into text. Tell the other person if the law requires it, and don’t use it where outside help isn’t allowed.']
    ]
  },
  foot: { by: 'Made by Andrii Sokolov', speech: 'Speech recognition: NVIDIA Parakeet TDT 0.6b v3, CC BY 4.0', ask: 'Something not working?', issue: 'Report a problem', mail: 'Write an email', source: 'What’s new in this version' }
}

const uk = {
  langName: 'Українська',
  title: 'Sufler: безкоштовний AI-суфлер для співбесід і ділових дзвінків',
  desc: 'Sufler слухає ваш дзвінок у Zoom, Google Meet або Teams і показує коротку готову відповідь під вебкамерою, з опорою на ваші матеріали. Безкоштовно для Windows і Mac.',
  nav: { how: 'Як це працює', app: 'Переваги', get: 'Завантажити безкоштовно', privacy: 'Приватність', support: 'Підтримка', lang: 'Мова', skip: 'До завантаження' },
  hero: {
    h: 'Відповідь просто під камерою',
    p: 'Sufler — програма для комп’ютера, яка слухає ваш відеодзвінок, розуміє запитання і показує коротку відповідь там, куди ви й так дивитеся. Ви кажете її своїми словами.',
    win: 'Завантажити безкоштовно', mac: 'Завантажити безкоштовно для Mac', phone: 'Що саме я завантажую', see: 'Як це працює',
    free: 'Програма повністю безкоштовна', free2: 'Без картки, без пробного періоду, усі функції відкриті.',
    note: 'Рання версія {winVer}. Windows 10/11 і macOS 13+.'
  },
  beats: [
    { h: 'Вас запитують, він шукає у ваших матеріалах', p: 'Sufler чує запитання в Zoom, Google Meet, Teams чи будь-якому іншому дзвінку і шукає в тому, що ви додали заздалегідь: резюме, прайс, договір, презентація, фото нотаток. Нічого не додали? Відповість із загальних знань нейромережі.' },
    { h: 'Ви читаєте відповідь', p: 'За кілька секунд одне-два речення з’являються просто під вебкамерою. Погляд лишається на співрозмовнику.' }
  ],
  cap: { idle: 'Суфлер готовий', listening: 'Слухаю співрозмовника', thinking: 'Добираю відповідь', end: 'Завершити' },
  call: { host: 'Інтерв’юер', client: 'Клієнтка', supplier: 'Покупець', you: 'Ви', tools: ['Звук', 'Відео', 'Учасники', 'Чат', 'Екран'], leave: 'Вийти' },
  docs: ['Резюме', 'Опис вакансії', 'Прайс', 'Презентація', 'Нотатки'],
  demo: {
    h: 'Оберіть дзвінок і подивіться, як він відповідає',
    p: 'Це приклади розмов. Капсула виглядає і поводиться так само, як справжня.',
    replay: 'Ще раз', from: 'Відповідає за',
    items: [
      { t: 'Співбесіда', d: 'Точні відповіді на технічні й особисті запитання', who: 'host', files: ['Резюме.pdf', 'Нотатки PostgreSQL.docx'],
        q: 'Як індекс прискорює запит у PostgreSQL?',
        a: 'B-tree індекс тримає ключі впорядкованими, тож рядок знаходиться за логарифмічний час без перегляду всієї таблиці. Ціна — повільніший запис і додаткове місце на диску.' },
      { t: 'Переговори', d: 'Ціни й умови з ваших документів', who: 'supplier', files: ['Прайс 2027.xlsx', 'Договір.pdf'],
        q: 'Яку знижку ви дасте на замовлення від 500 штук?',
        a: 'Від 500 штук ціна нижча на 12%, а доставка за наш рахунок. Зафіксуємо її до кінця березня, якщо підпишемо договір цього місяця.' },
      { t: 'Дзвінок із клієнтом', d: 'Строки й рішення без «я уточню»', who: 'client', files: ['План проєкту.pptx', 'Нотатки зустрічі.pdf'],
        q: 'Коли новий сайт буде готовий до запуску?',
        a: 'Запускаємося 14 квітня. Дизайн погоджено, каталог буде готовий до кінця лютого, а березень лишаємо на оплату й тестування.' }
    ]
  },
  adv: {
    h: 'Чим він допомагає на дзвінку',
    facts: [
      ['Повністю безкоштовно', 'Без банківської картки, пробного періоду й реклами. Усі функції відкриті.'],
      ['Руки лежать на столі', 'Увімкніть його перед дзвінком. Він сам відрізняє запитання від балачки, натискати нічого не треба.'],
      ['Відповідає і без матеріалів', 'Додайте PDF, Word, Excel, PowerPoint чи фото, навіть цілі книжки, і він спиратиметься на них. Немає матеріалів — відповість із загальних знань нейромережі, а з Claude може ще й пошукати в інтернеті.'],
      ['Говорить вашою мовою', 'Розуміє 25 європейських мов і відповідає зазвичай мовою співрозмовника.'],
      ['Звук не покидає комп’ютер', 'Чати, файли й тексти розмов теж зберігаються у вас. Щоб отримати відповідь, текст розмови і матеріали цього чату йдуть до Google Gemini або Anthropic Claude, з вашим ключем.'],
      ['Кожен дзвінок записано', 'Текст розмови разом із підказками лишається в чаті, до нього можна повернутися.']
    ],
    link: 'Політика приватності (англійською)'
  },
  share: {
    h: 'Ви бачите капсулу. Вони — ні.',
    p: 'Капсула і вікно Sufler не потрапляють ні в показ екрана, ні в запис, ні на знімки. Телефон або камера, спрямовані на ваш екран, їх побачать.',
    you: 'Ваш екран', they: 'Що бачать вони', drag: 'Потягніть, щоб порівняти', slide: 'Продажі за кварталами'
  },
  app: {
    h: 'Окремий чат для кожної розмови',
    p: 'Опишіть, з ким говорите, і перетягніть файли. Наступного разу просто відкрийте чат і ввімкніть суфлера.',
    alt: 'Вікно Sufler: чат для співбесіди бекенд-розробника з чотирма PDF-файлами', zoom: 'Відкрити зображення повністю'
  },
  get: {
    h: 'Завантажити Sufler', free: 'Безкоштовно', price: '0 ₴',
    freeList: ['Без банківської картки', 'Без пробного періоду', 'Усі функції відкриті', 'Без реклами'],
    ai: 'Нейромережу ви підключаєте своїм ключем. У Google Gemini є безкоштовний ліміт. Якщо його замало, ви платите напряму Google або Anthropic, а не нам.',
    win: 'Windows', arm: 'Mac із чипом Apple', x64: 'Mac з Intel', forYou: 'Для цього комп’ютера',
    winReq: 'Windows 10 або 11, 64-bit', macReq: 'macOS 13 або новіша',
    macNote: 'Версія для Mac зовсім нова, на справжньому дзвінку її ще не перевіряли. Надійніше мати macOS 14.2 або новішу.',
    chip: 'Не знаєте, який у вас Mac? Відкрийте меню Apple, потім «Про цей Mac».',
    phone: 'Sufler працює на комп’ютері. Відкрийте цю сторінку там або надішліть собі посилання.', send: 'Надіслати посилання', copied: 'Посилання скопійовано',
    ver: 'версія {v}, {date}', size: '{n} МБ',
    whatH: 'Що саме ви завантажуєте',
    what: [
      ['Програма', '{winSize} МБ для Windows, близько {macSize} МБ для Mac. Встановлюється, як звичайна програма.'],
      ['Розпізнавання мови', 'Ще 672 МБ, один раз. Програма запропонує його під час першого запуску, далі воно працює без інтернету.'],
      ['Ключ нейромережі', 'Потрібен ваш власний ключ Google Gemini або Anthropic Claude. У Gemini є безкоштовний ліміт, але на довгий дзвінок його може не вистачити.']
    ],
    signin: ['Вхід через Google', 'Один натиск під час першого запуску. Ми отримуємо лише ім’я, пошту й фото профілю.'],
    warn: 'Програма ще не має цифрового підпису, тому Windows і macOS покажуть попередження. Як його пройти, написано в «Першому запуску».',
    stepsH: 'Перший запуск і попередження системи',
    winSteps: [
      ['Відкрийте Sufler-Setup.exe', 'Програма встановиться сама і створить ярлик на робочому столі.'],
      ['Windows покаже попередження', '«Система Windows захистила ваш ПК»: програма ще не має цифрового підпису. Натисніть «Докладніше», потім «Усе одно запустити». На деяких комп’ютерах з Windows 11 функція Smart App Control може заблокувати запуск повністю.'],
      ['Додайте ключ нейромережі', 'Отримайте його в {gemini} і вставте в «Налаштування → Нейромережа».'],
      ['Створіть чат і ввімкніть', 'Додайте матеріали, натисніть «Увімкнути суфлера» і заходьте в дзвінок.']
    ],
    macSteps: [
      ['Перетягніть Sufler у «Програми»', 'Відкрийте завантажений файл .dmg.'],
      ['Дозвольте запуск', 'Програма ще не має підпису Apple. Натисніть «Готово», відкрийте «Системні параметри → Приватність і безпека», прокрутіть униз і натисніть «Усе одно відкрити». На macOS 13 і 14 клацніть програму правою кнопкою і виберіть «Відкрити».'],
      ['Дозвольте звук', 'macOS запитає про мікрофон і звук системи. Суфлеру потрібні обидва, щоб чути дзвінок.'],
      ['Додайте ключ нейромережі', 'Отримайте його в {gemini} і вставте в «Налаштування → Нейромережа». Потім створіть чат і ввімкніть суфлера.']
    ]
  },
  faq: {
    h: 'Перш ніж встановити',
    del: ['Як видалити акаунт?', 'У програмі: «Профіль → Дані → Видалити акаунт». Ім’я та пошта одразу стираються з нашого сервера, а чати й файли лишаються на вашому комп’ютері. На рік зберігається мітка без імені та пошти, щоб безкоштовне й блокування не починалися заново.'],
    items: [
      ['Скільки це коштує?', 'Програма безкоштовна. Ви платите лише нейромережі за використане або нічого, якщо вистачає безкоштовного ліміту Gemini.'],
      ['Чи безпечний безкоштовний Gemini для секретних даних?', 'Ні. На безкоштовному тарифі Google може використовувати надіслане для покращення своїх продуктів. Для конфіденційних розмов, а також у ЄС, Великій Британії та Швейцарії потрібен платний тариф. Gemini API доступний з 18 років.'],
      ['Які мови він розуміє?', '25 європейських мов, серед них українська, англійська, російська, німецька, французька, іспанська й польська.'],
      ['Чи працює без інтернету?', 'Розпізнавання мови — так. Для відповідей потрібен інтернет, бо нейромережа працює в Google або Anthropic.'],
      ['Як оновлювати?', 'На Windows програма оновлюється сама, але не під час дзвінка. На Mac вона повідомить про нову версію, а завантажити її можна тут.'],
      ['Чи можна ним користуватися?', 'Sufler перетворює розмову на текст. Попередьте співрозмовника, якщо цього вимагає закон, і не користуйтеся програмою там, де стороння допомога заборонена.']
    ]
  },
  foot: { by: 'Розробник — Андрій Соколов', speech: 'Розпізнавання мови: NVIDIA Parakeet TDT 0.6b v3, CC BY 4.0', ask: 'Щось не працює?', issue: 'Повідомити про проблему', mail: 'Написати листа', source: 'Що нового в цій версії' }
}

const ru = {
  langName: 'Русский',
  title: 'Sufler: бесплатный AI-суфлёр для собеседований и деловых звонков',
  desc: 'Sufler слушает ваш звонок в Zoom, Google Meet или Teams и показывает короткий готовый ответ под веб-камерой, с опорой на ваши материалы. Бесплатно для Windows и Mac.',
  nav: { how: 'Как это работает', app: 'Преимущества', get: 'Скачать бесплатно', privacy: 'Приватность', support: 'Поддержка', lang: 'Язык', skip: 'К скачиванию' },
  hero: {
    h: 'Ответ прямо под камерой',
    p: 'Sufler — программа для компьютера, которая слушает ваш видеозвонок, понимает вопрос и показывает короткий ответ там, куда вы и так смотрите. Вы говорите его своими словами.',
    win: 'Скачать бесплатно', mac: 'Скачать бесплатно для Mac', phone: 'Что именно я скачиваю', see: 'Как это работает',
    free: 'Программа полностью бесплатная', free2: 'Без карты, без пробного периода, все функции открыты.',
    note: 'Ранняя версия {winVer}. Windows 10/11 и macOS 13+.'
  },
  beats: [
    { h: 'Вас спрашивают, он ищет в ваших материалах', p: 'Sufler слышит вопрос в Zoom, Google Meet, Teams или любом другом звонке и ищет в том, что вы добавили заранее: резюме, прайс, договор, презентация, фото заметок. Ничего не добавили? Ответит из общих знаний нейросети.' },
    { h: 'Вы читаете ответ', p: 'Через пару секунд одно-два предложения появляются прямо под веб-камерой. Взгляд остаётся на собеседнике.' }
  ],
  cap: { idle: 'Суфлёр готов', listening: 'Слушаю собеседника', thinking: 'Подбираю ответ', end: 'Закончить' },
  call: { host: 'Интервьюер', client: 'Клиент', supplier: 'Покупатель', you: 'Вы', tools: ['Звук', 'Видео', 'Участники', 'Чат', 'Экран'], leave: 'Выйти' },
  docs: ['Резюме', 'Вакансия', 'Прайс', 'Презентация', 'Заметки'],
  demo: {
    h: 'Выберите звонок и посмотрите, как он отвечает',
    p: 'Это примеры разговоров. Капсула выглядит и ведёт себя так же, как настоящая.',
    replay: 'Ещё раз', from: 'Отвечает по',
    items: [
      { t: 'Собеседование', d: 'Точные ответы на технические и личные вопросы', who: 'host', files: ['Резюме.pdf', 'Заметки PostgreSQL.docx'],
        q: 'Как индекс ускоряет запрос в PostgreSQL?',
        a: 'B-tree индекс хранит ключи упорядоченными, поэтому строка находится за логарифмическое время без просмотра всей таблицы. Цена — более медленная запись и место на диске.' },
      { t: 'Переговоры', d: 'Цены и условия из ваших документов', who: 'supplier', files: ['Прайс 2027.xlsx', 'Договор.pdf'],
        q: 'Какую скидку вы дадите на заказ от 500 штук?',
        a: 'От 500 штук цена ниже на 12%, а доставка за наш счёт. Зафиксируем её до конца марта, если подпишем договор в этом месяце.' },
      { t: 'Звонок с клиентом', d: 'Сроки и решения без «я уточню»', who: 'client', files: ['План проекта.pptx', 'Заметки встречи.pdf'],
        q: 'Когда новый сайт будет готов к запуску?',
        a: 'Запускаемся 14 апреля. Дизайн утверждён, каталог будет готов до конца февраля, а март оставляем на оплату и тестирование.' }
    ]
  },
  adv: {
    h: 'Чем он помогает на звонке',
    facts: [
      ['Полностью бесплатно', 'Без банковской карты, пробного периода и рекламы. Все функции открыты.'],
      ['Руки лежат на столе', 'Включите его перед звонком. Он сам отличает вопрос от болтовни, нажимать ничего не нужно.'],
      ['Отвечает и без материалов', 'Добавьте PDF, Word, Excel, PowerPoint или фото, даже целые книги, и он будет опираться на них. Нет материалов — ответит из общих знаний нейросети, а с Claude может ещё и поискать в интернете.'],
      ['Говорит на вашем языке', 'Понимает 25 европейских языков и отвечает обычно на языке собеседника.'],
      ['Звук не покидает компьютер', 'Чаты, файлы и тексты разговоров тоже хранятся у вас. Чтобы получить ответ, текст разговора и материалы этого чата уходят в Google Gemini или Anthropic Claude, с вашим ключом.'],
      ['Каждый звонок записан', 'Текст разговора вместе с подсказками остаётся в чате, к нему можно вернуться.']
    ],
    link: 'Политика приватности (на английском)'
  },
  share: {
    h: 'Вы видите капсулу. Они — нет.',
    p: 'Капсула и окно Sufler не попадают ни в показ экрана, ни в запись, ни на снимки. Телефон или камера, направленные на ваш экран, их увидят.',
    you: 'Ваш экран', they: 'Что видят они', drag: 'Потяните, чтобы сравнить', slide: 'Продажи по кварталам'
  },
  app: {
    h: 'Отдельный чат для каждого разговора',
    p: 'Опишите, с кем говорите, и перетащите файлы. В следующий раз просто откройте чат и включите суфлёра.',
    alt: 'Окно Sufler: чат для собеседования бэкенд-разработчика с четырьмя PDF-файлами', zoom: 'Открыть картинку целиком'
  },
  get: {
    h: 'Скачать Sufler', free: 'Бесплатно', price: '$0',
    freeList: ['Без банковской карты', 'Без пробного периода', 'Все функции открыты', 'Без рекламы'],
    ai: 'Нейросеть вы подключаете своим ключом. У Google Gemini есть бесплатный лимит. Если его мало, вы платите напрямую Google или Anthropic, а не нам.',
    win: 'Windows', arm: 'Mac с чипом Apple', x64: 'Mac с Intel', forYou: 'Для этого компьютера',
    winReq: 'Windows 10 или 11, 64-bit', macReq: 'macOS 13 или новее',
    macNote: 'Версия для Mac совсем новая, на настоящем звонке её ещё не проверяли. Надёжнее иметь macOS 14.2 или новее.',
    chip: 'Не знаете, какой у вас Mac? Откройте меню Apple, затем «Об этом Mac».',
    phone: 'Sufler работает на компьютере. Откройте эту страницу там или отправьте себе ссылку.', send: 'Отправить ссылку', copied: 'Ссылка скопирована',
    ver: 'версия {v}, {date}', size: '{n} МБ',
    whatH: 'Что именно вы скачиваете',
    what: [
      ['Программа', '{winSize} МБ для Windows, около {macSize} МБ для Mac. Устанавливается как обычная программа.'],
      ['Распознавание речи', 'Ещё 672 МБ, один раз. Программа предложит его при первом запуске, дальше оно работает без интернета.'],
      ['Ключ нейросети', 'Нужен ваш собственный ключ Google Gemini или Anthropic Claude. У Gemini есть бесплатный лимит, но на долгий звонок его может не хватить.']
    ],
    signin: ['Вход через Google', 'Одно нажатие при первом запуске. Мы получаем только имя, почту и фото профиля.'],
    warn: 'У программы ещё нет цифровой подписи, поэтому Windows и macOS покажут предупреждение. Как его пройти, написано в «Первом запуске».',
    stepsH: 'Первый запуск и предупреждение системы',
    winSteps: [
      ['Откройте Sufler-Setup.exe', 'Программа установится сама и создаст ярлык на рабочем столе.'],
      ['Windows покажет предупреждение', '«Система Windows защитила ваш компьютер»: у программы ещё нет цифровой подписи. Нажмите «Подробнее», затем «Выполнить в любом случае». На некоторых компьютерах с Windows 11 функция Smart App Control может заблокировать запуск полностью.'],
      ['Добавьте ключ нейросети', 'Получите его в {gemini} и вставьте в «Настройки → Нейросеть».'],
      ['Создайте чат и включите', 'Добавьте материалы, нажмите «Включить суфлёра» и заходите в звонок.']
    ],
    macSteps: [
      ['Перетащите Sufler в «Программы»', 'Откройте скачанный файл .dmg.'],
      ['Разрешите запуск', 'У программы ещё нет подписи Apple. Нажмите «Готово», откройте «Системные настройки → Конфиденциальность и безопасность», прокрутите вниз и нажмите «Всё равно открыть». На macOS 13 и 14 щёлкните программу правой кнопкой и выберите «Открыть».'],
      ['Разрешите звук', 'macOS спросит про микрофон и звук системы. Суфлёру нужны оба, чтобы слышать звонок.'],
      ['Добавьте ключ нейросети', 'Получите его в {gemini} и вставьте в «Настройки → Нейросеть». Потом создайте чат и включите суфлёра.']
    ]
  },
  faq: {
    h: 'Прежде чем установить',
    del: ['Как удалить аккаунт?', 'В программе: «Профиль → Данные → Удалить аккаунт». Имя и почта сразу стираются с нашего сервера, а чаты и файлы остаются на вашем компьютере. На год сохраняется метка без имени и почты, чтобы бесплатное и блокировки не начинались заново.'],
    items: [
      ['Сколько это стоит?', 'Программа бесплатная. Вы платите только нейросети за использованное или ничего, если хватает бесплатного лимита Gemini.'],
      ['Безопасен ли бесплатный Gemini для секретных данных?', 'Нет. На бесплатном тарифе Google может использовать присланное для улучшения своих продуктов. Для конфиденциальных разговоров, а также в ЕС, Великобритании и Швейцарии нужен платный тариф. Gemini API доступен с 18 лет.'],
      ['Какие языки он понимает?', '25 европейских языков, среди них украинский, английский, русский, немецкий, французский, испанский и польский.'],
      ['Работает ли без интернета?', 'Распознавание речи — да. Для ответов нужен интернет, потому что нейросеть работает в Google или Anthropic.'],
      ['Как обновлять?', 'На Windows программа обновляется сама, но не во время звонка. На Mac она сообщит о новой версии, а скачать её можно здесь.'],
      ['Можно ли им пользоваться?', 'Sufler превращает разговор в текст. Предупредите собеседника, если этого требует закон, и не пользуйтесь программой там, где посторонняя помощь запрещена.']
    ]
  },
  foot: { by: 'Разработчик — Андрей Соколов', speech: 'Распознавание речи: NVIDIA Parakeet TDT 0.6b v3, CC BY 4.0', ask: 'Что-то не работает?', issue: 'Сообщить о проблеме', mail: 'Написать письмо', source: 'Что нового в этой версии' }
}

export const TEXT = { en, uk, ru }
