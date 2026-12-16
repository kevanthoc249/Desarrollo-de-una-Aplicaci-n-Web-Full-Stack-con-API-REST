// Lógica de la interfaz: listar, registrar, editar y eliminar libros consumiendo la API
const CAMPOS = ['titulo', 'autor', 'isbn', 'genero', 'anio_publicacion', 'stock'];

const form = document.getElementById('formLibro');
const inputId = document.getElementById('libroId');
const tituloFormulario = document.getElementById('tituloFormulario');
const btnGuardar = document.getElementById('btnGuardar');
const btnCancelar = document.getElementById('btnCancelar');
const cuerpoTabla = document.getElementById('cuerpoTabla');
const estadoTabla = document.getElementById('estadoTabla');
const buscador = document.getElementById('buscador');
const modal = document.getElementById('modalEliminar');
const modalTexto = document.getElementById('modalTexto');
const btnConfirmarEliminar = document.getElementById('btnConfirmarEliminar');
const btnCancelarEliminar = document.getElementById('btnCancelarEliminar');
const aviso = document.getElementById('aviso');

let libros = [];
let idPorEliminar = null;
let temporizadorAviso = null;

// ---------- Utilidades ----------
function escaparHTML(texto) {
  const div = document.createElement('div');
  div.textContent = String(texto);
  return div.innerHTML;
}

function mostrarAviso(mensaje, tipo = 'exito') {
  aviso.textContent = mensaje;
  aviso.className = tipo === 'error' ? 'aviso aviso--error' : 'aviso';
  aviso.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => { aviso.hidden = true; }, 3500);
}

function limpiarErrores() {
  CAMPOS.forEach((campo) => {
    document.getElementById(`error-${campo}`).textContent = '';
    document.getElementById(campo).closest('.campo').classList.remove('campo--invalido');
  });
}

function mostrarErrores(errores) {
  limpiarErrores();
  Object.entries(errores).forEach(([campo, mensaje]) => {
    const etiqueta = document.getElementById(`error-${campo}`);
    if (!etiqueta) return;
    etiqueta.textContent = mensaje;
    document.getElementById(campo).closest('.campo').classList.add('campo--invalido');
  });
  const primero = CAMPOS.find((c) => errores[c]);
  if (primero) document.getElementById(primero).focus();
}

// Convierte el arreglo de errores del backend [{campo, mensaje}] a un objeto {campo: mensaje}
function erroresDelServidor(body) {
  const resultado = {};
  (body && body.errores ? body.errores : []).forEach((e) => {
    if (!resultado[e.campo]) resultado[e.campo] = e.mensaje;
  });
  return resultado;
}

// ---------- Listado ----------
function actualizarResumen() {
  document.getElementById('totalTitulos').textContent = libros.length;
  document.getElementById('totalEjemplares').textContent =
    libros.reduce((suma, l) => suma + Number(l.stock), 0);
}

function pintarTabla() {
  const filtro = buscador.value.trim().toLowerCase();
  const visibles = libros.filter((l) =>
    [l.titulo, l.autor, l.isbn].some((v) => String(v).toLowerCase().includes(filtro))
  );

  cuerpoTabla.innerHTML = visibles.map((l) => `
    <tr>
      <td>${l.id}</td>
      <td class="titulo-libro">${escaparHTML(l.titulo)}</td>
      <td>${escaparHTML(l.autor)}</td>
      <td>${escaparHTML(l.isbn)}</td>
      <td><span class="etiqueta">${escaparHTML(l.genero)}</span></td>
      <td class="num">${l.anio_publicacion}</td>
      <td class="num ${Number(l.stock) <= 1 ? 'stock-bajo' : ''}">${l.stock}</td>
      <td>
        <div class="acciones-celda">
          <button class="boton boton--secundario boton--chico" data-accion="editar" data-id="${l.id}">Editar</button>
          <button class="boton boton--peligro boton--chico" data-accion="eliminar" data-id="${l.id}">Eliminar</button>
        </div>
      </td>
    </tr>`).join('');

  if (libros.length === 0) estadoTabla.textContent = 'No hay libros registrados.';
  else if (visibles.length === 0) estadoTabla.textContent = 'Ningún libro coincide con la búsqueda.';
  else estadoTabla.textContent = '';
}

async function cargarLibros() {
  try {
    const { ok, body } = await LibrosAPI.listar();
    if (!ok) throw new Error(body && body.mensaje ? body.mensaje : 'No se pudo cargar el catálogo');
    libros = body.data;
    actualizarResumen();
    pintarTabla();
  } catch (error) {
    libros = [];
    cuerpoTabla.innerHTML = '';
    estadoTabla.textContent = error.message;
    mostrarAviso(error.message, 'error');
  }
}

// ---------- Formulario ----------
function modoRegistro() {
  form.reset();
  inputId.value = '';
  limpiarErrores();
  tituloFormulario.textContent = 'Registrar libro';
  btnGuardar.textContent = 'Guardar libro';
  btnCancelar.hidden = true;
}

async function modoEdicion(id) {
  try {
    const { ok, body } = await LibrosAPI.obtener(id);
    if (!ok) {
      mostrarAviso(body ? body.mensaje : 'No se encontró el libro', 'error');
      await cargarLibros();
      return;
    }
    const libro = body.data;
    inputId.value = libro.id;
    CAMPOS.forEach((campo) => { document.getElementById(campo).value = libro[campo]; });
    limpiarErrores();
    tituloFormulario.textContent = `Editar libro #${libro.id}`;
    btnGuardar.textContent = 'Actualizar libro';
    btnCancelar.hidden = false;
    document.getElementById('titulo').focus();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    mostrarAviso(error.message, 'error');
  }
}

// Campos numéricos: no dejan escribir letras ni símbolos (el ISBN admite además guiones y X)
function soloCaracteres(id, noPermitidos) {
  const campo = document.getElementById(id);
  campo.addEventListener('input', () => { campo.value = campo.value.replace(noPermitidos, ''); });
}
soloCaracteres('anio_publicacion', /\D/g);
soloCaracteres('stock', /\D/g);
soloCaracteres('isbn', /[^0-9Xx-]/g);

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const valores = {};
  CAMPOS.forEach((campo) => { valores[campo] = document.getElementById(campo).value; });

  const id = inputId.value;
  const { errores, libro } = validarFormulario(valores, Boolean(id));
  if (Object.keys(errores).length > 0) {
    mostrarErrores(errores);
    return;
  }
  limpiarErrores();

  btnGuardar.disabled = true;
  try {
    const { ok, body } = id
      ? await LibrosAPI.actualizar(id, libro)
      : await LibrosAPI.crear(libro);

    if (!ok) {
      // 400 / 409: errores de validación devueltos por el backend
      mostrarErrores(erroresDelServidor(body));
      mostrarAviso(body ? body.mensaje : 'No se pudo guardar', 'error');
      return;
    }

    mostrarAviso(body.mensaje);
    modoRegistro();
    await cargarLibros();
  } catch (error) {
    mostrarAviso(error.message, 'error');
  } finally {
    btnGuardar.disabled = false;
  }
});

btnCancelar.addEventListener('click', modoRegistro);

// ---------- Eliminar ----------
function abrirModal(id) {
  const libro = libros.find((l) => String(l.id) === String(id));
  idPorEliminar = id;
  modalTexto.textContent = libro
    ? `Se eliminará "${libro.titulo}" de ${libro.autor}. Esta acción no se puede deshacer.`
    : 'Esta acción no se puede deshacer.';
  modal.hidden = false;
  btnCancelarEliminar.focus();
}

function cerrarModal() {
  modal.hidden = true;
  idPorEliminar = null;
}

btnConfirmarEliminar.addEventListener('click', async () => {
  const id = idPorEliminar;
  cerrarModal();
  try {
    const { ok, body } = await LibrosAPI.eliminar(id);
    mostrarAviso(body ? body.mensaje : 'Operación realizada', ok ? 'exito' : 'error');
    if (ok && inputId.value === String(id)) modoRegistro();
    await cargarLibros();
  } catch (error) {
    mostrarAviso(error.message, 'error');
  }
});

btnCancelarEliminar.addEventListener('click', cerrarModal);
modal.addEventListener('click', (e) => { if (e.target === modal) cerrarModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) cerrarModal(); });

// ---------- Eventos de la tabla y buscador ----------
cuerpoTabla.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return;
  const { accion, id } = boton.dataset;
  if (accion === 'editar') modoEdicion(id);
  if (accion === 'eliminar') abrirModal(id);
});

buscador.addEventListener('input', pintarTabla);

// ---------- Tiempo real ----------
// Cada 2 segundos se consulta el catálogo y la tabla solo se vuelve a pintar si alguien cambió algo.
// No se usa una conexión permanente porque los navegadores limitan a 6 las conexiones por sitio
// y varias pestañas abiertas dejarían a las demás "cargando" para siempre.
// Solo se actualiza la tabla: el formulario no se toca, así nadie pierde lo que está escribiendo.
const INTERVALO_TIEMPO_REAL = 2000;
let consultando = false;

async function refrescarCatalogo() {
  if (consultando || document.visibilityState !== 'visible') return;
  consultando = true;
  try {
    const { ok, body } = await LibrosAPI.listar();
    if (ok && JSON.stringify(body.data) !== JSON.stringify(libros)) {
      libros = body.data;
      actualizarResumen();
      pintarTabla();
    }
  } catch (error) {
    // sin conexión: se reintenta en el siguiente ciclo
  } finally {
    consultando = false;
  }
}
setInterval(refrescarCatalogo, INTERVALO_TIEMPO_REAL);
document.addEventListener('visibilitychange', refrescarCatalogo); // al volver a la pestaña

// ---------- Inicio ----------
cargarLibros();
