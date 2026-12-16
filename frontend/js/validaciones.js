// Validaciones del lado del cliente (las mismas reglas que el backend)
const GENEROS = [
  'Novela', 'Cuento', 'Poesía', 'Ensayo', 'Ciencia', 'Tecnología',
  'Historia', 'Biografía', 'Infantil', 'Otro'
];

// Recibe los valores del formulario como texto y devuelve { errores, libro }.
// Al registrar el stock mínimo es 1; al editar (esEdicion) se permite 0.
function validarFormulario(valores, esEdicion = false) {
  const stockMinimo = esEdicion ? 0 : 1;
  const errores = {};
  const anioActual = new Date().getFullYear();

  const titulo = valores.titulo.trim();
  const autor = valores.autor.trim();
  const isbn = valores.isbn.replace(/-/g, '').trim().toUpperCase();
  const genero = valores.genero.trim();
  const anioTexto = valores.anio_publicacion.trim();
  const stockTexto = valores.stock.trim();

  if (titulo === '') errores.titulo = 'El título es obligatorio';
  else if (titulo.length < 2 || titulo.length > 150) errores.titulo = 'Debe tener entre 2 y 150 caracteres';

  if (autor === '') errores.autor = 'El autor es obligatorio';
  else if (autor.length < 3 || autor.length > 100) errores.autor = 'Debe tener entre 3 y 100 caracteres';
  else if (!/^[\p{L}\s.'-]+$/u.test(autor)) errores.autor = 'Solo letras, espacios, puntos y guiones';

  if (isbn === '') errores.isbn = 'El ISBN es obligatorio';
  else if (!/^(\d{10}|\d{13}|\d{9}X)$/.test(isbn)) errores.isbn = 'Debe tener 10 o 13 dígitos';

  if (genero === '') errores.genero = 'Seleccione un género';
  else if (!GENEROS.includes(genero)) errores.genero = 'Género no válido';

  if (anioTexto === '') errores.anio_publicacion = 'El año es obligatorio';
  else if (!/^\d+$/.test(anioTexto)) errores.anio_publicacion = 'Debe ser un número entero';
  else if (Number(anioTexto) < 1450 || Number(anioTexto) > anioActual) {
    errores.anio_publicacion = `Debe estar entre 1450 y ${anioActual}`;
  }

  if (stockTexto === '') errores.stock = 'El stock es obligatorio';
  else if (!/^\d+$/.test(stockTexto)) errores.stock = 'Debe ser un número entero';
  else if (Number(stockTexto) < stockMinimo) errores.stock = `Debe ser al menos ${stockMinimo}`;
  else if (Number(stockTexto) > 10000) errores.stock = 'Máximo 10000';

  const libro = {
    titulo,
    autor,
    isbn,
    genero,
    anio_publicacion: Number(anioTexto),
    stock: Number(stockTexto)
  };

  return { errores, libro };
}
