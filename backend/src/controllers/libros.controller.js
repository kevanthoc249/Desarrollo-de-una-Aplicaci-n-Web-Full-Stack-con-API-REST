// Controlador de la entidad Libro: lógica de cada endpoint CRUD
const pool = require('../config/db');
const { validarLibro, normalizarLibro, validarId, STOCK_MINIMO_REGISTRO } = require('../validators/libro.validator');

const CAMPOS = 'id, titulo, autor, isbn, genero, anio_publicacion, stock, fecha_registro';

// Respuestas reutilizables
const idInvalido = (res) =>
  res.status(400).json({ ok: false, mensaje: 'El id debe ser un número entero positivo' });

const noEncontrado = (res, id) =>
  res.status(404).json({ ok: false, mensaje: `No existe un libro con id ${id}` });

const datosInvalidos = (res, errores) =>
  res.status(400).json({ ok: false, mensaje: 'Datos inválidos', errores });

const isbnDuplicado = (res) =>
  res.status(409).json({
    ok: false,
    mensaje: 'Ya existe un libro registrado con ese ISBN',
    errores: [{ campo: 'isbn', mensaje: 'El ISBN ya está registrado' }]
  });

// GET /api/libros  -> 200 con la lista de libros
async function listarLibros(req, res, next) {
  try {
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM libros ORDER BY id`);
    res.status(200).json({ ok: true, total: filas.length, data: filas });
  } catch (error) {
    next(error);
  }
}

// GET /api/libros/:id  -> 200 con el libro | 400 id inválido | 404 no existe
async function obtenerLibro(req, res, next) {
  const { id } = req.params;
  if (!validarId(id)) return idInvalido(res);

  try {
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM libros WHERE id = ?`, [id]);
    if (filas.length === 0) return noEncontrado(res, id);
    res.status(200).json({ ok: true, data: filas[0] });
  } catch (error) {
    next(error);
  }
}

// POST /api/libros  -> 201 creado | 400 datos inválidos | 409 ISBN duplicado
async function crearLibro(req, res, next) {
  const errores = validarLibro(req.body, { stockMinimo: STOCK_MINIMO_REGISTRO });
  if (errores.length > 0) return datosInvalidos(res, errores);

  const libro = normalizarLibro(req.body);
  try {
    const [resultado] = await pool.query(
      'INSERT INTO libros (titulo, autor, isbn, genero, anio_publicacion, stock) VALUES (?, ?, ?, ?, ?, ?)',
      [libro.titulo, libro.autor, libro.isbn, libro.genero, libro.anio_publicacion, libro.stock]
    );
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM libros WHERE id = ?`, [resultado.insertId]);
    res.status(201).json({ ok: true, mensaje: 'Libro registrado correctamente', data: filas[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return isbnDuplicado(res);
    next(error);
  }
}

// PUT /api/libros/:id  -> 200 actualizado | 400 datos/id inválidos | 404 no existe | 409 ISBN duplicado
async function actualizarLibro(req, res, next) {
  const { id } = req.params;
  if (!validarId(id)) return idInvalido(res);

  const errores = validarLibro(req.body);
  if (errores.length > 0) return datosInvalidos(res, errores);

  const libro = normalizarLibro(req.body);
  try {
    const [existe] = await pool.query('SELECT id FROM libros WHERE id = ?', [id]);
    if (existe.length === 0) return noEncontrado(res, id);

    await pool.query(
      'UPDATE libros SET titulo = ?, autor = ?, isbn = ?, genero = ?, anio_publicacion = ?, stock = ? WHERE id = ?',
      [libro.titulo, libro.autor, libro.isbn, libro.genero, libro.anio_publicacion, libro.stock, id]
    );
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM libros WHERE id = ?`, [id]);
    res.status(200).json({ ok: true, mensaje: 'Libro actualizado correctamente', data: filas[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return isbnDuplicado(res);
    next(error);
  }
}

// DELETE /api/libros/:id  -> 200 eliminado | 400 id inválido | 404 no existe
async function eliminarLibro(req, res, next) {
  const { id } = req.params;
  if (!validarId(id)) return idInvalido(res);

  try {
    const [resultado] = await pool.query('DELETE FROM libros WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) return noEncontrado(res, id);
    res.status(200).json({ ok: true, mensaje: `Libro con id ${id} eliminado correctamente` });
  } catch (error) {
    next(error);
  }
}

module.exports = { listarLibros, obtenerLibro, crearLibro, actualizarLibro, eliminarLibro };
