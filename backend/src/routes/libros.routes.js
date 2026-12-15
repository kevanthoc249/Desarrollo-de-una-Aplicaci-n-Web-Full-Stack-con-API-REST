// Rutas de la API REST para la entidad Libro
const { Router } = require('express');
const {
  listarLibros,
  obtenerLibro,
  crearLibro,
  actualizarLibro,
  eliminarLibro
} = require('../controllers/libros.controller');

const router = Router();

router.get('/', listarLibros);        // Consultar todos
router.get('/:id', obtenerLibro);     // Consultar uno por id
router.post('/', crearLibro);         // Registrar
router.put('/:id', actualizarLibro);  // Actualizar
router.delete('/:id', eliminarLibro); // Eliminar

module.exports = router;
