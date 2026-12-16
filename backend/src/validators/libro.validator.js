// Validaciones del lado del servidor para la entidad Libro.
// Devuelve un arreglo de errores { campo, mensaje }; vacío = datos válidos.

const GENEROS = [
  'Novela', 'Cuento', 'Poesía', 'Ensayo', 'Ciencia', 'Tecnología',
  'Historia', 'Biografía', 'Infantil', 'Otro'
];

const ANIO_MINIMO = 1450; // invención de la imprenta
const STOCK_MAXIMO = 10000;
// Al registrar un libro el stock mínimo es 1; al editar se permite 0 (agotado)
const STOCK_MINIMO_REGISTRO = 1;

const esTexto = (v) => typeof v === 'string';
const esEntero = (v) => Number.isInteger(v);

function validarLibro(datos, { stockMinimo = 0 } = {}) {
  const errores = [];

  if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) {
    return [{ campo: 'body', mensaje: 'El cuerpo de la petición debe ser un objeto JSON' }];
  }

  const { titulo, autor, isbn, genero, anio_publicacion, stock } = datos;

  // titulo: obligatorio, 2 a 150 caracteres
  if (!esTexto(titulo) || titulo.trim() === '') {
    errores.push({ campo: 'titulo', mensaje: 'El título es obligatorio' });
  } else if (titulo.trim().length < 2 || titulo.trim().length > 150) {
    errores.push({ campo: 'titulo', mensaje: 'El título debe tener entre 2 y 150 caracteres' });
  }

  // autor: obligatorio, 3 a 100 caracteres, solo letras, espacios, puntos, apóstrofes y guiones
  if (!esTexto(autor) || autor.trim() === '') {
    errores.push({ campo: 'autor', mensaje: 'El autor es obligatorio' });
  } else if (autor.trim().length < 3 || autor.trim().length > 100) {
    errores.push({ campo: 'autor', mensaje: 'El autor debe tener entre 3 y 100 caracteres' });
  } else if (!/^[\p{L}\s.'-]+$/u.test(autor.trim())) {
    errores.push({ campo: 'autor', mensaje: 'El autor solo puede contener letras, espacios, puntos y guiones' });
  }

  // isbn: obligatorio, 10 o 13 dígitos (se aceptan guiones, que se eliminan)
  if (!esTexto(isbn) || isbn.trim() === '') {
    errores.push({ campo: 'isbn', mensaje: 'El ISBN es obligatorio' });
  } else {
    const limpio = isbn.replace(/-/g, '').trim();
    if (!/^(\d{10}|\d{13}|\d{9}X)$/i.test(limpio)) {
      errores.push({ campo: 'isbn', mensaje: 'El ISBN debe tener 10 o 13 dígitos' });
    }
  }

  // genero: obligatorio y dentro de la lista permitida
  if (!esTexto(genero) || genero.trim() === '') {
    errores.push({ campo: 'genero', mensaje: 'El género es obligatorio' });
  } else if (!GENEROS.includes(genero.trim())) {
    errores.push({ campo: 'genero', mensaje: `El género debe ser uno de: ${GENEROS.join(', ')}` });
  }

  // anio_publicacion: entero entre 1450 y el año actual
  const anioActual = new Date().getFullYear();
  if (anio_publicacion === undefined || anio_publicacion === null || anio_publicacion === '') {
    errores.push({ campo: 'anio_publicacion', mensaje: 'El año de publicación es obligatorio' });
  } else if (!esEntero(anio_publicacion)) {
    errores.push({ campo: 'anio_publicacion', mensaje: 'El año de publicación debe ser un número entero' });
  } else if (anio_publicacion < ANIO_MINIMO || anio_publicacion > anioActual) {
    errores.push({ campo: 'anio_publicacion', mensaje: `El año debe estar entre ${ANIO_MINIMO} y ${anioActual}` });
  }

  // stock: entero entre stockMinimo y 10000
  if (stock === undefined || stock === null || stock === '') {
    errores.push({ campo: 'stock', mensaje: 'El stock es obligatorio' });
  } else if (!esEntero(stock)) {
    errores.push({ campo: 'stock', mensaje: 'El stock debe ser un número entero' });
  } else if (stock < stockMinimo || stock > STOCK_MAXIMO) {
    errores.push({ campo: 'stock', mensaje: `El stock debe estar entre ${stockMinimo} y ${STOCK_MAXIMO}` });
  }

  return errores;
}

// Devuelve los datos limpios (sin espacios extra y con el ISBN sin guiones)
function normalizarLibro(datos) {
  return {
    titulo: datos.titulo.trim(),
    autor: datos.autor.trim(),
    isbn: datos.isbn.replace(/-/g, '').trim().toUpperCase(),
    genero: datos.genero.trim(),
    anio_publicacion: datos.anio_publicacion,
    stock: datos.stock
  };
}

// Valida que el id de la URL sea un entero positivo
function validarId(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}

module.exports = { validarLibro, normalizarLibro, validarId, GENEROS, STOCK_MINIMO_REGISTRO };
