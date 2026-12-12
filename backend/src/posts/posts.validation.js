const { HttpError } = require('../middlewares/httpError');

const MAX_NAME = 100;
const MAX_DESCRIPTION = 500;
const MAX_ID = 2147483647; // máximo de SERIAL (int4) en PostgreSQL
const NULL_CHAR = '\u0000'; // PostgreSQL no lo admite en textos

/** Valida y normaliza el cuerpo para crear un post. */
function validateCreatePost(body) {
  const errors = [];
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';

  if (!name) errors.push('name es obligatorio');
  else if (name.length > MAX_NAME) errors.push(`name admite máximo ${MAX_NAME} caracteres`);
  else if (name.includes(NULL_CHAR)) errors.push('name contiene caracteres no permitidos');

  if (!description) errors.push('description es obligatoria');
  else if (description.length > MAX_DESCRIPTION)
    errors.push(`description admite máximo ${MAX_DESCRIPTION} caracteres`);
  else if (description.includes(NULL_CHAR))
    errors.push('description contiene caracteres no permitidos');

  if (errors.length) throw new HttpError(400, 'Datos inválidos', errors);
  return { name, description };
}

/** Valida que el id de la URL sea un entero positivo dentro del rango de la BD. */
function parsePostId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0 || id > MAX_ID) {
    throw new HttpError(400, 'El id debe ser un entero positivo');
  }
  return id;
}

module.exports = { validateCreatePost, parsePostId, MAX_NAME, MAX_DESCRIPTION };
