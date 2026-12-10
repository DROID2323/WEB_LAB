import express from 'express';
import sensors from './data/sensors.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Головний маршрут — перевірка, що сервер працює
app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running' });
});

// Усі датчики
app.get('/api/sensors', (req, res) => {
  res.json(sensors);
});

// ---- Самостійно реалізовані маршрути ----

// Тільки активні датчики
app.get('/api/sensors/active', (req, res) => {
  res.json(sensors.filter((item) => item.status === 'active'));
});

// Датчики з рівнем шуму вище за поріг: /api/sensors/loud/70
app.get('/api/sensors/loud/:level', (req, res) => {
  const level = Number(req.params.level);
  if (Number.isNaN(level)) {
    return res.status(400).json({ message: 'Level must be a number' });
  }
  res.json(sensors.filter((item) => item.noiseLevel > level));
});

// Датчики певного району: /api/districts/Сихівський/sensors
app.get('/api/districts/:district/sensors', (req, res) => {
  const district = req.params.district.toLowerCase();
  const result = sensors.filter((item) => item.district.toLowerCase() === district);
  if (result.length === 0) {
    return res.status(404).json({ message: 'District not found' });
  }
  res.json(result);
});

// Статистика: кількість датчиків, середній і максимальний шум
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

// ------------------------------------------

// Один датчик за id
app.get('/api/sensors/:id', (req, res) => {
  const sensorId = Number(req.params.id);
  const sensor = sensors.find((item) => item.id === sensorId);

  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  res.json(sensor);
});

// Невідомий маршрут
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Неочікувана помилка сервера
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
