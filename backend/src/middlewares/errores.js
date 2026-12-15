// Middlewares de manejo de errores

// 404 para rutas que no existen
function rutaNoEncontrada(req, res) {
  res.status(404).json({ ok: false, mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// Manejador general de errores
// - JSON mal formado en el body -> 400
// - Cualquier otro error (p. ej. la BD no responde) -> 500
// eslint-disable-next-line no-unused-vars
function manejadorErrores(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, mensaje: 'El cuerpo de la petición no es un JSON válido' });
  }
  console.error('[ERROR]', err.message);
  res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
}

module.exports = { rutaNoEncontrada, manejadorErrores };
