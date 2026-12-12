const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { createPostsRouter } = require('./posts/posts.routes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

/**
 * Construye la app de Express. Recibe sus dependencias para poder
 * probarla sin levantar el servidor.
 */
function createApp({ postsRepository, corsOrigin = '*', trustProxy = 0, rateLimitMax = 100 }) {
  const app = express();

  // Cantidad de proxies de confianza, para obtener la IP real del cliente
  app.set('trust proxy', trustProxy);

  app.use(helmet());
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      limit: rateLimitMax,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: 'Demasiadas peticiones, intenta nuevamente en un minuto' },
    })
  );
  app.use('/api/posts', createPostsRouter(postsRepository));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
