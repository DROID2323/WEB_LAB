# 🔊 Акустична варта — REST API для датчиків (CRUD)

> Лабораторна робота №11 з WEB-програмування: розширення Express-сервера до повноцінного REST API зі створенням, читанням, оновленням і видаленням датчиків, валідацією вхідних даних, фільтрацією, статистикою та розгортанням на Render.com.

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Рік:** 2026

---

## 🔗 Живий API

**👉 [https://acoustic-watch-rest-api.onrender.com](https://acoustic-watch-rest-api.onrender.com)**

| Перевірка | Посилання |
| --- | --- |
| Головний маршрут | [/](https://acoustic-watch-rest-api.onrender.com/) |
| Усі датчики | [/api/sensors](https://acoustic-watch-rest-api.onrender.com/api/sensors) |
| Один датчик | [/api/sensors/1](https://acoustic-watch-rest-api.onrender.com/api/sensors/1) |
| Фільтр за статусом | [/api/sensors?status=active](https://acoustic-watch-rest-api.onrender.com/api/sensors?status=active) |
| Фільтр за районом | [/api/sensors?district=Галицький](https://acoustic-watch-rest-api.onrender.com/api/sensors?district=%D0%93%D0%B0%D0%BB%D0%B8%D1%86%D1%8C%D0%BA%D0%B8%D0%B9) |
| Статистика | [/api/sensors/stats](https://acoustic-watch-rest-api.onrender.com/api/sensors/stats) |
| Некоректний ID (400) | [/api/sensors/abc](https://acoustic-watch-rest-api.onrender.com/api/sensors/abc) |
| Неіснуючий датчик (404) | [/api/sensors/999](https://acoustic-watch-rest-api.onrender.com/api/sensors/999) |

> ⏳ Сервіс на безкоштовному плані Render засинає після 15 хвилин без запитів. Перше відкриття після простою може тривати до хвилини. POST, PUT і DELETE перевіряються через Postman або Thunder Client.

---

## 📸 Скріншоти

<p align="center">
  <img src="screenshots/checks.png" alt="Результати перевірки всіх запитів на живому API" width="900">
</p>

<p align="center">
  <img src="screenshots/render.jpg" alt="Render: Deploy succeeded, Live" width="700">
</p>

📄 Звіт: [report.md](./report.md)

---

## 📋 Про проєкт

Продовження лабораторної №10. Сервер, який раніше лише віддавав дані, тепер дозволяє ними керувати: створювати, читати, повністю оновлювати й видаляти датчики (CRUD). Код розділено на модулі: `app.js` налаштовує Express, `server.js` лише запускає порт, а всі маршрути датчиків зібрано в `routes/sensors.routes.js` через `express.Router()`.

**Потік даних:**

```text
Postman / клієнт → HTTP-метод + /api/sensors → express.json() → sensorsRouter → валідація → масив sensors → JSON + HTTP-код
```

**Технології:** Node.js · Express 5 · express.Router · ES Modules · Postman / Thunder Client · Render.com

---

## 🗂 Структура проєкту

```text
lab_11/
├── src/
│   ├── data/
│   │   └── sensors.js            ← масив із 5 датчиків (без змін з лаб. №10)
│   ├── routes/
│   │   └── sensors.routes.js     ← новий: CRUD-маршрути, валідація, фільтри, /stats
│   ├── app.js                    ← новий: створення та налаштування Express
│   └── server.js                 ← змінено: тільки запуск HTTP-сервера
├── screenshots/
├── .gitignore
├── package.json
├── package-lock.json
├── report.md
└── README.md
```

Розділення `app.js` / `server.js` дозволить у наступних роботах тестувати застосунок через Supertest без запуску справжнього порту.

---

## 🧩 Що реалізовано

### 1. CRUD-маршрути

| CRUD | Метод | Шлях | Успіх | Помилки |
| --- | :-: | --- | :-: | --- |
| Read | GET | `/api/sensors` | 200 | — |
| Read | GET | `/api/sensors/:id` | 200 | 400 некоректний ID, 404 не знайдено |
| Create | POST | `/api/sensors` | 201 | 400 некоректні дані / JSON |
| Update | PUT | `/api/sensors/:id` | 200 | 400, 404 |
| Delete | DELETE | `/api/sensors/:id` | 204 | 400, 404 |

### 2. `src/app.js`

```js
const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running' });
});

app.use('/api/sensors', sensorsRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (err.status === 400 && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});
```

Обробник 404 стоїть після всіх маршрутів, а обробник помилок із чотирма параметрами — останнім. Синтаксично зламаний JSON повертає 400, а не 500.

### 3. Валідація та ID

```js
function validSensor(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  return typeof data.name === 'string' && data.name.trim() !== '' &&
    typeof data.district === 'string' && data.district.trim() !== '' &&
    typeof data.noiseLevel === 'number' && Number.isFinite(data.noiseLevel) &&
    data.noiseLevel >= 0 && data.noiseLevel <= 120 &&
    (data.status === 'active' || data.status === 'inactive');
}

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

let nextId = Math.max(0, ...sensors.map((s) => s.id)) + 1;
```

- `name`, `district` — непорожні рядки; `noiseLevel` — число від 0 до 120 (рядок `"70"` не приймається); `status` — тільки `active` або `inactive`.
- `parseId()` перетворює рядок із URL на додатне ціле число; `abc` → 400 `Invalid sensor ID`.
- `nextId` гарантує, що після видалення датчика новий не отримає вже виданий ID.
- PUT змінює тільки `name`, `district`, `noiseLevel`, `status` — `id` залишається незмінним.

### 4. Самостійне завдання

**Фільтрація** — `GET /api/sensors` читає `req.query`. Можна передати один фільтр або обидва одночасно; без збігів повертається `[]` з кодом 200. Район порівнюється без урахування регістру.

```js
router.get('/', (req, res) => {
  const { status, district } = req.query;
  let result = sensors;

  if (typeof status === 'string' && status !== '') {
    result = result.filter((item) => item.status === status);
  }
  if (typeof district === 'string' && district !== '') {
    const wanted = district.toLowerCase();
    result = result.filter((item) => item.district.toLowerCase() === wanted);
  }

  res.json(result);
});
```

**Статистика** — `GET /api/sensors/stats` оголошено **до** `/:id`, інакше слово `stats` сприймалося б як ID і давало 400. Для порожнього масиву середнє дорівнює 0, а не `NaN`.

```js
router.get('/stats', (req, res) => {
  const total = sensors.length;
  const active = sensors.filter((item) => item.status === 'active').length;
  const sum = sensors.reduce((acc, item) => acc + item.noiseLevel, 0);
  const averageNoiseLevel = total === 0 ? 0 : Math.round((sum / total) * 10) / 10;

  res.json({ total, active, inactive: total - active, averageNoiseLevel });
});
```

```json
{ "total": 5, "active": 4, "inactive": 1, "averageNoiseLevel": 66.4 }
```

---

## 🚀 Запуск локально

```bash
cd lab_11
npm install
npm run dev
```

У терміналі з'явиться `Server is running on port 3000`. Приклад POST-запиту в Postman (Body → raw → JSON):

```http
POST http://localhost:3000/api/sensors
Content-Type: application/json

{
  "name": "Сенсор Парк",
  "district": "Галицький",
  "noiseLevel": 54,
  "status": "active"
}
```

> 💡 **Windows / PowerShell:** якщо `npm` видає помилку про заборону запуску скриптів, використовуйте `npm.cmd install` та `npm.cmd run dev`.

---

## ☁️ Розгортання на Render.com

| Поле Render | Значення |
| --- | --- |
| Service type | Web Service |
| Repository | `DROID2323/WEB_LAB` |
| Branch | `WEB_4KURS` |
| Root Directory | `lab_11` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

Для лабораторної №11 створено окремий Web Service з коренем `lab_11`, щоб API лабораторної №10 (`lab_10`) залишився робочим і доступним для перевірки.

> ⚠️ Дані зберігаються тільки в пам'яті процесу Node.js. Після перезапуску, нового деплою або засинання сервісу масив знову завантажується з `sensors.js`, і зміни через POST/PUT/DELETE зникають. Постійне сховище буде реалізовано через MongoDB у наступній роботі.

---

## 🔍 Таблиця перевірок

Усі запити виконано на живому сервері `https://acoustic-watch-rest-api.onrender.com` (скріншот вище).

| № | Запит / умова | Очікуваний код | Результат |
| :-: | --- | :-: | :-: |
| 1 | `GET /api/sensors` | 200 | ✅ масив із 5 датчиків |
| 2 | `GET /api/sensors/1` | 200 | ✅ id = 1 |
| 3 | `POST`: усі поля правильні | 201 | ✅ сервер видав id = 6 |
| 4 | `GET /api/sensors/6` | 200 | ✅ дані збігаються |
| 5 | `PUT /api/sensors/6`: усі поля правильні | 200 | ✅ змінено всі 4 поля |
| 6 | `DELETE /api/sensors/6` | 204 | ✅ тіло порожнє |
| 7 | `GET /api/sensors/6` після видалення | 404 | ✅ Sensor not found |
| 8 | `POST`: порожнє `name` | 400 | ✅ Invalid sensor data |
| 9 | `POST`: `noiseLevel = "70"` | 400 | ✅ Invalid sensor data |
| 10 | `PUT`: `status = unknown` | 400 | ✅ Invalid sensor data |
| 11 | `GET /api/sensors/abc` | 400 | ✅ Invalid sensor ID |
| 12 | `GET /api/sensors/999` | 404 | ✅ Sensor not found |
| 13 | `POST`: `noiseLevel = 150` | 400 | ✅ Invalid sensor data |
| 14 | `POST`: зламаний JSON | 400 | ✅ Invalid JSON |
| 15 | `GET /api/sensors?status=active` | 200 | ✅ 4 датчики |
| 16 | `GET /api/sensors?district=Галицький` | 200 | ✅ 1 датчик |
| 17 | `GET /api/sensors?status=inactive&district=Залізничний` | 200 | ✅ 1 датчик |
| 18 | `GET /api/sensors/stats` | 200 | ✅ total 5, active 4, inactive 1, 66.4 |
| 19 | `GET /nothing` | 404 | ✅ Route not found |

---

## ❓ Відповіді на контрольні питання

1. **Чим відрізняються POST і PUT для датчиків?** POST надсилається на колекцію `/api/sensors` і створює новий датчик, ID якому видає сервер. PUT надсилається на конкретний `/api/sensors/:id` і повністю замінює всі змінювані поля вже наявного датчика, ID не змінюється.
2. **Чому після створення датчика повертаємо 201, а не 200?** 201 Created точно повідомляє клієнту, що на сервері з'явився новий ресурс, а не просто виконано запит. У тілі відповіді повертається створений датчик разом із його новим ID.
3. **Коли сервер має повернути 204 і чому не потрібний JSON?** Після успішного DELETE. Датчика вже немає, тому повертати нічого; код 204 сам по собі означає «успішно, без вмісту».
4. **Яку роль виконує express.json() для POST-запиту?** Це middleware, яке читає тіло запиту з `Content-Type: application/json`, розбирає JSON і кладе об'єкт у `req.body`. Без нього `req.body` був би `undefined`.
5. **Чим відрізняються req.params, req.query та req.body?** `req.params` — частини шляху (`id` з `/api/sensors/2`); `req.query` — параметри після `?` (`?status=active`); `req.body` — дані з тіла POST/PUT-запиту.
6. **Чому req.params.id потрібно перевіряти й перетворювати на число?** Параметри URL завжди рядки, а `id` у масиві — числа, тому `"2" === 2` дає `false`. Перевірка також відсікає `abc`, `-1`, `1.5` і повертає 400 замість пошуку з некоректним значенням.
7. **Що станеться, якщо клієнт надішле noiseLevel у лапках?** `"70"` — рядок, а не число, тому `validSensor()` не пропустить дані і сервер поверне 400 `Invalid sensor data`.
8. **Чому сервер сам генерує ID?** Тільки сервер знає, які ID уже зайняті. Якби ID задавав клієнт, можливі дублікати або перезапис чужого датчика; лічильник `nextId` гарантує унікальність навіть після видалень.
9. **Чому маршрут /stats треба оголосити раніше за /:id?** Express перевіряє маршрути по черзі. Якщо `/:id` стоїть першим, запит `/stats` збігається з ним як `id = "stats"`, `parseId` повертає `null` і клієнт отримує 400.
10. **Що відбудеться з доданим датчиком після перезапуску Render?** Він зникне: масив живе лише в пам'яті процесу, і після перезапуску, нового деплою або пробудження сервісу знову завантажується з `sensors.js` (5 початкових датчиків).
11. **Чому Angular має звертатися до API, а не до масиву sensors.js?** Фронтенд працює в браузері користувача і не має доступу до файлів сервера. Через API всі клієнти бачать спільні актуальні дані, а сервер контролює їх перевірку.
12. **Які зміни будуть потрібні, щоб зберігати датчики постійно?** Підключити базу даних (MongoDB), замінити роботу з масивом на запити до колекції (`find`, `insertOne`, `updateOne`, `deleteOne`), а рядок підключення зберігати у змінній середовища на Render.

---

## ✅ Відповідність вимогам лабораторної

| № | Вимога | Статус |
| :-: | --- | :-: |
| 1 | Продовжено проєкт `acoustic-watch-server` з лабораторної №10 | ✅ |
| 2 | Створено `src/app.js` (Express, `express.json()`, 404, обробник помилок) | ✅ |
| 3 | `src/server.js` лише запускає сервер на `process.env.PORT \|\| 3000` | ✅ |
| 4 | Маршрути винесено в `src/routes/sensors.routes.js` через `express.Router()` | ✅ |
| 5 | Реалізовано GET, GET /:id, POST (201), PUT (200), DELETE (204) | ✅ |
| 6 | Валідація даних (`validSensor`) та ID (`parseId`), коди 400/404 | ✅ |
| 7 | Зламаний JSON повертає 400 `Invalid JSON` | ✅ |
| 8 | Фільтрація `?status=` і `?district=`, також обидва фільтри разом | ✅ |
| 9 | `GET /api/sensors/stats` оголошено перед `/:id`, середнє 0 для порожнього масиву | ✅ |
| 10 | Пройдено всі 12 перевірок з таблиці методички | ✅ |
| 11 | Код у папці `lab_11` гілки `WEB_4KURS` | ✅ |
| 12 | Сервіс розгорнуто на Render (Free) і перевірено за публічним URL | ✅ |

---

## Всі інші роботи: **👉 [https://droid2323.github.io/WEB_LAB/](https://droid2323.github.io/WEB_LAB/)**

*Лабораторна робота №11 · WEB-програмування · КН-41 · 2026*
