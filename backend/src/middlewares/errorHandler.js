/* eslint-disable no-unused-vars */
function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Recurso no encontrado' });
}

function errorHandler(err, req, res, next) {
  // JSON mal formado en el cuerpo
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido' });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  const body = { error: status >= 500 ? 'Error interno del servidor' : err.message };
  if (err.details) body.details = err.details;
  return res.status(status).json(body);
}

module.exports = { notFoundHandler, errorHandler };
