const request = require('supertest');
const { createApp } = require('../src/app');

const postsRepository = { findAll: async () => [] };

describe('seguridad de la API', () => {
  it('envía cabeceras de seguridad y oculta Express', async () => {
    const res = await request(createApp({ postsRepository })).get('/api/posts');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers).not.toHaveProperty('x-powered-by');
  });

  it('responde 429 en JSON al superar el límite de peticiones', async () => {
    const app = createApp({ postsRepository, rateLimitMax: 2 });
    await request(app).get('/api/posts');
    await request(app).get('/api/posts');

    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(429);
    expect(res.body.error).toMatch('Demasiadas peticiones');
  });
});
