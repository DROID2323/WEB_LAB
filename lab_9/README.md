# 🔊 Акустична варта — Angular-застосунок «Todo list»

> Лабораторна робота №9 з WEB-програмування: простий Angular-застосунок зі списком датчиків міського шуму. Можна додавати, видаляти датчики та змінювати їх статус. Production-збірка опублікована на GitHub Pages.

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Рік:** 2026

---

## 🔗 Живий сайт

**👉 [https://droid2323.github.io/WEB_LAB/lab_9/dist/acoustic-watch/browser/](https://droid2323.github.io/WEB_LAB/lab_9/dist/acoustic-watch/browser/)**

---

## 📸 Скріншоти

<p align="center">
  <img src="screenshots/app.jpg" alt="Production-версія застосунку" width="900">
</p>

<p align="center">
  <img src="screenshots/dist.jpg" alt="Папка dist/acoustic-watch/browser" width="900">
</p>

<p align="center">
  <img src="screenshots/index-html.jpg" alt="Файл dist/acoustic-watch/browser/index.html" width="900">
</p>

📄 Звіт: [report.md](./report.md)

---

## 📋 Про проєкт

Продовження проєкту «Акустична варта», цього разу на **Angular**. Застосунок працює за принципом Todo list: користувач бачить список датчиків і може додавати, змінювати та видаляти їх. Backend і база даних не використовуються: дані зберігаються в пам'яті компонента й після перезавантаження сторінки повертаються до початкового списку.

**Потік даних:**

```text
форма [(ngModel)] → addSensor() → масив sensors → @for → картки датчиків
```

**Технології:** Angular 22 (standalone) · TypeScript · FormsModule · CSS Grid · Angular CLI · GitHub Actions · GitHub Pages

---

## 🗂 Структура проєкту

```text
lab_9/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── app.config.ts       ← конфігурація standalone-застосунку
│   │   ├── app.ts              ← логіка компонента: масив sensors, add / delete / toggle
│   │   ├── app.html            ← шаблон: форма, @for, @empty
│   │   ├── app.css             ← стилі карток, active / inactive
│   │   └── sensor.ts           ← interface Sensor
│   ├── index.html
│   ├── main.ts                 ← точка запуску (bootstrapApplication)
│   └── styles.css
├── dist/acoustic-watch/browser ← production-збірка (ng build)
├── screenshots/
├── angular.json
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── report.md
└── README.md
```

---

## 🧩 Що реалізовано

### 1. Модель `Sensor`

```ts
export interface Sensor {
  id: number;
  name: string;
  district: string;
  noiseLevel: number;
  status: 'active' | 'inactive';
}
```

### 2. Компонент `App`

| Метод / поле | Що робить |
| --- | --- |
| `sensors: Sensor[]` | початковий список із 3 датчиків |
| `newName`, `newDistrict`, `newNoiseLevel` | значення полів форми, зв'язані через `[(ngModel)]` |
| `addSensor()` | перевіряє, що всі поля заповнені, обчислює наступний `id` і додає датчик зі статусом `active` |
| `deleteSensor(id)` | залишає в масиві всі датчики, крім вибраного (`filter`) |
| `toggleStatus(id)` | перемикає `active` ↔ `inactive` |

### 3. Шаблон

| Синтаксис | Де використано |
| --- | --- |
| `@for (sensor of sensors; track sensor.id)` | вивід карток датчиків |
| `@empty` | повідомлення «Датчиків поки немає», коли список порожній |
| `{{ sensor.name }}` | інтерполяція даних у HTML |
| `(click)="..."` | кнопки «Додати», «Змінити статус», «Видалити» |
| `[(ngModel)]` | двостороннє зв'язування полів форми |
| `[class.inactive]` | напівпрозора сіра картка для неактивного датчика |

### 4. Оформлення

| Статус | Вигляд картки |
| --- | --- |
| `active` | біла картка, зелена ліва смуга |
| `inactive` | сірий фон, `opacity: 0.55`, сіра смуга |

---

## 🚀 Запуск

```bash
cd lab_9
npm install
ng serve --open        # режим розробки: http://localhost:4200
npm run build          # production-збірка → dist/acoustic-watch/browser
npx http-server dist/acoustic-watch/browser   # перевірка production-версії
```

`npm run build` запускає `ng build --base-href ./`: відносний `base href` потрібен, щоб збірка відкривалася з підпапки на GitHub Pages.

> 💡 **Windows / PowerShell:** якщо `npm` видає помилку про заборону запуску скриптів, використовуйте `npm.cmd install` та `npm.cmd run build`.

---

## ⚙️ Збірка та публікація (GitHub Actions)

Workflow `.github/workflows/lab9-build.yml` у корені репозиторію запускається після змін у `lab_9/src`:

1. `npm install` — встановлює залежності;
2. `npm run build` — створює `dist/acoustic-watch/browser`;
3. комітить `dist` і `package-lock.json` у гілку `WEB_4KURS`, звідки GitHub Pages публікує сайт.

Тому `node_modules/` у репозиторій не потрапляє, а `dist/` завжди відповідає актуальному коду.

---

## 🔍 Як перевірити роботу

1. На сторінці видно три початкові датчики.
2. Ввести назву, район і рівень шуму → «Додати датчик»: з'являється нова картка.
3. «Змінити статус»: `active` → `inactive`, картка стає блідою; повторне натискання повертає `active`.
4. «Видалити»: картка зникає.
5. DevTools → Console: помилок немає.

---

## ❓ Відповіді на контрольні запитання

1. **Що таке Angular?** Фреймворк від Google для створення односторінкових вебзастосунків на TypeScript. Інтерфейс складається з компонентів, а Angular сам оновлює DOM, коли змінюються дані.
2. **Для чого потрібен Angular CLI?** Це набір команд `ng` для створення проєкту, генерації частин застосунку, запуску dev-сервера та production-збірки.
3. **Що робить команда `ng new`?** Створює новий Angular-проєкт: структуру папок, конфігурацію (`angular.json`, `tsconfig.json`), стартовий компонент і встановлює залежності.
4. **Для чого використовується `ng serve`?** Запускає локальний dev-сервер (`http://localhost:4200`), який збирає застосунок у пам'яті й автоматично оновлює сторінку після змін у коді.
5. **Що таке компонент Angular?** Будівельний блок інтерфейсу: клас TypeScript з логікою і даними + HTML-шаблон + стилі, об'єднані декоратором `@Component`.
6. **Що робить `@for` у шаблоні?** Повторює HTML-блок для кожного елемента масиву, тут створює картку для кожного датчика.
7. **Для чого потрібен `track sensor.id`?** Angular за `id` відстежує конкретні елементи списку, тому при додаванні чи видаленні перемальовує тільки змінені картки, а не весь список.
8. **Чим `ng serve` відрізняється від `ng build`?** `ng serve` — для розробки: dev-сервер, збірка в пам'яті, автооновлення. `ng build` — для публікації: створює оптимізовані (мініфіковані) файли на диску.
9. **Для чого створюється папка `dist`?** У ній лежить результат `ng build`: готові статичні `index.html`, JS і CSS, які можна розмістити на будь-якому веб-сервері, зокрема на GitHub Pages.

---

## ✅ Відповідність вимогам лабораторної

| № | Вимога | Статус |
| :-: | --- | :-: |
| 1 | Встановлено Node.js, npm, Angular CLI (`ng version` у звіті) | ✅ |
| 2 | Створено standalone-проєкт `acoustic-watch` без SSR/SSG і маршрутизації | ✅ |
| 3 | Проєкт запускається через `ng serve` | ✅ |
| 4 | Описано `interface Sensor` і початковий список датчиків | ✅ |
| 5 | Датчики виводяться через `@for` з `track sensor.id` | ✅ |
| 6 | Додавання датчика через форму з `[(ngModel)]` | ✅ |
| 7 | Видалення датчика | ✅ |
| 8 | Перемикання статусу `active` / `inactive` з різним оформленням | ✅ |
| 9 | Виконано `ng build`, файли в `dist/acoustic-watch/browser` | ✅ |
| 10 | Production-версія перевірена через HTTP-сервер | ✅ |
| 11 | Проєкт у папці `lab_9` репозиторію, `src` і `dist` завантажені | ✅ |
| 12 | Застосунок опублікований на GitHub Pages | ✅ |

---

## Всі інші роботи: **👉 [https://droid2323.github.io/WEB_LAB/](https://droid2323.github.io/WEB_LAB/)**

*Лабораторна робота №9 · WEB-програмування · КН-41 · 2026*
