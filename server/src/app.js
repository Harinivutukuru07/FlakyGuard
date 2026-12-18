import express from 'express';
import cors from 'cors';
import runRoutes from './routes/runRoutes.js';
import testRoutes from './routes/testRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/runs', runRoutes);
  app.use('/api/tests', testRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
