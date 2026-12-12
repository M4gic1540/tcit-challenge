require('dotenv').config();

const config = {
  port: Number(process.env.PORT) || 3001,
  databaseUrl:
    process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/tcit_posts',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 100,
};

module.exports = config;
