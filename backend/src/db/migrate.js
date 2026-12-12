const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '..', '..', 'db', 'schema.sql');

/** Crea las tablas si no existen. Es idempotente. */
async function migrate(pool) {
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
}

module.exports = migrate;

// Permite ejecutarlo directamente: `npm run db:migrate`
if (require.main === module) {
  const pool = require('./pool');
  migrate(pool)
    .then(() => {
      console.log('Migración aplicada');
      return pool.end();
    })
    .catch((err) => {
      console.error('Error al migrar:', err.message);
      process.exit(1);
    });
}
