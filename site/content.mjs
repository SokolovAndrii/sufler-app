// Все тексты сайта. Ключи во всех языках одинаковые: render.mjs это проверяет.
// {winSize}, {winVer} и подобное подставляется из выпусков GitHub при сборке.

export const LANGS = ['en', 'uk', 'ru']

const en = {
  langName: 'English',
  title: 'Sufler: free AI prompter for interviews and business calls',
  desc: 'Sufler listens to your Zoom, Google Meet or Teams call and shows a short, ready answer below your webcam, based on your own materials. Free for Windows and Mac.',
  nav: { how: 'What it does', app: 'Good to know', get: 'Download free', privacy: 'Privacy', support: 'Support', lang: 'Language', theme: 'Switch between dark and light', skip: 'Skip to download' },
  hero: {
    h: 'The answer, right under your camera',
    p: 'Sufler listens to your video call and shows a short, ready answer right where you are looking.',
    win: 'Download free for Windows', mac: 'Download free for Mac', phone: 'See what you download',
    free: 'Free:', free2: 'no card, no trial period, no ads.',
    note: 'Early version {winVer}. Windows 10/11 and macOS 13+.'
  },
  // Фильм на первом экране: пять функций на одном звонке
  steps: [
    { h: 'Hears the question', p: 'Zoom, Google Meet, Teams or any other call. The sound is recognized on your computer.' },
    { h: 'Looks in your files', p: 'Price list, contract, résumé, slides, photos of notes. No files? It answers from what the AI knows.' },
    { h: 'Shows the answer', p: 'One or two sentences by the camera. Your eyes stay on the other person, your hands on the desk.' },
    { h: 'Sees your screen', p: 'Turn this on for a chat, and it answers about what is on the screen and frames the right spot.' },
    { h: 'Hidden from others', p: 'The capsule is not in screen sharing, recordings or screenshots. A camera pointed at your screen will see it.' }
  ],
  story: {
    label: 'Example call: a buyer asks about a discount, Sufler finds it in the price list and shows the answer below the camera',
    pause: 'Pause', play: 'Play', mine: 'Your screen', theirs: 'What they see',
    ask: 'What discount do we get for 500 units?',
    say: 'From 500 units the price drops by 12%, and delivery is on us. We hold this price until the end of March.',
    ask2: 'Which quarter grew the most?',
    say2: 'The fourth: 285 against 190 in the third, so plus 50%.',
    slide: 'Sales', q: 'Q', docs: ['Contract', 'Price list', 'Slides'], cols: ['Units', 'Discount']
  },
  more: {
    h: 'Turn it on before the call. That’s all.',
    chat: ['A chat for every conversation', 'Describe who you are talking to and drop in your files, even whole books. The transcript of every call stays there too.'],
    hands: ['It knows a question from small talk', 'Nothing to press during the call.'],
    talk: ['Did you find the link okay?', 'When can you start?', 'Let me grab a coffee', 'How do you handle deadlines?'],
    tongue: ['It answers in their language', 'Sufler understands 25 European languages.'],
    safe: ['Your calls stay with you', 'To answer, the AI gets the text of the conversation, the files of this chat and, if you use it, a picture of your screen. It goes there directly, with your own key.'],
    here: 'Your computer', list: ['Sound', 'Chats', 'Files', 'Transcripts'], text: 'text, files', link: 'Privacy policy',
    alt: 'The Sufler window: a chat for a backend interview with four PDF files added', zoom: 'Open the picture full size'
  },
  cap: { idle: 'Sufler is ready', listening: 'Listening', thinking: 'Finding the answer', look: 'Screen', end: 'End' },
  call: { host: 'Interviewer', client: 'Client', supplier: 'Supplier', you: 'You', tools: ['Mute', 'Video', 'People', 'Chat', 'Share'], leave: 'Leave' },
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
  nav: { how: 'Що він уміє', app: 'Варто знати', get: 'Завантажити безкоштовно', privacy: 'Приватність', support: 'Підтримка', lang: 'Мова', theme: 'Темна або світла тема', skip: 'До завантаження' },
  hero: {
    h: 'Відповідь просто під камерою',
    p: 'Sufler слухає ваш відеодзвінок і показує коротку готову відповідь саме там, куди ви дивитеся.',
    win: 'Завантажити безкоштовно', mac: 'Завантажити безкоштовно для Mac', phone: 'Що саме я завантажую',
    free: 'Безкоштовно:', free2: 'без картки, пробного періоду й реклами.',
    note: 'Рання версія {winVer}. Windows 10/11 і macOS 13+.'
  },
  steps: [
    { h: 'Чує запитання', p: 'Zoom, Google Meet, Teams чи будь-який інший дзвінок. Звук розпізнається на вашому комп’ютері.' },
    { h: 'Шукає у ваших файлах', p: 'Прайс, договір, резюме, презентація, фото нотаток. Немає файлів — відповідає із загальних знань.' },
    { h: 'Показує відповідь', p: 'Одне-два речення біля камери. Погляд лишається на співрозмовнику, руки — на столі.' },
    { h: 'Бачить ваш екран', p: 'Увімкніть це в чаті, і він відповідатиме за тим, що на екрані, та обводитиме потрібне місце.' },
    { h: 'Невидимий для інших', p: 'Капсули немає в показі екрана, у записі й на знімках. Камера, спрямована на екран, її побачить.' }
  ],
  story: {
    label: 'Приклад дзвінка: покупець питає про знижку, Sufler знаходить її в прайсі й показує відповідь під камерою',
    pause: 'Пауза', play: 'Далі', mine: 'Ваш екран', theirs: 'Що бачать вони',
    ask: 'Яка в нас буде знижка на 500 штук?',
    say: 'Від 500 штук ціна нижча на 12%, а доставка за наш рахунок. Цю ціну тримаємо до кінця березня.',
    ask2: 'У якому кварталі зростання найбільше?',
    say2: 'У четвертому: 285 проти 190 у третьому, тобто плюс 50%.',
    slide: 'Продажі', q: 'кв.', docs: ['Договір', 'Прайс', 'Презентація'], cols: ['Кількість', 'Знижка']
  },
  more: {
    h: 'Увімкніть перед дзвінком. Це все.',
    chat: ['Окремий чат для кожної розмови', 'Опишіть, з ким говорите, і перетягніть файли, навіть цілі книжки. Текст кожного дзвінка теж лишається тут.'],
    hands: ['Відрізняє запитання від балачки', 'Під час дзвінка натискати нічого не треба.'],
    talk: ['Легко знайшли посилання?', 'Коли зможете почати?', 'Я собі кави наллю', 'Як ви тримаєте строки?'],
    tongue: ['Відповідає мовою співрозмовника', 'Sufler розуміє 25 європейських мов.'],
    safe: ['Дзвінки лишаються у вас', 'Щоб відповісти, нейромережа отримує текст розмови, файли цього чату і, якщо ви це ввімкнули, знімок екрана. Усе йде напряму, з вашим власним ключем.'],
    here: 'Ваш комп’ютер', list: ['Звук', 'Чати', 'Файли', 'Розмови'], text: 'текст, файли', link: 'Політика приватності (англійською)',
    alt: 'Вікно Sufler: чат для співбесіди бекенд-розробника з чотирма PDF-файлами', zoom: 'Відкрити зображення повністю'
  },
  cap: { idle: 'Суфлер готовий', listening: 'Слухаю співрозмовника', thinking: 'Добираю відповідь', look: 'Екран', end: 'Завершити' },
  call: { host: 'Інтерв’юер', client: 'Клієнтка', supplier: 'Покупець', you: 'Ви', tools: ['Звук', 'Відео', 'Учасники', 'Чат', 'Екран'], leave: 'Вийти' },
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
  nav: { how: 'Что он умеет', app: 'Стоит знать', get: 'Скачать бесплатно', privacy: 'Приватность', support: 'Поддержка', lang: 'Язык', theme: 'Тёмная или светлая тема', skip: 'К скачиванию' },
  hero: {
    h: 'Ответ прямо под камерой',
    p: 'Sufler слушает ваш видеозвонок и показывает короткий готовый ответ именно там, куда вы смотрите.',
    win: 'Скачать бесплатно', mac: 'Скачать бесплатно для Mac', phone: 'Что именно я скачиваю',
    free: 'Бесплатно:', free2: 'без карты, пробного периода и рекламы.',
    note: 'Ранняя версия {winVer}. Windows 10/11 и macOS 13+.'
  },
  steps: [
    { h: 'Слышит вопрос', p: 'Zoom, Google Meet, Teams или любой другой звонок. Звук распознаётся на вашем компьютере.' },
    { h: 'Ищет в ваших файлах', p: 'Прайс, договор, резюме, презентация, фото заметок. Нет файлов — отвечает из общих знаний.' },
    { h: 'Показывает ответ', p: 'Одно-два предложения у камеры. Взгляд остаётся на собеседнике, руки — на столе.' },
    { h: 'Видит ваш экран', p: 'Включите это в чате, и он будет отвечать по тому, что на экране, и обводить нужное место.' },
    { h: 'Невидим для других', p: 'Капсулы нет в показе экрана, в записи и на снимках. Камера, направленная на экран, её увидит.' }
  ],
  story: {
    label: 'Пример звонка: покупатель спрашивает о скидке, Sufler находит её в прайсе и показывает ответ под камерой',
    pause: 'Пауза', play: 'Дальше', mine: 'Ваш экран', theirs: 'Что видят они',
    ask: 'Какая у нас будет скидка на 500 штук?',
    say: 'От 500 штук цена ниже на 12%, а доставка за наш счёт. Эту цену держим до конца марта.',
    ask2: 'В каком квартале рост самый большой?',
    say2: 'В четвёртом: 285 против 190 в третьем, то есть плюс 50%.',
    slide: 'Продажи', q: 'кв.', docs: ['Договор', 'Прайс', 'Презентация'], cols: ['Количество', 'Скидка']
  },
  more: {
    h: 'Включите перед звонком. Это всё.',
    chat: ['Отдельный чат для каждого разговора', 'Опишите, с кем говорите, и перетащите файлы, даже целые книги. Текст каждого звонка тоже остаётся здесь.'],
    hands: ['Отличает вопрос от болтовни', 'Во время звонка нажимать ничего не нужно.'],
    talk: ['Легко нашли ссылку?', 'Когда сможете начать?', 'Я себе кофе налью', 'Как вы держите сроки?'],
    tongue: ['Отвечает на языке собеседника', 'Sufler понимает 25 европейских языков.'],
    safe: ['Звонки остаются у вас', 'Чтобы ответить, нейросеть получает текст разговора, файлы этого чата и, если вы это включили, снимок экрана. Всё идёт напрямую, с вашим собственным ключом.'],
    here: 'Ваш компьютер', list: ['Звук', 'Чаты', 'Файлы', 'Разговоры'], text: 'текст, файлы', link: 'Политика приватности (на английском)',
    alt: 'Окно Sufler: чат для собеседования бэкенд-разработчика с четырьмя PDF-файлами', zoom: 'Открыть картинку целиком'
  },
  cap: { idle: 'Суфлёр готов', listening: 'Слушаю собеседника', thinking: 'Подбираю ответ', look: 'Экран', end: 'Закончить' },
  call: { host: 'Интервьюер', client: 'Клиент', supplier: 'Покупатель', you: 'Вы', tools: ['Звук', 'Видео', 'Участники', 'Чат', 'Экран'], leave: 'Выйти' },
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
