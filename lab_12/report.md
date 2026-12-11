# Лабораторна робота №12

## Операції CRUD та пошук даних з використанням агрегацій в MongoDB

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Дисципліна:** WEB-програмування

---

## 1. Мета роботи

Навчитися підключати MongoDB до Express, описувати дані схемою Mongoose, виконувати CRUD, фільтрувати та сортувати документи, повертати сторінки результатів, будувати aggregation pipelines, перевіряти API і розгортати сервер на Render.

## 2. Що було реалізовано

- у MongoDB Atlas створено безкоштовний кластер `Cluster0` (Free), користувача бази `acoustic_user`, доступ з будь-якої IP (`0.0.0.0/0`) для Render; база `acoustic_guard`, колекція `sensors`;
- проєкт `acoustic-watch-server` перенесено в папку `lab_12`: масив JavaScript замінено моделлю Mongoose;
- `src/config/database.js` підключається через `mongoose.connect()`, а `src/server.js` запускає HTTP-сервер лише після підключення;
- `src/models/sensor.model.js` — схема з валідацією (`required`, `enum`, `min/max`, `trim`), `timestamps` та індексами за `location`, `status`, `batteryLevel`;
- CRUD через Mongoose: `find`, `findById`, `create`, `findByIdAndUpdate` з `runValidators`, `findByIdAndDelete`; коди 200 / 201 / 204 / 400 / 404;
- `src/controllers/query.js` безпечно розбирає `req.query`: фільтри `status`, `location`, діапазони заряду й шуму, `isOnline`, пошук `$regex` з екрануванням, сортування та пагінація;
- aggregation pipelines: `summary`, `by-location`, `low-battery`, `top-noise`, а також самостійно `by-status` і `search` з `$facet`;
- seed: 30 навчальних документів (5 міст × 6 датчиків) додаються автоматично при старті, якщо колекція порожня (`SEED_ON_START=true`);
- секрети не потрапляють у Git: `.env` у `.gitignore`, у репозиторії лише `.env.example`; `MONGODB_URI` задано в Render → Environment;
- юніт-тести `npm test` (7/7) проганяються в GitHub Actions;
- сервер розгорнуто на Render.com (Web Service `acoustic-guard-api`, Root Directory `lab_12`, план Free).

**Публічний URL API:** https://acoustic-guard-api.onrender.com

## 3. Результат роботи

Перевірка 32 запитів на живому сервері (CRUD, фільтри, сортування, пагінація, агрегації, обробка помилок):

![Перевірка API](./screenshots/checks.png)

Документи колекції `sensors` у MongoDB Atlas (Data Explorer: 30 документів, 4 індекси):

![MongoDB Atlas — колекція sensors](./screenshots/atlas.jpg)

Успішний запуск на Render: `MongoDB connected: acoustic_guard`, `Seed inserted 30 demo sensors`, `Your service is live`:

![Render — логи деплою](./screenshots/render.jpg)

| Запит | Код | Результат |
| --- | :-: | --- |
| `GET /api/sensors?status=active&location=Львів` | 200 | 3 записи |
| `GET /api/sensors?page=2&limit=10` | 200 | 10 записів, `total=30`, `totalPages=3` |
| `GET /api/sensors/statistics/summary` | 200 | `{"total":30,"active":15,"inactive":10,"lowBattery":5,"avgBattery":56.5,"avgNoise":62,"maxNoise":94}` |
| `GET /api/sensors/statistics/by-status` | 200 | `active 15, inactive 10, maintenance 5` |
| `GET /api/sensors/search?location=Львів&minNoise=40&page=1&limit=5` | 200 | 5 записів, `total=5` |
| `POST /api/sensors` → `PUT` → `DELETE` | 201 / 200 / 204 | тимчасовий датчик створено, оновлено й видалено |
| `GET /api/sensors/invalid` | 400 | `Invalid ObjectId` |
| `GET /api/sensors/000000000000000000000000` | 404 | `Not found` |

## 4. Висновок

У результаті виконання лабораторної роботи REST API переведено з масиву в пам'яті на базу MongoDB Atlas через Mongoose: дані тепер зберігаються між перезапусками сервера. Реалізовано CRUD з валідацією, безпечні фільтри, сортування та пагінацію, а статистику обчислює сама MongoDB за допомогою aggregation pipeline (`$match`, `$group`, `$project`, `$sort`, `$limit`, `$set`, `$facet`). Сервер розгорнуто на Render, рядок підключення передано через змінні середовища, а не через код.
