# Лабораторна робота №11

## Створення REST API для бази

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Дисципліна:** WEB-програмування

---

## 1. Мета роботи

Розширити наявний Express-сервер: реалізувати створення, читання, повне оновлення та видалення датчиків, перевірку вхідних даних і коректні HTTP-відповіді. Навчитися перевіряти API через Postman або Thunder Client і оновлювати застосунок на Render.

## 2. Що було реалізовано

- продовжено проєкт `acoustic-watch-server` з лабораторної №10, масив `src/data/sensors.js` залишено без змін;
- створено `src/app.js`: Express, `express.json()`, головний маршрут, підключення роутера, обробник 404 та обробник помилок (зламаний JSON → 400 `Invalid JSON`, інше → 500);
- `src/server.js` тепер лише запускає сервер на `process.env.PORT || 3000` і `0.0.0.0`;
- створено `src/routes/sensors.routes.js` з `express.Router()`:
  - `GET /api/sensors` — 200;
  - `GET /api/sensors/:id` — 200 / 400 / 404;
  - `POST /api/sensors` — 201, ID видає сервер через `nextId`;
  - `PUT /api/sensors/:id` — 200, змінюються лише `name`, `district`, `noiseLevel`, `status`;
  - `DELETE /api/sensors/:id` — 204 без тіла;
- функція `validSensor()` перевіряє поля (непорожні рядки, `noiseLevel` — число 0–120, статус `active`/`inactive`), функція `parseId()` — додатний цілий ID;
- самостійне завдання:
  - фільтрація `GET /api/sensors?status=...&district=...` через `req.query` (один або обидва фільтри, без збігів — `[]` і 200);
  - `GET /api/sensors/stats` — `total`, `active`, `inactive`, `averageNoiseLevel` (через `filter()` і `reduce()`, 0 для порожнього масиву), маршрут оголошено перед `/:id`;
- код збережено в папці `lab_11` гілки `WEB_4KURS` і розгорнуто на Render.com (Web Service, Root Directory `lab_11`, план Free).

**Публічний URL API:** https://acoustic-watch-rest-api.onrender.com

## 3. Результат роботи

Перевірка всіх запитів з таблиці методички, а також фільтрів, статистики й обробки помилок на живому сервері (19 із 19 пройдено):

![Перевірка REST API](./screenshots/checks.png)

Успішне розгортання на Render.com (Deploy succeeded, Live):

![Render: Deploy succeeded, Live](./screenshots/render.jpg)

| Запит | Код | Результат |
| --- | :-: | --- |
| `POST /api/sensors` (правильні дані) | 201 | `{"id":6,"name":"Сенсор Парк",...}` |
| `PUT /api/sensors/6` | 200 | усі 4 поля оновлено, id = 6 |
| `DELETE /api/sensors/6` | 204 | тіло порожнє |
| `GET /api/sensors/6` після видалення | 404 | `{"message":"Sensor not found"}` |
| `POST` з `noiseLevel = "70"` | 400 | `{"message":"Invalid sensor data"}` |
| `GET /api/sensors/abc` | 400 | `{"message":"Invalid sensor ID"}` |
| `GET /api/sensors?status=inactive&district=Залізничний` | 200 | 1 датчик |
| `GET /api/sensors/stats` | 200 | `{"total":5,"active":4,"inactive":1,"averageNoiseLevel":66.4}` |

## 4. Висновок

У результаті виконання лабораторної роботи Express-сервер перетворено на повноцінний REST API з операціями CRUD, валідацією даних і правильними HTTP-кодами 200, 201, 204, 400 та 404. Закріплено роботу з `express.Router()`, `req.params`, `req.query` і `req.body`, порядком оголошення маршрутів, а також перевірку API та розгортання оновленого сервера на Render.com. Встановлено, що дані в пам'яті не зберігаються між перезапусками, тому наступним кроком є підключення MongoDB.
