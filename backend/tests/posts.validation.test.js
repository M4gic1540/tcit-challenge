const { validateCreatePost, parsePostId } = require('../src/posts/posts.validation');
const { toPostDto } = require('../src/posts/posts.mapper');

describe('validateCreatePost', () => {
  it('normaliza espacios y retorna name y description', () => {
    expect(validateCreatePost({ name: '  Post 1 ', description: ' Hola ' })).toEqual({
      name: 'Post 1',
      description: 'Hola',
    });
  });

  it('rechaza campos vacíos o ausentes', () => {
    expect(() => validateCreatePost({ name: '   ', description: '' })).toThrow('Datos inválidos');
    expect(() => validateCreatePost(undefined)).toThrow('Datos inválidos');
  });

  it('rechaza textos demasiado largos', () => {
    expect(() => validateCreatePost({ name: 'a'.repeat(101), description: 'ok' })).toThrow();
  });
});

describe('validateCreatePost: carácter nulo', () => {
  it('lo rechaza en name y description', () => {
    expect(() => validateCreatePost({ name: 'a\u0000b', description: 'ok' })).toThrow();
    expect(() => validateCreatePost({ name: 'ok', description: 'a\u0000b' })).toThrow();
  });
});

describe('parsePostId', () => {
  it('acepta enteros positivos', () => {
    expect(parsePostId('7')).toBe(7);
  });

  it.each(['abc', '0', '-1', '1.5', '2147483648'])('rechaza %s', (value) => {
    expect(() => parsePostId(value)).toThrow('El id debe ser un entero positivo');
  });
});

describe('toPostDto', () => {
  it('convierte snake_case de la BD a camelCase', () => {
    const date = new Date('2026-12-11T12:00:00Z');
    expect(toPostDto({ id: 1, name: 'n', description: 'd', created_at: date })).toEqual({
      id: 1,
      name: 'n',
      description: 'd',
      createdAt: '2026-12-11T12:00:00.000Z',
    });
  });
});
