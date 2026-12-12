import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { postsApi } from '../../api/postsApi';

const initialState = {
  items: [],
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  filter: '', // filtro por nombre aplicado (se filtra localmente)
  creating: false,
  deletingIds: [],
};

/**
 * Carga la lista completa. La condición garantiza que el endpoint se llame
 * una sola vez por carga de la vista (incluso con el doble montaje de StrictMode).
 */
export const fetchPosts = createAsyncThunk('posts/fetchAll', () => postsApi.getAll(), {
  condition: (_, { getState }) => getState().posts.status === 'idle',
});

export const createPost = createAsyncThunk('posts/create', (post) => postsApi.create(post));

export const deletePost = createAsyncThunk('posts/delete', (id) => postsApi.remove(id));

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    filterChanged(state, action) {
      state.filter = action.payload;
    },
    errorDismissed(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = `No se pudieron cargar los posts: ${action.error.message}`;
      })
      .addCase(createPost.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      // Se agrega el post que retorna la API, sin volver a pedir la lista
      .addCase(createPost.fulfilled, (state, action) => {
        state.creating = false;
        state.items.push(action.payload);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.creating = false;
        state.error = `No se pudo crear el post: ${action.error.message}`;
      })
      .addCase(deletePost.pending, (state, action) => {
        state.deletingIds.push(action.meta.arg);
        state.error = null;
      })
      // Se quita el post que retorna la API, sin volver a pedir la lista
      .addCase(deletePost.fulfilled, (state, action) => {
        state.deletingIds = state.deletingIds.filter((id) => id !== action.meta.arg);
        state.items = state.items.filter((post) => post.id !== action.payload.id);
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.deletingIds = state.deletingIds.filter((id) => id !== action.meta.arg);
        state.error = `No se pudo eliminar el post: ${action.error.message}`;
      });
  },
});

export const { filterChanged, errorDismissed } = postsSlice.actions;
export default postsSlice.reducer;

// Selectores
export const selectPostsState = (state) => state.posts;
export const selectAllPosts = (state) => state.posts.items;
export const selectFilter = (state) => state.posts.filter;

/** Posts cuyo nombre contiene el filtro (sin distinguir mayúsculas ni tildes). */
export const selectVisiblePosts = createSelector([selectAllPosts, selectFilter], (posts, filter) => {
  const term = normalize(filter.trim());
  if (!term) return posts;
  return posts.filter((post) => normalize(post.name).includes(term));
});

function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
