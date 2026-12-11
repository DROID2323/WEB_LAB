# 🔊 Акустична варта — MongoDB, CRUD, пошук та агрегації

> Лабораторна робота №12 з WEB-програмування: перехід REST API з масиву JavaScript на базу MongoDB Atlas через Mongoose. CRUD, фільтри, сортування, пагінація, aggregation pipelines для статистики та розгортання на Render.com.

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Рік:** 2026

---

## 🔗 Живий API

**👉 [https://acoustic-guard-api.onrender.com](https://acoustic-guard-api.onrender.com)**

| Перевірка | Посилання |
| --- | --- |
| Сервіс і список ендпоінтів | [/](https://acoustic-guard-api.onrender.com/) |
| Стан підключення до БД | [/health](https://acoustic-guard-api.onrender.com/health) |
| Усі датчики | [/api/sensors](https://acoustic-guard-api.onrender.com/api/sensors) |
| Активні датчики Львова | [/api/sensors?status=active&location=Львів](https://acoustic-guard-api.onrender.com/api/sensors?status=active&location=%D0%9B%D1%8C%D0%B2%D1%96%D0%B2) |
| Сторінка 2 по 10 | [/api/sensors?page=2&limit=10](https://acoustic-guard-api.onrender.com/api/sensors?page=2&limit=10) |
| Загальна статистика | [/statistics/summary](https://acoustic-guard-api.onrender.com/api/sensors/statistics/summary) |
| За містами | [/statistics/by-location](https://acoustic-guard-api.onrender.com/api/sensors/statistics/by-location) |
| За статусом | [/statistics/by-status](https://acoustic-guard-api.onrender.com/api/sensors/statistics/by-status) |
| Критичний заряд | [/statistics/low-battery](https://acoustic-guard-api.onrender.com/api/sensors/statistics/low-battery) |
| Найгучніші датчики | [/statistics/top-noise?limit=5](https://acoustic-guard-api.onrender.com/api/sensors/statistics/top-noise?limit=5) |
| Пошук через $facet | [/search?location=Львів&minNoise=40&page=1&limit=5](https://acoustic-guard-api.onrender.com/api/sensors/search?location=%D0%9B%D1%8C%D0%B2%D1%96%D0%B2&minNoise=40&page=1&limit=5) |

> ⏳ Сервіс на безкоштовному плані Render засинає після 15 хвилин без запитів. Перше відкриття після простою може тривати до хвилини.

---

## 📸 Скріншоти

<p align="center">
  <img src="screenshots/checks.png" alt="Результати 32 перевірок на живому API" width="900">
</p>

<p align="center">
  <img src="screenshots/atlas.jpg" alt="Документи колекції sensors у MongoDB Atlas" width="800">
</p>

<p align="center">
  <img src="screenshots/render.jpg" alt="Render: Deploy succeeded, MongoDB connected" width="700">
</p>

📄 Звіт: [report.md](./report.md)

---

## 📋 Про проєкт

У лабораторній №11 датчики жили в масиві JavaScript і зникали після перезапуску. Тепер дані зберігаються в **MongoDB Atlas** (база `acoustic_guard`, колекція `sensors`), а сервер працює з ними через модель **Mongoose**. REST-маршрути залишилися, до них додано пошук, пагінацію та аналітику, яку рахує сама MongoDB через aggregation pipeline.

```text
HTTP-клієнт (Angular — наступна робота) → REST API → Node.js / Express → Mongoose → MongoDB Atlas
```

**Технології:** Node.js 24 · Express 5 · Mongoose 9 · MongoDB Atlas (Free) · dotenv · cors · node:test · Render.com

---

## 🗂 Структура проєкту

```text
lab_12/
├── src/
│   ├── config/database.js               ← mongoose.connect() до acoustic_guard
│   ├── models/sensor.model.js           ← Schema + Model + 3 індекси
│   ├── controllers/
│   │   ├── sensor.controller.js         ← CRUD: list, get, create, update, remove
│   │   ├── query.js                     ← безпечний розбір req.query → filter/sort/page
│   │   └── statistics.controller.js     ← aggregation pipelines
│   ├── routes/sensor.routes.js          ← статичні маршрути перед /:id
│   ├── services/seed.js                 ← 30 демо-датчиків, якщо колекція порожня
│   ├── app.js                           ← Express, CORS, /health, обробка помилок
│   └── server.js                        ← старт HTTP лише після підключення до БД
├── scripts/seed.js                      ← npm run seed
├── data/sensors.json                    ← 30 документів: 5 міст × 6 датчиків
├── examples/aggregation.mongodb.js      ← приклади для MongoDB Playground
├── test/                                ← юніт-тести node:test (без БД)
├── requests.http                        ← готові запити для REST Client
├── .env.example                         ← зразок змінних (без секретів)
├── .gitignore                           ← .env не потрапляє в Git
├── package.json / package-lock.json
├── report.md
└── README.md
```

---

## 🧩 Що реалізовано

### 1. Підключення та модель

```js
await mongoose.connect(process.env.MONGODB_URI, {
  dbName: process.env.MONGODB_DB || 'acoustic_guard',
  serverSelectionTimeoutMS: 10000
});
```

Сервер викликає `app.listen()` тільки після успішного `connectDatabase()`. Якщо база недоступна, процес завершується з кодом 1 і не друкує URI в логи.

| Поле | Тип | Правила |
| --- | --- | --- |
| `name` | String | required, trim, ≤100 |
| `location` | String | required, trim, ≤100 (місто) |
| `district` | String | trim, ≤100 (район) |
| `status` | String | enum `active` / `inactive` / `maintenance`, default `active` |
| `batteryLevel` | Number | required, 0–100 % |
| `noiseLevel` | Number | required, 0–140 дБ |
| `isOnline` | Boolean | required, default `true` |
| `createdAt`, `updatedAt` | Date | `timestamps: true` |

Індекси: `{ location: 1 }`, `{ status: 1 }`, `{ batteryLevel: 1 }`. Замість числового `id` використовується `_id` (ObjectId, 24 hex-символи), а `toJSON: { virtuals: true }` додає рядкове `id`.

### 2. CRUD

| Метод | Шлях | Відповідь |
| :-: | --- | --- |
| GET | `/api/sensors` | 200, масив (або `data` + `pagination` при `page`/`limit`) |
| GET | `/api/sensors/:id` | 200 документ · 400 невалідний ObjectId · 404 не знайдено |
| POST | `/api/sensors` | 201 створено · 400 невалідні дані |
| PUT / PATCH | `/api/sensors/:id` | 200 оновлено через `$set` з `runValidators` |
| DELETE | `/api/sensors/:id` | 204 без тіла · 404 повторне видалення |

`bodyOf()` пропускає тільки відомі поля з правильними JSON-типами, тож передати `_id`, `createdAt` чи оператор MongoDB не можна. Діапазони й enum перевіряє схема.

### 3. Пошук, фільтри, сортування, пагінація

`parseQuery()` не передає `req.query` напряму в `find()`: дозволені лише 12 ключів, повторені параметри (масиви) відхиляються, числа перевіряються на межі, `isOnline` порівнюється з `'true'`/`'false'`, а `search` екранується перед `$regex`.

| Параметр | Фільтр MongoDB |
| --- | --- |
| `status`, `location` | `{ status: 'active' }`, `{ location: 'Львів' }` |
| `minBattery` / `maxBattery` | `{ batteryLevel: { $gte, $lte } }` |
| `minNoise` / `maxNoise` | `{ noiseLevel: { $gte, $lte } }` |
| `isOnline` | `{ isOnline: true }` |
| `search` | `{ $or: [{ name: /…/i }, { location: /…/i }] }` |
| `sort`, `order` | `{ [field]: 1 / -1, _id: 1 }` |
| `page`, `limit` | `skip((page-1)*limit).limit(limit)` + `countDocuments` |

### 4. Aggregation pipelines

| Ендпоінт | Етапи |
| --- | --- |
| `/statistics/summary` | `$group` (`_id: null`, `$sum`, `$cond`, `$avg`, `$max`) → `$project` |
| `/statistics/by-location` | `$group` за `location` (`$avg`, `$min`, `$max`) → `$project` → `$sort` |
| `/statistics/by-status` | `$group` за `status` → `$project { status: '$_id' }` → `$sort` |
| `/statistics/low-battery` | `$match { batteryLevel < 20 }` → `$sort` → `$set { isCritical }` → `$project` |
| `/statistics/top-noise` | `$sort { noiseLevel: -1 }` → `$limit` → `$project` |
| `/search` | `$match` → `$sort` → `$facet { data: [$skip, $limit, $project], count: [$count] }` |

```js
async function byStatus(req, res) {
  res.json(await Sensor.aggregate([
    { $group: { _id: '$status', total: { $sum: 1 } } },
    { $project: { _id: 0, status: '$_id', total: 1 } },
    { $sort: { status: 1 } }
  ]));
}
```

`$match` стоїть перед `$facet`, щоб індекс допомагав відфільтрувати вхідні документи.

### 5. Обробка помилок

| Код | Коли |
| :-: | --- |
| 200 / 201 / 204 | успішний GET·PUT·PATCH / POST / DELETE |
| 400 | невалідний ObjectId, тип, діапазон, query-параметр, JSON, `ValidationError` |
| 404 | документ або маршрут відсутній |
| 500 | непередбачена помилка (без URI, стеку й пароля у відповіді) |
| 503 | `/health`, якщо немає підключення до БД |

---

## 🔐 Змінні середовища

```env
PORT=3000
MONGODB_URI=mongodb+srv://USER:PASSWORD@HOST/acoustic_guard?retryWrites=true&w=majority
MONGODB_DB=acoustic_guard
SEED_ON_START=true
CORS_ORIGIN=http://localhost:4200
```

Справжній `.env` не публікується (`.gitignore`), у репозиторії лише `.env.example`. На Render `MONGODB_URI` задано у вкладці **Environment** сервісу.

---

## 🚀 Запуск локально

```bash
cd lab_12
cp .env.example .env        # вписати власний MONGODB_URI
npm install
npm run seed                # 30 демо-датчиків, якщо колекція порожня
npm start                   # MongoDB connected: acoustic_guard → HTTP port 3000
npm test                    # 7 юніт-тестів без підключення до БД
```

> 💡 **Windows / PowerShell:** якщо `npm` видає помилку про заборону запуску скриптів, використовуйте `npm.cmd`.

---

## ☁️ MongoDB Atlas і Render

| Atlas | Значення |
| --- | --- |
| Кластер | `Cluster0`, тариф **Free** |
| База / колекція | `acoustic_guard` / `sensors` |
| Network Access | `0.0.0.0/0` (Render не має фіксованої IP-адреси) |

| Render | Значення |
| --- | --- |
| Repository / Branch | `DROID2323/WEB_LAB` / `WEB_4KURS` |
| Root Directory | `lab_12` |
| Build / Start | `npm install` / `npm start` |
| Environment | `MONGODB_URI`, `MONGODB_DB=acoustic_guard`, `SEED_ON_START=true`, `CORS_ORIGIN=http://localhost:4200`, `NODE_VERSION=24.22.1` |
| Instance Type | Free |

Для лабораторної №12 створено окремий Web Service з коренем `lab_12`, щоб API лабораторних №10 і №11 залишилися робочими.

---

## 🔍 Перевірка на живому сервері

Усі запити виконано на живому сервері `https://acoustic-guard-api.onrender.com` після автоматичного seed (30 документів). Результати збігаються з еталонними значеннями методички.

| № | Запит | Код | Результат |
| :-: | --- | :-: | --- |
| 1 | `GET /health` | 200 | `database: connected` |
| 2 | `GET /api/sensors` | 200 | 30 записів |
| 3 | `?status=active` | 200 | 15 записів |
| 4 | `?location=Львів` | 200 | 6 записів |
| 5 | `?minBattery=20&maxBattery=80` | 200 | 15 записів |
| 6 | `?search=Sensor` | 200 | 30 записів |
| 7 | `?isOnline=true` | 200 | 15 записів |
| 8 | `?status=active&location=Львів` | 200 | 3 записи |
| 9 | `?sort=batteryLevel&order=asc` | 200 | від 12 до 99 |
| 10 | `?sort=noiseLevel&order=desc` | 200 | від 94 до 30 |
| 11 | `?page=2&limit=10` | 200 | 10 записів, `total=30`, `totalPages=3` |
| 12 | `/statistics/summary` | 200 | `total 30, active 15, inactive 10, lowBattery 5, avgBattery 56.5, avgNoise 62, maxNoise 94` |
| 13 | `/statistics/by-location` | 200 | 5 міст; Львів: `total 6, avgBattery 54.5, avgNoise 60, min 30, max 90` |
| 14 | `/statistics/by-status` | 200 | `active 15, inactive 10, maintenance 5` |
| 15 | `/statistics/low-battery` | 200 | 5 датчиків, перший `Sensor-001` (12 %) |
| 16 | `/statistics/top-noise?limit=5` | 200 | 5 датчиків, перший `Sensor-030`, Тернопіль, 94 |
| 17 | `/search?location=Львів&minNoise=40&page=1&limit=5` | 200 | 5 записів, `total=5`, `totalPages=1` |
| 18 | `POST` Demo-test | 201 | новий `_id`, `status=active`, `isOnline=true` |
| 19 | `GET /api/sensors/{id}` | 200 | Demo-test |
| 20 | `PUT {batteryLevel:75}` | 200 | `batteryLevel 75`, інші поля без змін |
| 21 | `PUT {noiseLevel:-1}` | 400 | ValidationError |
| 22 | `DELETE /api/sensors/{id}` | 204 | без тіла |
| 23 | повторний `DELETE` | 404 | `Not found` |
| 24 | `POST {batteryLevel:101}` | 400 | ValidationError |
| 25 | `POST {batteryLevel:"50"}` | 400 | `Invalid field: batteryLevel` |
| 26 | `GET /api/sensors/invalid` | 400 | `Invalid ObjectId` |
| 27 | `GET /api/sensors/000000000000000000000000` | 404 | `Not found` |
| 28 | `?page=0` | 400 | `page` |
| 29 | `/search?minBattery=90&maxBattery=10` | 400 | `minBattery > maxBattery` |
| 30 | `/statistics/top-noise?limit=101` | 400 | `limit` |
| 31 | `/search?search=not-existing-123456` | 200 | `data: []`, `total=0` |
| 32 | `GET /api/sensors` після тестів | 200 | 30 записів, навчальні дані не змінені |

Також у GitHub Actions (`.github/workflows/lab12-ci.yml`) на кожен push проганяються юніт-тести `npm test` (7/7) і генерується `package-lock.json`.

---

## ❓ Відповіді на контрольні питання

1. **Чому записи залишаються після перезапуску Node.js?** Дані зберігаються не в пам'яті процесу, а в окремому сервері MongoDB Atlas. Після перезапуску Node.js просто знову підключається до тієї самої бази й читає ті самі документи.
2. **Що відбудеться, якщо HTTP-сервер стартує до mongoose.connect()?** Сервер почне приймати запити, коли бази ще немає: запити або чекатимуть у буфері Mongoose і впадуть з тайм-аутом, або повернуть 500. Тому `app.listen()` викликається тільки після `await connectDatabase()`, а при помилці процес завершується з кодом 1.
3. **Чим Schema, Model та Document відрізняються у вашому коді?** `sensorSchema` описує поля та правила (типи, required, enum, min/max, індекси). `Sensor = mongoose.model('Sensor', sensorSchema)` — модель, через яку виконуються запити (`Sensor.find()`, `Sensor.create()`). Document — окремий датчик, який повертає `findById()` або `create()`.
4. **Чому старий числовий id більше не підходить до findById()?** `findById()` шукає за `_id` типу ObjectId (12 байтів, 24 hex-символи). Число `2` не є коректним ObjectId, тому дасть 400 (`Invalid ObjectId`), а не знайдений документ. Старі числові посилання треба замінити фактичними `_id`.
5. **Як перевірити, чи ObjectId коректний, але документа немає?** Спершу `mongoose.isObjectIdOrHexString(id)`: якщо формат хибний → 400. Якщо формат правильний, але `findById()` повертає `null` → 404 (`GET /api/sensors/000000000000000000000000`).
6. **Чим $match відрізняється від $group?** `$match` лише відбирає документи за умовою і передає далі ті самі документи. `$group` об'єднує документи за ключем у нові підсумкові документи (`total`, `avgNoise` тощо).
7. **Як $cond дає змогу підрахувати active та inactive?** У `$group` для кожного документа `$cond` повертає 1, якщо умова (`status == 'active'`) виконана, і 0 в іншому разі, а `$sum` складає ці одиниці. Так в одному проході рахуються кілька лічильників.
8. **Як $project змінює форму відповіді?** Він залишає, прибирає або перейменовує поля: `{ _id: 0, status: '$_id', total: 1 }` прибирає технічний `_id` і дає ключу групи зрозумілу назву.
9. **Чому порядок $sort та $limit має значення?** Етапи виконуються послідовно. `$sort` → `$limit: 5` дає 5 найгучніших датчиків, а `$limit: 5` → `$sort` відсортує 5 випадкових перших документів.
10. **Як $facet повертає сторінку і загальну кількість?** `$facet` запускає над тим самим відфільтрованим входом кілька гілок: `data` з `$skip`/`$limit`/`$project` повертає сторінку, `count` з `$count` — загальну кількість. Результат — один об'єкт, з якого беремо `data` і `count[0]?.total ?? 0`.
11. **Як відрізнити COLLSCAN від IXSCAN у explain()?** У `explain('executionStats')` етап `COLLSCAN` означає перегляд усієї колекції, а `IXSCAN` — пошук за індексом. Також порівнюють `totalDocsExamined` і `nReturned`: при IXSCAN вони близькі.
12. **Чому MONGODB_URI не можна публікувати та як передати його на Render?** URI містить логін і пароль користувача бази: з ним будь-хто зможе читати й змінювати дані. Він зберігається лише в `.env` (у `.gitignore`) і в Render → **Environment** як змінна `MONGODB_URI`; у Git є тільки `.env.example` з умовними значеннями.

---

## ✅ Відповідність вимогам лабораторної

| № | Вимога | Статус |
| :-: | --- | :-: |
| 1 | Проєкт `acoustic-watch-server` у папці `lab_12` | ✅ |
| 2 | MongoDB Atlas: Free-кластер, БД `acoustic_guard`, колекція `sensors` | ✅ |
| 3 | `.env.example` + `.gitignore`, секрети не потрапили в Git | ✅ |
| 4 | Підключення через Mongoose, сервер стартує після `connect()` | ✅ |
| 5 | Schema з валідацією, `timestamps`, індекси | ✅ |
| 6 | 30 демо-документів (seed) | ✅ |
| 7 | CRUD: 200 / 201 / 204 / 400 / 404 | ✅ |
| 8 | Фільтри, `$regex`-пошук, сортування, пагінація | ✅ |
| 9 | Aggregation: summary, by-location, low-battery, top-noise | ✅ |
| 10 | Самостійно: `by-status` і `search` з `$facet` | ✅ |
| 11 | Юніт-тести `npm test` (7/7) | ✅ |
| 12 | Render: Root Directory `lab_12`, змінні в Environment, Deploy Live | ✅ |
| 13 | Скріншоти відповідей API та документів у Atlas | ✅ |

---

## Всі інші роботи: **👉 [https://droid2323.github.io/WEB_LAB/](https://droid2323.github.io/WEB_LAB/)**

*Лабораторна робота №12 · WEB-програмування · КН-41 · 2026*
