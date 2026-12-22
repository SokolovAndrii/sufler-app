<img src="icon.svg" width="72" alt="">

# Sufler

[Українська](#українська) · [English](#english)

## Українська

Sufler слухає ваш дзвінок у Zoom, Google Meet або Teams, розуміє запитання і показує коротку відповідь під вебкамерою. Відповіді спираються на ваші матеріали: PDF, Word, PowerPoint, Excel, фото.

### [Завантажити Sufler для Windows](https://github.com/SokolovAndrii/sufler-app/releases/latest/download/Sufler-Setup.exe)

Windows 10 або 11 (64-bit), 143 МБ. Безкоштовно. Це рання версія, можливі помилки.

### Завантажити для Mac: [Apple Silicon (M1 і новіші)](https://github.com/SokolovAndrii/sufler-app/releases/latest/download/Sufler-mac-arm64.dmg) · [Intel](https://github.com/SokolovAndrii/sufler-app/releases/latest/download/Sufler-mac-x64.dmg)

macOS 13 або новіша, близько 165 МБ. На macOS 13–14.1 звук дзвінка ще не перевіряли: якщо Sufler його не почує, він скаже про це. Тоді спробуйте оновити macOS до 14.2 або новішої. Який у вас процесор, видно в меню  → **Про цей Mac**: «Apple M…» означає Apple Silicon. Версія для Mac зовсім нова: її зібрано й запущено на хмарному Mac, але на справжньому дзвінку її ще не перевіряли.

### Як почати

1. Запустіть `Sufler-Setup.exe`. Програма встановиться сама, а на робочому столі з'явиться ярлик.
2. Якщо Windows покаже «Система Windows захистила ваш ПК», натисніть **Докладніше → Усе одно запустити**. Попередження з'являється, бо програма ще не має цифрового підпису. На деяких комп'ютерах з Windows 11 функція Smart App Control може заблокувати запуск повністю.
3. Отримайте ключ Gemini на сторінці [Google AI Studio](https://aistudio.google.com/apikey) і вставте його в **Налаштування → Нейромережа**.
4. Завантажте розпізнавання мови, коли програма це запропонує. Це 672 МБ, один раз.
5. Створіть чат, додайте матеріали й перед дзвінком натисніть **Увімкнути суфлера**.

### Як почати на Mac

1. Відкрийте `.dmg` і перетягніть Sufler у **Програми**.
2. Під час першого запуску macOS скаже, що не може перевірити програму: у неї ще немає підпису Apple. Натисніть **Готово**, відкрийте **Системні параметри → Приватність і безпека**, прокрутіть униз і натисніть **Усе одно відкрити**. На macOS 13 і 14 досить клацнути програму правою кнопкою і вибрати **Відкрити**.
3. Коли ви вперше ввімкнете суфлера, macOS попросить доступ до мікрофона і до запису звуку системи (на старших версіях macOS це називається записом екрана). Дозвольте обидва, інакше Sufler не почує дзвінка.
4. Далі все як на Windows, з кроку 3.

### Що варто знати

- **Ключ.** Google дозволяє користуватися Gemini API з 18 років. На безкоштовному тарифі Google може використовувати надіслані дані для покращення своїх продуктів, тож не додавайте туди секретного. Для користувачів із ЄС, Великої Британії та Швейцарії потрібен платний тариф.
- **Дані.** Чати, матеріали й тексти дзвінків зберігаються на вашому комп'ютері. Мова розпізнається теж на ньому. Нейромережа отримує текст розмови, матеріали й фото, які ви додали.
- **Оновлення.** Sufler сам знаходить і завантажує нову версію. Вона встановиться, коли ви натиснете «Оновити» або закриєте програму, але не під час дзвінка. На Mac програма лише повідомить про нову версію: завантажте її і замініть Sufler у «Програмах», чати залишаться.
- **Правила.** Sufler перетворює розмову на текст. Попередьте співрозмовника, якщо цього вимагає закон, і не користуйтеся програмою там, де сторонню допомогу заборонено.

Щось не працює? [Напишіть сюди](https://github.com/SokolovAndrii/sufler-app/issues). Не додавайте свій ключ і особисті дані: повідомлення бачать усі.

## English

Sufler listens to your call in Zoom, Google Meet or Teams, understands the question and shows a short answer right below your webcam. Answers are based on your own materials: PDF, Word, PowerPoint, Excel and photos.

### [Download Sufler for Windows](https://github.com/SokolovAndrii/sufler-app/releases/latest/download/Sufler-Setup.exe)

Windows 10 or 11 (64-bit), 143 MB. Free. This is an early version, so expect some bugs.

### Download for Mac: [Apple Silicon (M1 and later)](https://github.com/SokolovAndrii/sufler-app/releases/latest/download/Sufler-mac-arm64.dmg) · [Intel](https://github.com/SokolovAndrii/sufler-app/releases/latest/download/Sufler-mac-x64.dmg)

macOS 13 or later, about 165 MB. On macOS 13–14.1 call audio hasn't been tested yet: if Sufler can't hear the call, it will tell you. In that case, try updating macOS to 14.2 or later. To see your chip, open  → **About This Mac**: "Apple M…" means Apple Silicon. The Mac version is brand new: it has been built and launched on a cloud Mac, but not yet tested on a real call.

### Getting started

1. Run `Sufler-Setup.exe`. It installs by itself and adds a desktop shortcut.
2. If you see "Windows protected your PC", click **More info → Run anyway**. The warning appears because the app isn't digitally signed yet. On some Windows 11 computers, Smart App Control may block it completely.
3. Get a Gemini key from [Google AI Studio](https://aistudio.google.com/apikey) and paste it into **Settings → AI**.
4. Download speech recognition when the app offers it. It's 672 MB, once.
5. Create a chat, add your materials and turn Sufler on before the call.

### Getting started on Mac

1. Open the `.dmg` and drag Sufler to **Applications**.
2. The first time you open it, macOS says it can't verify the app, because it isn't signed by Apple yet. Click **Done**, open **System Settings → Privacy & Security**, scroll down and click **Open Anyway**. On macOS 13 and 14, right-click the app and choose **Open** instead.
3. The first time you turn Sufler on, macOS asks for access to the microphone and to system audio recording (on older macOS versions it's called screen recording). Allow both, or Sufler won't hear the call.
4. The rest is the same as on Windows, from step 3.

### Good to know

- **Key.** Google requires Gemini API users to be 18 or older. On the free tier, Google may use what you send to improve its products, so don't add anything confidential. Users in the EU, the UK and Switzerland need the paid tier.
- **Data.** Chats, materials and call transcripts stay on your computer, and speech is recognized there too. The AI receives the text of the conversation and the materials and photos you added.
- **Updates.** Sufler finds and downloads new versions by itself. They install when you click "Update" or close the app, never during a call. On Mac the app only tells you a new version is out: download it and replace Sufler in Applications, your chats stay.
- **Rules.** Sufler turns the conversation into text. Tell the other person if the law requires it, and don't use the app where outside help isn't allowed.

Something not working? [Open an issue](https://github.com/SokolovAndrii/sufler-app/issues). Leave out your key and personal data: issues are public.

---

Speech recognition: [NVIDIA Parakeet TDT 0.6b v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3), CC BY 4.0.
