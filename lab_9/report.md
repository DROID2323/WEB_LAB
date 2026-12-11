# Лабораторна робота №9

## Створення простого Angular-застосунку («Todo list»)

**Студент:** Гошовський Дмитро | **Група:** КН-41 | **Дисципліна:** WEB-програмування

---

## 1. Мета роботи

Навчитися створювати простий Angular-застосунок, працювати з компонентом і шаблоном, відображати список даних, обробляти натискання кнопок, виконувати production build та публікувати готовий застосунок через GitHub Pages.

## 2. Що було реалізовано

- встановлено Angular CLI і створено standalone-проєкт `acoustic-watch` (`ng new acoustic-watch --routing=false --style=css --skip-tests`);
- описано модель `interface Sensor` (`src/app/sensor.ts`);
- у компоненті `App` створено масив із 3 датчиків і методи `addSensor()`, `deleteSensor()`, `toggleStatus()`;
- у шаблоні список виводиться через `@for (...; track sensor.id)` з блоком `@empty`, форма використовує `[(ngModel)]`, кнопки — `(click)`;
- неактивні датчики виділено класом `[class.inactive]` (блідий сірий фон);
- виконано `ng build`, production-версію перевірено через `npx http-server dist/acoustic-watch/browser`;
- проєкт додано в папку `lab_9` репозиторію, збірка `dist` опублікована на GitHub Pages.

Результат `ng version`:

```text
Angular CLI       : 22.3.1
Angular           : 22.3.3
Node.js           : 22.23.5
Package Manager   : npm 10.9.9
```

**Сайт:** https://droid2323.github.io/WEB_LAB/lab_9/dist/acoustic-watch/browser/

## 3. Результат роботи

Production-версія застосунку:

![Production-версія застосунку](./screenshots/app.jpg)

Папка `dist/acoustic-watch/browser` після `ng build`:

![Папка dist](./screenshots/dist.jpg)

Файл `dist/acoustic-watch/browser/index.html`:

![index.html у dist](./screenshots/index-html.jpg)

## 4. Висновок

У результаті виконання лабораторної роботи було створено Angular-застосунок зі списком датчиків, у якому можна додавати, видаляти датчики та змінювати їх статус. Закріплено роботу з компонентами, шаблонним синтаксисом `@for`, `(click)` і `[(ngModel)]`, а також різницю між `ng serve` і `ng build` та публікацію збірки на GitHub Pages.
