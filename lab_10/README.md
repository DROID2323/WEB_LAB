# 🔊 Акустична варта — серверний застосунок на Node.js

> Лабораторна робота №10 з WEB-програмування: створення REST API на Node.js та Express, локальний запуск через npm-скрипти та розгортання сервера на Render.com.

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Рік:** 2026

---

## 🔗 Живий API

**👉 [https://acoustic-watch-server-042d.onrender.com](https://acoustic-watch-server-042d.onrender.com)**

| Перевірка | Посилання |
| --- | --- |
| Головний маршрут | [/](https://acoustic-watch-server-042d.onrender.com/) |
| Усі датчики | [/api/sensors](https://acoustic-watch-server-042d.onrender.com/api/sensors) |
| Один датчик | [/api/sensors/1](https://acoustic-watch-server-042d.onrender.com/api/sensors/1) |
| Неіснуючий датчик (404) | [/api/sensors/999](https://acoustic-watch-server-042d.onrender.com/api/sensors/999) |
| Активні датчики | [/api/sensors/active](https://acoustic-watch-server-042d.onrender.com/api/sensors/active) |
| Шум понад 70 дБ | [/api/sensors/loud/70](https://acoustic-watch-server-042d.onrender.com/api/sensors/loud/70) |
| Датчики району | [/api/districts/Сихівський/sensors](https://acoustic-watch-server-042d.onrender.com/api/districts/Сихівський/sensors) |
| Статистика | [/api/stats](https://acoustic-watch-server-042d.onrender.com/api/stats) |

> ⏳ Сервіс на безкоштовному плані Render засинає після 15 хвилин без запитів. Перше відкриття після простою може тривати до хвилини.

---

## 📸 Скріншоти

<p align="center">
  <img src="screenshots/api.jpg" alt="Відповідь API /api/sensors" width="900">
</p>

<p align="center">
  <img src="screenshots/render.jpg" alt="Render: Deploy succeeded, Live" width="900">
</p>

📄 Звіт: [report.md](./report.md) · 🌐 Сторінка лаби: [droid2323.github.io/WEB_LAB/lab_10](https://droid2323.github.io/WEB_LAB/lab_10/)

---

## 📋 Про проєкт

Продовження проєкту «Акустична варта». У лабораторних №7–8 фронтенд отримував дані з MockAPI, тепер створено **власний сервер**. Express-застосунок приймає HTTP-запити і повертає дані датчиків у форматі JSON. Поки що джерелом даних є масив у `src/data/sensors.js`, у наступних роботах його замінить база даних MongoDB.

**Потік даних:**

```text
Браузер → GET /api/sensors → Node.js + Express → масив sensors → JSON-відповідь
```

**Технології:** Node.js · Express 5 · ES Modules · npm scripts · Git · Render.com

---

## 🗂 Структура проєкту

```text
lab_10/
├── src/
│   ├── data/
│   │   └── sensors.js        ← масив датчиків (тимчасова «база даних»)
│   └── server.js             ← Express-сервер і маршрути
├── screenshots/
│   ├── api.jpg               ← відповідь /api/sensors
│   └── render.jpg            ← успішний деплой на Render
├── index.html                ← сторінка лаби для GitHub Pages
├── report.md                 ← звіт
├── .gitignore                ← node_modules/ та .env не потрапляють у Git
├── package.json              ← "type": "module", скрипти start/dev, залежність express
└── package-lock.json         ← точні версії залежностей
```

---

## 🧩 Що реалізовано

### 1. Express-сервер

```js
import express from 'express';
import sensors from './data/sensors.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
```

Порт береться з `process.env.PORT`: на Render його задає платформа (10000), а локально використовується 3000.

### 2. Основні маршрути (з методички)

```js
app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running' });
});

app.get('/api/sensors', (req, res) => {
  res.json(sensors);
});

app.get('/api/sensors/:id', (req, res) => {
  const sensorId = Number(req.params.id);
  const sensor = sensors.find((item) => item.id === sensorId);

  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  res.json(sensor);
});
```

### 3. Самостійно реалізовані маршрути

| Маршрут | Що повертає | Обробка помилок |
| --- | --- | --- |
| `GET /api/sensors/active` | тільки датчики зі статусом `active` | — |
| `GET /api/sensors/loud/:level` | датчики з `noiseLevel` більшим за `level` | 400, якщо `level` не число |
| `GET /api/districts/:district/sensors` | датчики вказаного району (без урахування регістру) | 404 `District not found` |
| `GET /api/stats` | кількість датчиків, кількість активних, середній і максимальний шум | — |

```js
app.get('/api/stats', (req, res) => {
  const levels = sensors.map((item) => item.noiseLevel);
  const average = levels.reduce((sum, value) => sum + value, 0) / levels.length;
  res.json({
    total: sensors.length,
    active: sensors.filter((item) => item.status === 'active').length,
    averageNoise: Math.round(average * 10) / 10,
    maxNoise: Math.max(...levels)
  });
});
```

Маршрути `/api/sensors/active` і `/api/sensors/loud/:level` оголошені **до** `/api/sensors/:id`, інакше Express сприйняв би слово `active` як `id`.

### 4. Обробка помилок

| Код | Коли |
| :-: | --- |
| 200 | запит успішно виконано |
| 400 | некоректний параметр (`/api/sensors/loud/abc`) |
| 404 | датчик, район або маршрут не знайдено |
| 500 | неочікувана помилка на сервері (загальний обробник помилок) |

### 5. Дані датчиків

| id | name | district | noiseLevel | status |
| :-: | --- | --- | :-: | --- |
| 1 | Сенсор Центр | Галицький | 72 | active |
| 2 | Сенсор Сихів | Сихівський | 65 | active |
| 3 | Сенсор Левандівка | Залізничний | 58 | inactive |
| 4 | Сенсор Підзамче | Шевченківський | 76 | active |
| 5 | Сенсор Новий Львів | Сихівський | 61 | active |

---

## ⚙️ npm-скрипти (`package.json`)

```json
{
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch src/server.js"
  },
  "dependencies": {
    "express": "^5.3.0"
  }
}
```

| Команда | Призначення |
| --- | --- |
| `npm start` | звичайний запуск сервера, цю команду використовує Render |
| `npm run dev` | запуск під час розробки: `--watch` перезапускає сервер після змін у файлах |

---

## 🚀 Запуск локально

```bash
cd lab_10
npm install
npm run dev
```

У терміналі з'явиться `Server is running on port 3000`. Відкрити по черзі:

- http://localhost:3000
- http://localhost:3000/api/sensors
- http://localhost:3000/api/sensors/1

> 💡 **Windows / PowerShell:** якщо `npm` видає помилку про заборону запуску скриптів, використовуйте `npm.cmd install` та `npm.cmd run dev`.

---

## ☁️ Розгортання на Render.com

| Поле Render | Значення |
| --- | --- |
| Service type | Web Service |
| Repository | `DROID2323/WEB_LAB` |
| Branch | `WEB_4KURS` |
| Root Directory | `lab_10` |
| Language | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

Лог успішного деплою:

```text
==> Running build command 'npm install'...
added 65 packages, and audited 66 packages in 2s
found 0 vulnerabilities
==> Build successful 🎉
==> Running 'npm start'
Server is running on port 10000
==> Your service is live 🎉
==> Available at your primary URL https://acoustic-watch-server-042d.onrender.com
```

---

## 🔍 Як перевірити роботу

| Метод | URL | Очікуваний результат | Результат |
| :-: | --- | --- | :-: |
| GET | `/` | `{"message":"Acoustic Watch API is running"}` | ✅ 200 |
| GET | `/api/sensors` | масив із 5 датчиків | ✅ 200 |
| GET | `/api/sensors/1` | «Сенсор Центр» | ✅ 200 |
| GET | `/api/sensors/999` | `{"message":"Sensor not found"}` | ✅ 404 |
| GET | `/api/sensors/active` | 4 активні датчики | ✅ 200 |
| GET | `/api/sensors/loud/70` | датчики id 1 і 4 | ✅ 200 |
| GET | `/api/districts/Сихівський/sensors` | датчики id 2 і 5 | ✅ 200 |
| GET | `/api/stats` | `{"total":5,"active":4,"averageNoise":66.4,"maxNoise":76}` | ✅ 200 |

---

## ❓ Відповіді на контрольні питання

1. **Для чого Node.js потрібний у цій лабораторній роботі?** Node.js виконує JavaScript поза браузером, тому JS-код працює як серверна програма, яка приймає HTTP-запити й відповідає на них.
2. **Що спрощує Express у порівнянні зі створенням HTTP-сервера вручну?** Маршрути записуються одним рядком (`app.get(шлях, обробник)`) замість ручної перевірки `req.url` і `req.method`. Express також дає готові `req.params`, `res.json()` і `res.status()`.
3. **Що таке маршрут і з яких двох частин його зручно описувати?** Маршрут визначає, на який запит реагує сервер. Його описують HTTP-методом (`GET`) і шляхом (`/api/sensors`).
4. **Для чого потрібний package.json?** Він описує проєкт: назву, версію, тип модулів, npm-скрипти та залежності. За ним `npm install` відновлює всі пакети.
5. **Яка різниця між npm start та npm run dev у нашому проєкті?** `npm start` запускає сервер один раз (так робить Render). `npm run dev` запускає з `--watch` і перезапускає сервер після кожної зміни коду.
6. **Що означає HTTP-код 404 у маршруті /api/sensors/:id?** Датчика з таким `id` немає, тобто запитаний ресурс не знайдено.
7. **Навіщо використовувати process.env.PORT, а не тільки число 3000?** Хостинг сам призначає порт і передає його через змінну середовища `PORT`. Із жорстко заданим 3000 сервер на Render не отримував би запитів. 3000 лишається запасним значенням для локального запуску.
8. **Чим localhost відрізняється від URL сервера на Render?** `localhost` доступний тільки на власному комп'ютері. URL `*.onrender.com` публічний, його можна відкрити з будь-якого пристрою через Інтернет.
9. **Що відбувається після git push у гілку main, якщо на Render увімкнений Auto-Deploy?** Render бачить новий коміт, виконує Build Command (`npm install`), потім Start Command (`npm start`) і замінює стару версію сервісу новою.

---

## ✅ Відповідність вимогам лабораторної

| № | Вимога | Статус |
| :-: | --- | :-: |
| 1 | Створено Node.js-проєкт `acoustic-watch-server` (`npm init -y`) | ✅ |
| 2 | Є `package.json` і `package-lock.json` | ✅ |
| 3 | Встановлено Express (`npm install express`) | ✅ |
| 4 | Створено `.gitignore` з `node_modules/` та `.env` | ✅ |
| 5 | Структура `src/server.js` + `src/data/sensors.js` | ✅ |
| 6 | Додано `"type": "module"`, використовується тільки `import/export` | ✅ |
| 7 | Скрипти `start` і `dev` (`node --watch`) | ✅ |
| 8 | Порт береться з `process.env.PORT \|\| 3000` | ✅ |
| 9 | Маршрути `GET /`, `GET /api/sensors`, `GET /api/sensors/:id` | ✅ |
| 10 | Для невідомого `id` повертається 404 `Sensor not found` | ✅ |
| 11 | Самостійно реалізовані маршрути (4 шт.) | ✅ |
| 12 | Сервер запускається локально (`npm run dev`) | ✅ |
| 13 | Проєкт додано в підпапку `lab_10` наявного репозиторію | ✅ |
| 14 | Працює Render Web Service на плані Free | ✅ |
| 15 | Публічний URL API відповідає на всі маршрути | ✅ |

---

## Всі інші роботи: **👉 [https://droid2323.github.io/WEB_LAB/](https://droid2323.github.io/WEB_LAB/)**

*Лабораторна робота №10 · WEB-програмування · КН-41 · 2026*
