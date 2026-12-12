import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../components/Button';
import { deletePost, selectFilter, selectPostsState, selectVisiblePosts } from '../postsSlice';

const thClass = 'bg-surface px-2.5 py-2 text-left font-bold';
const tdClass = 'border-t border-line px-2.5 py-2 wrap-anywhere';

export default function PostList() {
  const dispatch = useDispatch();
  const posts = useSelector(selectVisiblePosts);
  const filter = useSelector(selectFilter);
  const { status, deletingIds } = useSelector(selectPostsState);

  let emptyMessage = null;
  if (status === 'loading') emptyMessage = 'Cargando posts…';
  else if (posts.length === 0)
    emptyMessage = filter ? `No hay posts cuyo nombre contenga "${filter}".` : 'Aún no hay posts.';

  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr>
          <th scope="col" className={thClass}>Nombre</th>
          <th scope="col" className={thClass}>Descripción</th>
          <th scope="col" className={`${thClass} w-[110px]`}>Acción</th>
        </tr>
      </thead>
      <tbody>
        {emptyMessage ? (
          <tr>
            <td colSpan={3} className="border-t border-line p-5 text-center text-muted">
              {emptyMessage}
            </td>
          </tr>
        ) : (
          posts.map((post) => {
            const deleting = deletingIds.includes(post.id);
            return (
              <tr key={post.id} className="even:bg-stripe">
                <td className={tdClass}>{post.name}</td>
                <td className={tdClass}>{post.description}</td>
                <td className={tdClass}>
                  <Button
                    variant="danger"
                    disabled={deleting}
                    aria-label={`Eliminar ${post.name}`}
                    onClick={() => dispatch(deletePost(post.id))}
                  >
                    {deleting ? 'Eliminando…' : 'Eliminar'}
                  </Button>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}
