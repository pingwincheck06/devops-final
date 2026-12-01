const express = require('express');
const client = require('prom-client');

const app = express();
const port = process.env.PORT || 3000;

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

app.use((req, res, next) => {
  res.on('finish', () => {
    const routePath = req.route ? req.route.path : req.path;
    httpRequestsTotal.inc({
      method: req.method,
      route: routePath,
      status_code: String(res.statusCode),
    });
  });
  next();
});

app.get('/', (req, res) => {
  res.type('text/plain').send('DevOps Final Project');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app;
