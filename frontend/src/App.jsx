import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from './components/Button';
import PostFilter from './features/posts/components/PostFilter';
import PostList from './features/posts/components/PostList';
import PostForm from './features/posts/components/PostForm';
import { errorDismissed, fetchPosts, selectPostsState } from './features/posts/postsSlice';

export default function App() {
  const dispatch = useDispatch();
  const { error } = useSelector(selectPostsState);

  // Única llamada al endpoint de lista por carga de la vista
  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <main className="mx-auto my-4 max-w-[820px] rounded-lg bg-white p-4 sm:my-10 sm:p-6 shadow-sm">
      <h1 className="mb-4 text-2xl sm:mb-5 sm:text-[2rem] font-bold text-primary-dark">Posts</h1>
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded bg-danger-soft px-3 py-2.5 text-danger"
        >
          <span className="min-w-0 wrap-anywhere">{error}</span>
          <Button variant="secondary" onClick={() => dispatch(errorDismissed())}>
            Cerrar
          </Button>
        </div>
      )}
      <PostFilter />
      <PostList />
      <PostForm />
    </main>
  );
}
