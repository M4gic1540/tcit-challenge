const { toPostDto } = require('./posts.mapper');

/**
 * Acceso a datos de posts. Recibe el pool por parámetro para poder
 * reemplazarlo en las pruebas.
 */
function createPostsRepository(pool) {
  return {
    async findAll() {
      const { rows } = await pool.query(
        'SELECT id, name, description, created_at FROM posts ORDER BY id ASC'
      );
      return rows.map(toPostDto);
    },

    async create({ name, description }) {
      const { rows } = await pool.query(
        `INSERT INTO posts (name, description)
         VALUES ($1, $2)
         RETURNING id, name, description, created_at`,
        [name, description]
      );
      return toPostDto(rows[0]);
    },

    /** Elimina y retorna el post eliminado, o null si no existía. */
    async remove(id) {
      const { rows } = await pool.query(
        'DELETE FROM posts WHERE id = $1 RETURNING id, name, description, created_at',
        [id]
      );
      return rows[0] ? toPostDto(rows[0]) : null;
    },
  };
}

module.exports = { createPostsRepository };
