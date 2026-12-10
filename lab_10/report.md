# Лабораторна робота №10

## Створення серверного застосунку на Node.js

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Дисципліна:** WEB-програмування

---

## 1. Мета роботи

Навчитися створювати простий серверний застосунок на Node.js та Express, запускати його локально, працювати з HTTP-маршрутами та JSON-відповідями і розгортати сервер у мережі Інтернет на Render.com.

## 2. Що було реалізовано

- створено Node.js-проєкт `acoustic-watch-server` (`npm init -y`), встановлено Express;
- налаштовано `package.json`: `"type": "module"`, скрипти `start` і `dev` (`node --watch`);
- створено `.gitignore` (`node_modules/`, `.env`);
- у `src/data/sensors.js` описано масив із 5 датчиків шуму;
- у `src/server.js` створено Express-сервер, порт береться з `process.env.PORT || 3000`;
- реалізовано маршрути з методички: `GET /`, `GET /api/sensors`, `GET /api/sensors/:id` (404 для невідомого `id`);
- самостійно реалізовано маршрути:
  - `GET /api/sensors/active` — активні датчики;
  - `GET /api/sensors/loud/:level` — датчики з шумом вище порогу (400 для нечислового значення);
  - `GET /api/districts/:district/sensors` — датчики району (404, якщо район не знайдено);
  - `GET /api/stats` — кількість датчиків, середній і максимальний рівень шуму;
- додано обробку невідомих маршрутів (404) та загальний обробник помилок (500);
- проєкт додано в папку `lab_10` репозиторію і розгорнуто на Render.com (план Free).

**Публічний URL API:** https://acoustic-watch-server-042d.onrender.com

## 3. Результат роботи

Відповідь сервера на запит `GET /api/sensors`:

![Відповідь API /api/sensors](./screenshots/api.jpg)

Успішне розгортання на Render.com (статус Live):

![Render: Deploy succeeded, Live](./screenshots/render.jpg)

Перевірка маршрутів за публічною адресою:

| Запит | Код | Результат |
| --- | :-: | --- |
| `GET /` | 200 | `{"message":"Acoustic Watch API is running"}` |
| `GET /api/sensors` | 200 | масив із 5 датчиків |
| `GET /api/sensors/1` | 200 | «Сенсор Центр» |
| `GET /api/sensors/999` | 404 | `{"message":"Sensor not found"}` |
| `GET /api/stats` | 200 | `{"total":5,"active":4,"averageNoise":66.4,"maxNoise":76}` |

## 4. Висновок

У результаті виконання лабораторної роботи було створено власний REST API на Node.js та Express з обробкою параметрів маршруту і HTTP-кодів 200/400/404/500. Закріплено роботу з npm-скриптами та змінними середовища, а сервер розгорнуто на Render.com і доступний через публічний URL.
