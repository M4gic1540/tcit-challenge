import { StrictMode } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from './App';
import { makeStore } from './app/store';

function jsonResponse(body, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

function setupFetch(initialPosts) {
  let posts = [...initialPosts];
  let nextId = posts.length + 1;
  const fetchMock = vi.fn((url, options = {}) => {
    const method = options.method || 'GET';
    if (method === 'GET') return jsonResponse(posts);
    if (method === 'POST') {
      const post = { id: nextId++, ...JSON.parse(options.body), createdAt: new Date().toISOString() };
      posts.push(post);
      return jsonResponse(post, 201);
    }
    if (method === 'DELETE') {
      const id = Number(url.split('/').pop());
      const post = posts.find((p) => p.id === id);
      posts = posts.filter((p) => p.id !== id);
      return jsonResponse(post);
    }
    return jsonResponse({ error: 'no' }, 404);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function renderApp() {
  return render(
    <StrictMode>
      <Provider store={makeStore()}>
        <App />
      </Provider>
    </StrictMode>
  );
}

const getCalls = (fetchMock) =>
  fetchMock.mock.calls.filter(([, options = {}]) => (options.method || 'GET') === 'GET');

afterEach(() => vi.unstubAllGlobals());

describe('App', () => {
  it('llama al endpoint de lista una sola vez, aun con StrictMode', async () => {
    const fetchMock = setupFetch([{ id: 1, name: 'POST 1', description: 'Hola' }]);
    renderApp();
    expect(await screen.findByText('POST 1')).toBeInTheDocument();
    expect(getCalls(fetchMock)).toHaveLength(1);
  });

  it('crea, filtra y elimina posts sin volver a pedir la lista', async () => {
    const user = userEvent.setup();
    const fetchMock = setupFetch([
      { id: 1, name: 'POST 1', description: 'Hola cómo están' },
      { id: 2, name: 'Otro', description: 'Chao' },
    ]);
    renderApp();
    await screen.findByText('POST 1');

    // Crear
    await user.type(screen.getByLabelText('Nombre'), 'POST 3');
    await user.type(screen.getByLabelText('Descripción'), 'Nuevo post');
    await user.click(screen.getByRole('button', { name: 'Crear' }));
    expect(await screen.findByText('POST 3')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveValue('');

    // Filtrar localmente
    await user.type(screen.getByLabelText('Filtro de nombre'), 'post');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    const rows = () => within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row');
    expect(rows()).toHaveLength(2);
    expect(screen.queryByText('Otro')).not.toBeInTheDocument();

    // Eliminar
    await user.click(screen.getByRole('button', { name: 'Eliminar POST 1' }));
    await waitFor(() => expect(screen.queryByText('POST 1')).not.toBeInTheDocument());
    expect(rows()).toHaveLength(1);

    expect(getCalls(fetchMock)).toHaveLength(1);
  });

  it('muestra un mensaje si la API falla', async () => {
    vi.stubGlobal('fetch', vi.fn(() => jsonResponse({ error: 'Error interno del servidor' }, 500)));
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los posts');
  });
});
