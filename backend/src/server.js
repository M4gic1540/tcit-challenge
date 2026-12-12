const config = require('./config');
const pool = require('./db/pool');
const migrate = require('./db/migrate');
const { createApp } = require('./app');
const { createPostsRepository } = require('./posts/posts.repository');

async function start() {
  await migrate(pool);
  const app = createApp({
    postsRepository: createPostsRepository(pool),
    corsOrigin: config.corsOrigin,
    trustProxy: config.trustProxy,
    rateLimitMax: config.rateLimitMax,
  });
  const server = app.listen(config.port, () => {
    console.log(`API escuchando en http://localhost:${config.port}`);
  });

  const shutdown = () => {
    server.close(() => pool.end().then(() => process.exit(0)));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('No se pudo iniciar la API:', err.message);
  process.exit(1);
});
