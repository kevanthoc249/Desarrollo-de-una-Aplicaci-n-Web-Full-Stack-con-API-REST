// Comunicación con la API REST mediante fetch
// Si el front y la API comparten origen (Express en :3000 o nginx/Docker en :8080) se usa una ruta relativa;
// solo con Live Server (5500/5501) o abriendo el archivo directamente se apunta al backend en :3000.
const ORIGEN_EXTERNO = ['5500', '5501'].includes(window.location.port) || window.location.protocol === 'file:';
const API_URL = ORIGEN_EXTERNO
  ? 'http://localhost:3000/api/libros'
  : '/api/libros';

// Hace la petición y devuelve { status, body }. Lanza un error si el servidor no responde.
async function peticion(url, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...opciones
    });
  } catch (error) {
    throw new Error('No se pudo conectar con el servidor. ¿Está encendida la API?');
  }

  let body = null;
  try {
    body = await respuesta.json();
  } catch (error) {
    body = null;
  }
  return { status: respuesta.status, ok: respuesta.ok, body };
}

const LibrosAPI = {
  listar: () => peticion(API_URL),
  obtener: (id) => peticion(`${API_URL}/${id}`),
  crear: (libro) => peticion(API_URL, { method: 'POST', body: JSON.stringify(libro) }),
  actualizar: (id, libro) => peticion(`${API_URL}/${id}`, { method: 'PUT', body: JSON.stringify(libro) }),
  eliminar: (id) => peticion(`${API_URL}/${id}`, { method: 'DELETE' })
};
