import express from 'express';
import sensorsRouter from './routes/sensors.routes.js';

const app = express();

app.use(express.json());

// Головний маршрут — перевірка, що сервер працює
app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running' });
});

// Усі маршрути датчиків починаються з /api/sensors
app.use('/api/sensors', sensorsRouter);

// Невідомий маршрут
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Обробник помилок: некоректний JSON → 400, решта → 500
app.use((err, req, res, next) => {
  if (err.status === 400 && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
