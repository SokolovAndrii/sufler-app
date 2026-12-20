<img src="icon.svg" width="72" alt="">

# Sufler

[Українська](#українська) · [English](#english)

## Українська

Sufler слухає ваш дзвінок у Zoom, Google Meet або Teams, розуміє запитання і показує коротку відповідь під вебкамерою. Відповіді спираються на ваші матеріали: PDF, Word, PowerPoint, Excel, фото.

### [Завантажити Sufler для Windows](https://github.com/SokolovAndrii/sufler-app/releases/latest/download/Sufler-Setup.exe)

Windows 10 або 11 (64-bit), 143 МБ. Безкоштовно. Це рання версія, можливі помилки.

### Як почати

1. Запустіть `Sufler-Setup.exe`. Програма встановиться сама, а на робочому столі з'явиться ярлик.
2. Якщо Windows покаже «Система Windows захистила ваш ПК», натисніть **Докладніше → Усе одно запустити**. Попередження з'являється, бо програма ще не має цифрового підпису. На деяких комп'ютерах з Windows 11 функція Smart App Control може заблокувати запуск повністю.
3. Отримайте ключ Gemini на сторінці [Google AI Studio](https://aistudio.google.com/apikey) і вставте його в **Налаштування → Нейромережа**.
4. Завантажте розпізнавання мови, коли програма це запропонує. Це 672 МБ, один раз.
5. Створіть чат, додайте матеріали й перед дзвінком натисніть **Увімкнути суфлера**.

### Що варто знати

- **Ключ.** Google дозволяє користуватися Gemini API з 18 років. На безкоштовному тарифі Google може використовувати надіслані дані для покращення своїх продуктів, тож не додавайте туди секретного. Для користувачів із ЄС, Великої Британії та Швейцарії потрібен платний тариф.
- **Дані.** Чати, матеріали й тексти дзвінків зберігаються на вашому комп'ютері. Мова розпізнається теж на ньому. Нейромережа отримує текст розмови, матеріали й фото, які ви додали.
- **Оновлення.** Sufler сам знаходить і завантажує нову версію. Вона встановиться, коли ви натиснете «Оновити» або закриєте програму, але не під час дзвінка.
- **Правила.** Sufler перетворює розмову на текст. Попередьте співрозмовника, якщо цього вимагає закон, і не користуйтеся програмою там, де сторонню допомогу заборонено.

Щось не працює? [Напишіть сюди](https://github.com/SokolovAndrii/sufler-app/issues). Не додавайте свій ключ і особисті дані: повідомлення бачать усі.

## English

Sufler listens to your call in Zoom, Google Meet or Teams, understands the question and shows a short answer right below your webcam. Answers are based on your own materials: PDF, Word, PowerPoint, Excel and photos.

### [Download Sufler for Windows](https://github.com/SokolovAndrii/sufler-app/releases/latest/download/Sufler-Setup.exe)

Windows 10 or 11 (64-bit), 143 MB. Free. This is an early version, so expect some bugs.

### Getting started

1. Run `Sufler-Setup.exe`. It installs by itself and adds a desktop shortcut.
2. If you see "Windows protected your PC", click **More info → Run anyway**. The warning appears because the app isn't digitally signed yet. On some Windows 11 computers, Smart App Control may block it completely.
3. Get a Gemini key from [Google AI Studio](https://aistudio.google.com/apikey) and paste it into **Settings → AI**.
4. Download speech recognition when the app offers it. It's 672 MB, once.
5. Create a chat, add your materials and turn Sufler on before the call.

### Good to know

- **Key.** Google requires Gemini API users to be 18 or older. On the free tier, Google may use what you send to improve its products, so don't add anything confidential. Users in the EU, the UK and Switzerland need the paid tier.
- **Data.** Chats, materials and call transcripts stay on your computer, and speech is recognized there too. The AI receives the text of the conversation and the materials and photos you added.
- **Updates.** Sufler finds and downloads new versions by itself. They install when you click "Update" or close the app, never during a call.
- **Rules.** Sufler turns the conversation into text. Tell the other person if the law requires it, and don't use the app where outside help isn't allowed.

Something not working? [Open an issue](https://github.com/SokolovAndrii/sufler-app/issues). Leave out your key and personal data: issues are public.

---

Speech recognition: [NVIDIA Parakeet TDT 0.6b v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3), CC BY 4.0.
