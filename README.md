# Challenge TCIT · Posts (React + Redux + Node.js + PostgreSQL)

Aplicación para manejar **Posts** (nombre y descripción): permite insertarlos, eliminarlos, listarlos y filtrarlos por nombre de forma local.

- **Frontend:** React 19 + Redux Toolkit + Tailwind CSS 4 (Vite).
- **Backend:** API JSON en Node.js + Express.
- **Base de datos:** PostgreSQL.

## Estructura

```
.
├── backend/                 API JSON (Node.js + Express + pg)
│   ├── db/schema.sql        Tabla posts
│   ├── src/
│   │   ├── app.js           Construye la app (inyección de dependencias)
│   │   ├── server.js        Arranque: migra y levanta el servidor
│   │   ├── db/              Pool de conexiones y migración
│   │   ├── posts/           Rutas, validación, repositorio y mapeo a camelCase
│   │   └── middlewares/     Manejo de errores 404/400/500
│   └── tests/               Jest + Supertest
├── frontend/                React + Redux Toolkit
│   └── src/
│       ├── api/postsApi.js  Cliente HTTP
│       ├── app/store.js     Store de Redux
│       └── features/posts/  Slice, selectores y componentes
│           └── components/  PostFilter (filtro) · PostList (lista) · PostForm (formulario)
└── docker-compose.yml       PostgreSQL + API + web
```

## API

Base: `/api/posts`. Todas las respuestas son JSON en camelCase.

| Método | Ruta              | Descripción                       | Respuesta                    |
|--------|-------------------|-----------------------------------|------------------------------|
| GET    | `/api/posts`      | Lista todos los posts             | `200` arreglo de posts       |
| POST   | `/api/posts`      | Crea un post `{ name, description }` | `201` el post creado      |
| DELETE | `/api/posts/:id`  | Elimina un post                   | `200` el post eliminado      |

Ejemplo de post:

```json
{ "id": 1, "name": "POST 1", "description": "Hola cómo están", "createdAt": "2026-12-11T12:00:00.000Z" }
```

Errores: `400` si los datos son inválidos (nombre y descripción obligatorios, máx. 100 y 500 caracteres) o el id no es un entero positivo, `404` si el post no existe, `429` si se supera el límite de peticiones.

## Cómo ejecutarlo

### Opción A: Docker Compose

```bash
docker compose up --build
```

- Web: http://localhost:8080
- API: http://localhost:3001/api/posts

### Opción B: local

Requisitos: PostgreSQL y Node.js 22.22.2+, 24.15+ o 26+.

1. Crear la base de datos:

   ```bash
   createdb tcit_posts
   ```

2. Backend (crea la tabla automáticamente al iniciar):

   ```bash
   cd backend
   cp .env.example .env   # ajustar DATABASE_URL si corresponde
   npm install
   npm start              # http://localhost:3001
   ```

3. Frontend (en otra terminal):

   ```bash
   cd frontend
   npm install
   npm run dev            # http://localhost:5173 (redirige /api al backend)
   ```

## Pruebas

```bash
# Backend: validaciones y mapeo; la API completa contra PostgreSQL si se define TEST_DATABASE_URL
cd backend
createdb tcit_posts_test
TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/tcit_posts_test npm test

# Frontend: reducer, selectores y flujo completo de la vista
cd frontend
npm test
```

## Seguridad

- **Inyección SQL:** todas las consultas con datos del usuario usan parámetros.
- **XSS:** React escapa el contenido y nginx envía una Content Security Policy.
- **Cabeceras:** `helmet` en la API; CSP, `nosniff` y bloqueo de iframes en nginx.
- **Límite de peticiones:** 100 por minuto por IP en `/api` (`RATE_LIMIT_MAX`), responde `429`.
- **Docker:** la API corre sin root; PostgreSQL y la API solo se publican en `127.0.0.1`. La clave de la BD se puede definir con `POSTGRES_PASSWORD` (ver `.env.example`).
- **Fuera de alcance:** el enunciado no pide autenticación, por lo que cualquiera con acceso a la app puede crear y eliminar posts. Para producción harían falta autenticación y HTTPS.

## Decisiones de diseño

- **Una sola llamada a la lista por carga de la vista.** `fetchPosts` usa la opción `condition` de `createAsyncThunk`: solo se ejecuta si el estado es `idle`. Así no se repite ni con el doble montaje de `StrictMode` en desarrollo (hay una prueba que lo verifica).
- **Crear y eliminar no recargan la lista.** El store se actualiza con el post que retorna la API (creado o eliminado).
- **Filtro local.** El texto se aplica al presionar *Buscar* y se filtra en el cliente con un selector memoizado (`createSelector`), sin distinguir mayúsculas ni tildes. No llama a la API.
- **camelCase en JSON y JS, snake_case en SQL.** La tabla usa `created_at` y el repositorio lo mapea a `createdAt`.
- **Validación en ambos lados.** El formulario no permite enviar campos vacíos y la API valida y responde con errores claros.
- **Backend testeable.** `createApp` recibe el repositorio por parámetro, y las consultas usan parámetros (`$1`, `$2`) para evitar inyección SQL.
