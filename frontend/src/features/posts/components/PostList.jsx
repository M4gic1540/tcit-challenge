import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../components/Button';
import { deletePost, selectFilter, selectPostsState, selectVisiblePosts } from '../postsSlice';

// En móvil cada fila se muestra como tarjeta; desde `sm`, como tabla.
// Los `role` explícitos conservan la semántica de tabla al cambiar el `display`.
const thClass = 'bg-surface px-2.5 py-2 text-left font-bold';
const tdClass = 'min-w-0 wrap-anywhere sm:table-cell sm:border-t sm:border-line sm:px-2.5 sm:py-2';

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
    <table role="table" className="block w-full border-collapse text-sm sm:table">
      <thead role="rowgroup" className="sr-only sm:not-sr-only sm:table-header-group">
        <tr role="row">
          <th role="columnheader" scope="col" className={thClass}>Nombre</th>
          <th role="columnheader" scope="col" className={thClass}>Descripción</th>
          <th role="columnheader" scope="col" className={`${thClass} w-[110px]`}>Acción</th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block sm:table-row-group">
        {emptyMessage ? (
          <tr role="row" className="block sm:table-row">
            <td
              role="cell"
              colSpan={3}
              className="block border-t border-line p-5 text-center wrap-anywhere text-muted sm:table-cell"
            >
              {emptyMessage}
            </td>
          </tr>
        ) : (
          posts.map((post) => {
            const deleting = deletingIds.includes(post.id);
            return (
              <tr
                key={post.id}
                role="row"
                className="grid grid-cols-[1fr_auto] items-center gap-x-3 border-t border-line p-3 even:bg-stripe sm:table-row sm:border-0"
              >
                <td role="cell" className={`${tdClass} font-semibold sm:font-normal`}>{post.name}</td>
                <td role="cell" className={`${tdClass} col-span-2 row-start-2`}>{post.description}</td>
                <td role="cell" className={tdClass}>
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
