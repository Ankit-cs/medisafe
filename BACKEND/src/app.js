import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import swaggerUi from 'swagger-ui-express';

// Import routes
import authRoutes from './routes/authRoutes.js';
import medicineRoutes from './routes/medicineRoutes.js';

// Import middleware
import { errorHandler } from './middleware/errors.js';

// Import OpenAPI specification
import openApi from './openapi.js';

// React production build directory
const dist = fileURLToPath(
  new URL('../../client/dist/', import.meta.url)
);

export function createApp() {
  const app = express();

  // Security configuration
  app.disable('x-powered-by');

  // Middleware
  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173'
    })
  );

  app.use(express.json({ limit: '16kb' }));

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok'
    });
  });

  // OpenAPI JSON documentation
  app.get('/api/openapi.json', (_req, res) => {
    res.status(200).json(openApi);
  });

  // Swagger UI documentation
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openApi, {
      customSiteTitle: 'MediSafe API Documentation',
      swaggerOptions: {
        persistAuthorization: false,
        validatorUrl: null
      }
    })
  );

  // Authentication routes
  app.use('/api/auth', authRoutes);

  // Medicine routes
  app.use('/api/medicines', medicineRoutes);

  // API endpoint not found
  app.use('/api', (_req, res) => {
    res.status(404).json({
      message: 'API endpoint not found.'
    });
  });

  // Serve React frontend in production
  if (existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist));

    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  // Page not found
  app.use((_req, res) => {
    res.status(404).json({
      message: 'Page not found.'
    });
  });

  // Global error-handling middleware
  app.use(errorHandler);

  return app;
}