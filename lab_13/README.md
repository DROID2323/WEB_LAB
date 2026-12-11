# 🔊 Акустична варта — Angular-додаток з серверною частиною

> Лабораторна робота №13 з WEB-програмування: клієнт на Angular 21 (standalone-компоненти, signals, HttpClient, FormsModule, Router) працює з REST API на Express + Mongoose + MongoDB Atlas. Обидві частини розгорнуто на Render.com: Angular як Static Site, API як Web Service.

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Рік:** 2026

---

## 🔗 Живий застосунок

| Частина | Посилання |
| --- | --- |
| Angular (Render Static Site) | **👉 [https://acoustic-watch-lab13.onrender.com/sensors](https://acoustic-watch-lab13.onrender.com/sensors)** |
| REST API (Render Web Service) | [https://acoustic-guard-api.onrender.com/api/sensors](https://acoustic-guard-api.onrender.com/api/sensors) |
| Стан підключення до БД | [/health](https://acoustic-guard-api.onrender.com/health) |
| Пошук для таблиці | [/api/sensors/search](https://acoustic-guard-api.onrender.com/api/sensors/search) |
| Статистика для карток | [/api/sensors/statistics/summary](https://acoustic-guard-api.onrender.com/api/sensors/statistics/summary) |
| Сторінка звіту | [droid2323.github.io/WEB_LAB/lab_13](https://droid2323.github.io/WEB_LAB/lab_13/) |

> ⏳ Web Service на безкоштовному плані Render засинає після 15 хвилин без запитів. Якщо після відкриття сайту дані не з'явилися, зачекайте до хвилини й натисніть «Оновити».

Методичка дозволяє повторно використати API з лабораторної №12, якщо він уже працює. Тому Angular звертається до сервісу `acoustic-guard-api`, а до його `CORS_ORIGIN` додано домен нового Static Site. Код серверної частини також лежить у `backend/` цієї папки, тож його можна запустити локально або розгорнути окремо.

---

## 📸 Скріншоти

<p align="center">
  <img src="screenshots/app.jpg" alt="Головна сторінка Angular: фільтри, статистика, форма, таблиця" width="760">
</p>

<p align="center">
  <img src="screenshots/edit.jpg" alt="Редагування Demo-13: заряд 15%" width="560">
</p>

<p align="center">
  <img src="screenshots/checks.png" alt="Результати 12 перевірок за методичкою" width="900">
</p>

---

## 📋 Про проєкт

«Акустична варта» — навчальна система моніторингу акустичних сенсорів. У лабораторній №12 дані перейшли в MongoDB, а тепер у системи з'явився повноцінний інтерфейс. На одній сторінці `/sensors` можна:

- переглянути статистику **всієї** колекції (загальна кількість, активні, неактивні, низький заряд, середні значення, максимальний шум);
- шукати сенсори за назвою чи містом, фільтрувати за статусом і сортувати за датою, зарядом або шумом;
- створювати, редагувати й видаляти сенсори через форму з валідацією;
- бачити зрозумілі повідомлення, якщо API недоступний або повернув помилку.

Усі зміни одразу потрапляють у MongoDB Atlas, тому після перезавантаження сторінки дані залишаються.

---

## 🗂 Структура проєкту

```text
lab_13/
├── frontend/                     ← Angular 21.2
│   ├── angular.json              ← збірка в dist/acoustic-watch/browser
│   ├── package.json / package-lock.json
│   └── src/
│       ├── app/
│       │   ├── app.component.ts      ← шапка, router-outlet, футер
│       │   ├── app.config.ts         ← provideHttpClient + provideRouter
│       │   ├── app.routes.ts         ← '' → sensors, '**' → sensors
│       │   ├── models/sensor.ts      ← типи Sensor, SensorQuery, SensorPage, Summary
│       │   ├── services/sensor-api.service.ts ← HttpClient, HttpParams, CRUD
│       │   └── sensors/              ← компонент сторінки (TS, HTML, CSS)
│       ├── environments/
│       │   ├── environment.ts             ← production: URL API на Render
│       │   └── environment.development.ts ← localhost:3000
│       ├── main.ts
│       └── styles.css
├── backend/                      ← Express 5 + Mongoose 9 (з лабораторної №12)
│   ├── src/ (app, server, config, controllers, models, routes, services)
│   ├── data/sensors.json         ← 30 демонстраційних сенсорів
│   ├── scripts/seed.js
│   ├── test/                     ← node --test
│   ├── requests.http
│   └── .env.example
├── screenshots/
├── index.html                    ← сторінка для GitHub Pages
├── report.md
└── README.md
```

---

## 🧩 Що реалізовано

### 1. Модель і сервіс API

`models/sensor.ts` описує поля сенсора й форму відповідей сервера: `SensorPage` (`data` + `pagination`) для пошуку та `Summary` для статистики.

`SensorApiService` — єдине місце, яке знає адресу API:

| Метод | HTTP | Маршрут |
| --- | --- | --- |
| `list()` | GET | `/api/sensors` |
| `get(id)` | GET | `/api/sensors/:id` |
| `create(body)` | POST | `/api/sensors` |
| `update(id, body)` | PATCH | `/api/sensors/:id` |
| `remove(id)` | DELETE | `/api/sensors/:id` |
| `search(query)` | GET | `/api/sensors/search?...` |
| `summary()` | GET | `/api/sensors/statistics/summary` |

Параметри пошуку збираються через `HttpParams`, а порожні значення відкидаються, тому сервер не отримує `status=` чи `search=`.

### 2. Компонент сторінки

`SensorsComponent` тримає стан у **signals**: `sensors`, `total`, `stats`, `loading`, `saving`, `error`, `editId`. Шаблон використовує новий синтаксис `@if` / `@for` і двосторонні прив'язки `[(ngModel)]`.

- **Завантаження:** `load()` викликає `search` з поточними фільтрами (до 100 записів), `loadStats()` окремо отримує статистику всієї колекції.
- **Форма:** одна форма і для створення, і для редагування. Поля мають `required`, `maxlength`, `min`/`max` (заряд 0–100, шум 0–140), тож при некоректних даних форма стає `ng-invalid`, а кнопка «Зберегти» вимикається. Перед запитом `save()` ще раз перевіряє дані й обрізає пробіли.
- **Редагування:** «Змінити» заповнює форму даними рядка й надсилає `PATCH` з тим самим `_id`.
- **Видалення:** спершу `confirm()`. Якщо користувач скасував, запит не надсилається.
- **Блокування:** поки триває будь-який запит, `busy()` вимикає кнопки, тому не вийде випадково надіслати POST двічі.
- **Помилки:** `message()` перетворює статус у зрозумілий текст: `0` означає «Немає відповіді API. Перевірте мережу і CORS.», а `400`, `404` і `5xx` мають свої повідомлення.

### 3. Маршрутизація

`app.routes.ts` перенаправляє `/` і будь-яку невідому адресу на `/sensors`. Щоб пряме відкриття `/sensors` працювало на Render, у Static Site додано правило **Rewrite `/*` → `/index.html`**.

### 4. Серверна частина

API перенесено з лабораторної №12 без змін у маршрутах: CRUD з валідацією Mongoose, `/search` з `$facet` і статистика через aggregation pipeline. Єдина зміна в `app.js`: `CORS_ORIGIN` приймає кілька origin через кому (зірочка `*` відкидається), щоб одночасно працювали `localhost:4200` і домен Static Site.

---

## 🔐 Змінні середовища

| Де | Змінна | Значення |
| --- | --- | --- |
| Web Service (API) | `MONGODB_URI` | URI Atlas — секрет, задано тільки в Render |
| | `MONGODB_DB` | `acoustic_guard` |
| | `SEED_ON_START` | `true` (наповнює лише порожню колекцію) |
| | `CORS_ORIGIN` | `http://localhost:4200,https://acoustic-watch-lab13.onrender.com` |
| | `NODE_VERSION` | `24.22.1` |
| Static Site (Angular) | `NODE_VERSION` | `22.16.0` |

`backend/.env` у Git не потрапляє, у репозиторії лише `.env.example`. У `environment.ts` зберігається тільки публічна адреса API, а не URI бази.

---

## 🚀 Запуск локально

```sh
# Термінал 1 — API
cd lab_13/backend
npm install
npm test                 # 7/7
cp .env.example .env     # вписати свій MONGODB_URI
npm start                # http://localhost:3000/health

# Термінал 2 — Angular
cd lab_13/frontend
npm install
npm start                # http://localhost:4200/sensors
```

Під час `ng serve` Angular бере `environment.development.ts` з адресою `http://localhost:3000/api/sensors`.

---

## ☁️ Розгортання на Render

**Static Site `acoustic-watch-lab13`** (план Free):

| Параметр | Значення |
| --- | --- |
| Repository / Branch | `DROID2323/WEB_LAB` / `WEB_4KURS` |
| Root Directory | `lab_13/frontend` |
| Build Command | `npm ci --include=dev && npm run build` |
| Publish Directory | `dist/acoustic-watch/browser` |
| Redirects/Rewrites | `/*` → `/index.html`, Rewrite |

**Web Service `acoustic-guard-api`** (план Free, з лабораторної №12): до `CORS_ORIGIN` додано `https://acoustic-watch-lab13.onrender.com`, після чого сервіс перезапущено.

`package-lock.json` для обох частин створив workflow `lab13-ci.yml` у GitHub Actions. Він також проганяє `npm test` бекенду та production-збірку Angular.

---

## 🔍 Перевірка за методичкою

Перевірки виконано на розгорнутому сайті. Статуси запитів зчитано з XHR у браузері.

| # | Дія | Запит | Результат |
| :-: | --- | --- | --- |
| 1 | Відкрити `/sensors` | `GET /search` 200, `GET /statistics/summary` 200 | 30 сенсорів, картки статистики |
| 2 | Створити Demo-13 (Львів, active, 50%, 45 дБ, онлайн) | `POST /api/sensors` | запис у таблиці, всього 31, активних 16 |
| 3 | Перезавантажити сторінку | `GET` 200 ×2 | Demo-13 на місці |
| 4 | «Змінити» → заряд 15 → «Зберегти» | `PATCH /api/sensors/6b1baf3b80aad6ed3918b80a` 200 | той самий `_id`, «Заряд < 20%» 5 → 6 |
| 5 | Пошук `Demo-13` + статус active | `GET /search?search=Demo-13&status=active` 200 | 1 з 1 |
| 6 | Сортування за зарядом / шумом | `sort=batteryLevel` 200, `sort=noiseLevel` 200 | 99% … 12%; 94 дБ … 30 дБ |
| 7 | Неіснуюча назва | `GET /search?search=NoSuchSensor-999` 200 | 0 з 0, «Записів не знайдено.» |
| 8 | Заряд 101 | запиту немає | форма `ng-invalid`, кнопка вимкнена |
| 9 | Видалити: скасувати, потім підтвердити | 0 запитів; `DELETE` 204 | запис зник, статистика 30 / 15 / 10 / 5 |
| 10 | API недоступний → «Оновити» | status 0 ×2 → після відновлення 200 ×2 | «Немає відповіді API…», потім дані повернулися |
| + | Пряме відкриття `/sensors` | Rewrite `/*` → `/index.html` | сторінка відкривається після reload |
| + | CORS | origin Static Site | запити йдуть на HTTPS API, а не на localhost |

Примітки до перевірок:

- **Крок 9.** Відповіді на `confirm()` («Скасувати», потім «OK») підставлено програмно, щоб діалог не блокував браузер. Логіку компонента це не змінює.
- **Крок 10.** Справжній сервіс не зупиняли. Натомість на один клік запити спрямовано на закритий порт `:9`, щоб браузер отримав status 0, як від вимкненого сервера.
- **Тестові дані.** Тимчасовий запис Demo-13 видалено, у базі знову 30 документів.

---

## ✅ Відповідність вимогам лабораторної

| Вимога | Виконано |
| --- | :-: |
| Angular-клієнт з HttpClient, FormsModule, Router | ✅ |
| CRUD через інтерфейс (POST / PATCH / DELETE) | ✅ |
| Пошук, фільтр за статусом, сортування | ✅ |
| Dashboard зі статистикою всієї колекції | ✅ |
| Валідація форми, підтвердження видалення, повідомлення про помилки | ✅ |
| Дані зберігаються в MongoDB Atlas | ✅ |
| `package-lock.json` для обох частин у Git, `.env` не закомічено | ✅ |
| Backend на Render (Web Service), CORS для домену Angular | ✅ |
| Angular на Render (Static Site) + Rewrite для Router | ✅ |
| `report.md`, скриншоти без секретів | ✅ |

---

## Всі інші роботи: **👉 [https://droid2323.github.io/WEB_LAB/](https://droid2323.github.io/WEB_LAB/)**
