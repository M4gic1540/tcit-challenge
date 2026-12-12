/** Convierte una fila de la BD (snake_case) al formato JSON de la API (camelCase). */
function toPostDto(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

module.exports = { toPostDto };
