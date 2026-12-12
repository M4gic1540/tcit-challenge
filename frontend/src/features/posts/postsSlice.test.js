import reducer, {
  createPost,
  deletePost,
  fetchPosts,
  filterChanged,
  selectVisiblePosts,
} from './postsSlice';

const posts = [
  { id: 1, name: 'Post Uno', description: 'a', createdAt: '2026-12-11T00:00:00.000Z' },
  { id: 2, name: 'Canción', description: 'b', createdAt: '2026-12-11T00:00:00.000Z' },
  { id: 3, name: 'post dos', description: 'c', createdAt: '2026-12-11T00:00:00.000Z' },
];

const stateWith = (overrides) => ({ posts: { ...reducer(undefined, { type: '@@init' }), ...overrides } });

describe('postsSlice reducer', () => {
  it('guarda la lista al cargar', () => {
    const state = reducer(undefined, fetchPosts.fulfilled(posts, 'req'));
    expect(state.status).toBe('succeeded');
    expect(state.items).toEqual(posts);
  });

  it('agrega el post retornado por la API al crear', () => {
    const created = { id: 4, name: 'Nuevo', description: 'd' };
    const state = reducer(
      { ...reducer(undefined, { type: '@@init' }), items: posts },
      createPost.fulfilled(created, 'req', { name: 'Nuevo', description: 'd' })
    );
    expect(state.items).toHaveLength(4);
    expect(state.items.at(-1)).toEqual(created);
  });

  it('quita el post retornado por la API al eliminar', () => {
    const state = reducer(
      { ...reducer(undefined, { type: '@@init' }), items: posts, deletingIds: [2] },
      deletePost.fulfilled(posts[1], 'req', 2)
    );
    expect(state.items.map((p) => p.id)).toEqual([1, 3]);
    expect(state.deletingIds).toEqual([]);
  });

  it('registra el error si falla la creación', () => {
    const state = reducer(undefined, createPost.rejected(new Error('boom'), 'req', {}));
    expect(state.error).toMatch('boom');
    expect(state.creating).toBe(false);
  });
});

describe('selectVisiblePosts (filtro local por nombre)', () => {
  it('sin filtro retorna todos', () => {
    expect(selectVisiblePosts(stateWith({ items: posts }))).toEqual(posts);
  });

  it('filtra sin distinguir mayúsculas', () => {
    const state = stateWith({ items: posts, filter: 'POST' });
    expect(selectVisiblePosts(state).map((p) => p.id)).toEqual([1, 3]);
  });

  it('filtra sin distinguir tildes', () => {
    const state = stateWith({ items: posts, filter: 'cancion' });
    expect(selectVisiblePosts(state).map((p) => p.id)).toEqual([2]);
  });

  it('el filtro se aplica con filterChanged', () => {
    const state = reducer(undefined, filterChanged('uno'));
    expect(state.filter).toBe('uno');
  });
});
