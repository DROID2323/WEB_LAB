import { Router } from 'express';
import sensors from '../data/sensors.js';

const router = Router();

// Лічильник ID: після видалення новий датчик не отримає вже виданий id
let nextId = Math.max(0, ...sensors.map((s) => s.id)) + 1;

// Перевірка тіла запиту для POST і PUT
function validSensor(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return false;
  }
  return (
    typeof data.name === 'string' &&
    data.name.trim() !== '' &&
    typeof data.district === 'string' &&
    data.district.trim() !== '' &&
    typeof data.noiseLevel === 'number' &&
    Number.isFinite(data.noiseLevel) &&
    data.noiseLevel >= 0 &&
    data.noiseLevel <= 120 &&
    (data.status === 'active' || data.status === 'inactive')
  );
}

// Параметр URL — рядок: перетворюємо на додатне ціле число
function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// GET /api/sensors — список з необов'язковими фільтрами ?status= та ?district=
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

// GET /api/sensors/stats — оголошено ДО /:id, щоб "stats" не вважався id
router.get('/stats', (req, res) => {
  const total = sensors.length;
  const active = sensors.filter((item) => item.status === 'active').length;
  const sum = sensors.reduce((acc, item) => acc + item.noiseLevel, 0);
  const averageNoiseLevel = total === 0 ? 0 : Math.round((sum / total) * 10) / 10;

  res.json({
    total,
    active,
    inactive: total - active,
    averageNoiseLevel
  });
});

// GET /api/sensors/:id — один датчик
router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Invalid sensor ID' });
  }
  const sensor = sensors.find((item) => item.id === id);
  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }
  res.json(sensor);
});

// POST /api/sensors — створення датчика
router.post('/', (req, res) => {
  if (!validSensor(req.body)) {
    return res.status(400).json({ message: 'Invalid sensor data' });
  }
  const { name, district, noiseLevel, status } = req.body;
  const sensor = {
    id: nextId++,
    name: name.trim(),
    district: district.trim(),
    noiseLevel,
    status
  };
  sensors.push(sensor);
  res.status(201).json(sensor);
});

// PUT /api/sensors/:id — повне оновлення (id не змінюється)
router.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Invalid sensor ID' });
  }
  const sensor = sensors.find((item) => item.id === id);
  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }
  if (!validSensor(req.body)) {
    return res.status(400).json({ message: 'Invalid sensor data' });
  }
  const { name, district, noiseLevel, status } = req.body;
  sensor.name = name.trim();
  sensor.district = district.trim();
  sensor.noiseLevel = noiseLevel;
  sensor.status = status;
  res.json(sensor);
});

// DELETE /api/sensors/:id — видалення, 204 без тіла
router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Invalid sensor ID' });
  }
  const index = sensors.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Sensor not found' });
  }
  sensors.splice(index, 1);
  res.status(204).send();
});

export default router;
