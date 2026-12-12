-- Esquema de la base de datos del challenge.
-- Columnas en snake_case (convención SQL); la API las expone en camelCase.
CREATE TABLE IF NOT EXISTS posts (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
