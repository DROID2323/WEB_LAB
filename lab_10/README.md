# Лабораторна робота 10 — Acoustic Watch API (Node.js + Express)

## Запуск локально

```
npm install
npm run dev
```

Відкрити: http://localhost:3000

## Маршрути

| Метод | Маршрут | Результат |
|---|---|---|
| GET | `/` | Повідомлення, що сервер працює |
| GET | `/api/sensors` | Усі датчики |
| GET | `/api/sensors/:id` | Один датчик; 404, якщо не знайдено |
| GET | `/api/sensors/active` | Тільки активні датчики *(самостійний)* |
| GET | `/api/sensors/loud/:level` | Датчики з шумом вище `level` дБ; 400, якщо не число *(самостійний)* |
| GET | `/api/districts/:district/sensors` | Датчики району; 404, якщо район не знайдено *(самостійний)* |
| GET | `/api/stats` | Кількість датчиків, активні, середній і максимальний шум *(самостійний)* |
| будь-який інший | — | 404 `Route not found` |

## Перевірка (результати локального тесту)

- `GET /` → 200 `{"message":"Acoustic Watch API is running"}`
- `GET /api/sensors` → 200, масив із 5 датчиків
- `GET /api/sensors/1` → 200, «Сенсор Центр»
- `GET /api/sensors/999` → 404 `{"message":"Sensor not found"}`
- `GET /api/sensors/active` → 200, 4 датчики
- `GET /api/sensors/loud/70` → 200, датчики id 1 і 4
- `GET /api/districts/Сихівський/sensors` → 200, датчики id 2 і 5
- `GET /api/stats` → 200 `{"total":5,"active":4,"averageNoise":66.4,"maxNoise":76}`

## Відповіді на контрольні питання

1. **Для чого Node.js?** Він дає змогу виконувати JavaScript поза браузером, тобто запустити JS-код як серверну програму, що приймає HTTP-запити й відповідає на них.
2. **Що спрощує Express?** Замість ручного розбору `req.url` і `req.method` у `http.createServer` маршрути описуються коротко (`app.get('/шлях', обробник)`). Express також сам формує JSON-відповіді (`res.json`), ставить статус-коди (`res.status`) і дає готові `req.params`.
3. **Що таке маршрут?** Це правило, на яке звернення реагує сервер. Описується двома частинами: **HTTP-методом** (GET, POST…) і **шляхом** (`/api/sensors`).
4. **Для чого package.json?** Він описує проєкт: назву, версію, тип модулів (`"type": "module"`), npm-скрипти і залежності. За ним `npm install` відновлює всі пакети.
5. **npm start і npm run dev:** `npm start` запускає сервер один раз (`node src/server.js`), цю команду використовує Render. `npm run dev` запускає з `--watch`: Node стежить за файлами й перезапускає сервер після кожної зміни, що зручно під час розробки.
6. **Що означає 404 у /api/sensors/:id?** Датчика з таким id немає в масиві, тобто запитаний ресурс не знайдено.
7. **Навіщо process.env.PORT?** Хостинг (Render) сам призначає порт і передає його через змінну середовища PORT. Якщо жорстко записати 3000, сервер на хостингу може не прийняти з'єднання. Число 3000 лишається запасним значенням для локального запуску.
8. **localhost і URL на Render:** `localhost` — це твій комп'ютер, адреса доступна тільки на ньому. URL на Render (`https://….onrender.com`) публічний, його можна відкрити з будь-якого пристрою через Інтернет.
9. **Що відбувається після git push у main з Auto-Deploy?** Render помічає новий коміт, автоматично виконує Build Command (`npm install`), потім Start Command (`npm start`) і замінює стару версію сервісу новою.

## Розгортання

1. Сервер лежить у підпапці `lab_10` репозиторію `WEB_LAB` (гілка `WEB_4KURS`).
2. Render.com → New → Web Service → репозиторій `WEB_LAB`.
3. Налаштування:
   - Name: `acoustic-watch-server`
   - Branch: `WEB_4KURS`
   - Runtime: Node
   - **Root Directory: `lab_10`** (бо сервер у підпапці)
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free
4. Create Web Service → дочекатися «Live» → перевірити `/`, `/api/sensors`, `/api/sensors/1` за публічним URL.
