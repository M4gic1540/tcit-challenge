/**
 * Pruebas de integración de la API contra PostgreSQL real.
 * Requieren TEST_DATABASE_URL apuntando a una base de pruebas (se vacía la tabla).
 */
const request = require('supertest');
const { Pool } = require('pg');
const migrate = require('../src/db/migrate');
const { createApp } = require('../src/app');
const { createPostsRepository } = require('../src/posts/posts.repository');

const testDbUrl = process.env.TEST_DATABASE_URL;
const describeIfDb = testDbUrl ? describe : describe.skip;

describeIfDb('API /api/posts (PostgreSQL)', () => {
  let pool;
  let app;

  beforeAll(async () => {
    pool = new Pool({ connectionString: testDbUrl });
    await migrate(pool);
    app = createApp({ postsRepository: createPostsRepository(pool) });
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE posts RESTART IDENTITY');
  });

  afterAll(async () => {
    await pool.end();
  });

  it('GET retorna una lista vacía al inicio', async () => {
    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('POST crea un post y lo retorna en camelCase', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ name: 'Post 1', description: 'Hola cómo están' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, name: 'Post 1', description: 'Hola cómo están' });
    expect(typeof res.body.createdAt).toBe('string');
    expect(res.body).not.toHaveProperty('created_at');
  });

  it('POST valida los datos de entrada', async () => {
    const res = await request(app).post('/api/posts').send({ name: '', description: '' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveLength(2);
  });

  it('POST responde 400 ante JSON mal formado', async () => {
    const res = await request(app)
      .post('/api/posts')
      .set('Content-Type', 'application/json')
      .send('{"name":');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('JSON inválido');
  });

  it('GET retorna todos los posts creados, en orden', async () => {
    await request(app).post('/api/posts').send({ name: 'A', description: 'uno' });
    await request(app).post('/api/posts').send({ name: 'B', description: 'dos' });

    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(200);
    expect(res.body.map((p) => p.name)).toEqual(['A', 'B']);
  });

  it('DELETE elimina el post y lo retorna', async () => {
    const created = await request(app).post('/api/posts').send({ name: 'A', description: 'uno' });

    const res = await request(app).delete(`/api/posts/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(created.body);

    const list = await request(app).get('/api/posts');
    expect(list.body).toEqual([]);
  });

  it('DELETE responde 404 si el post no existe y 400 si el id es inválido', async () => {
    expect((await request(app).delete('/api/posts/999')).status).toBe(404);
    expect((await request(app).delete('/api/posts/abc')).status).toBe(400);
  });

  it('rutas desconocidas responden 404 en JSON', async () => {
    const res = await request(app).get('/api/otra-cosa');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Recurso no encontrado' });
  });
});
