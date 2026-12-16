# Biblioteca – Aplicación Web Full Stack con API REST

Proyecto de **Programación Web (NRC 36875) – Universidad de las Fuerzas Armadas ESPE**.
Gestión de libros de una biblioteca: listar, registrar, editar y eliminar (CRUD) desde una interfaz web y desde Postman.

**Integrantes:** Kevin Chalán · David · Ricardo

## Tecnologías

| Capa | Tecnología |
| --- | --- |
| Base de datos | MySQL 8 |
| Backend / API REST | Node.js + Express + mysql2 |
| Frontend | HTML5, CSS3, JavaScript (fetch) |
| Pruebas | Postman |
| Despliegue | Docker y Docker Compose (3 contenedores: db, backend, frontend con nginx) |

## Estructura

```
Desarrollo-de-una-Aplicaci-n-Web-Full-Stack-con-API-REST/
├── README.md
├── .gitignore                         # excluye .env y node_modules
├── docker-compose.yml                 # levanta db + backend + frontend
├── documentacion/
│   ├── Informe_Biblioteca.docx
│   ├── Presentacion_Biblioteca.pptx
│   └── capturas/                      # pruebas de Postman y acceso por IP
├── database/
│   └── biblioteca.sql                 # crea la BD, la tabla libros y datos de prueba
├── backend/
│   ├── Dockerfile                     # imagen del backend (Node 20)
│   ├── .dockerignore
│   ├── package.json
│   ├── .env.example                   # copiar como .env
│   └── src/
│       ├── server.js                  # arranca el servidor
│       ├── app.js                     # configuración de Express
│       ├── config/db.js               # conexión a MySQL
│       ├── routes/libros.routes.js    # rutas /api/libros
│       ├── controllers/libros.controller.js  # lógica CRUD
│       ├── validators/libro.validator.js     # validaciones del backend
│       └── middlewares/errores.js     # 404 y errores generales
├── frontend/
│   ├── Dockerfile                     # imagen del frontend (nginx)
│   ├── nginx.conf                     # sirve la página y reenvía /api/ a backend:3000
│   ├── index.html
│   ├── css/estilos.css
│   └── js/
│       ├── api.js                     # peticiones HTTP a la API
│       ├── validaciones.js            # validaciones del frontend
│       └── app.js                     # lógica de la interfaz
└── postman/
    └── API_Biblioteca.postman_collection.json
```

Cada parte se sube en su propia rama (`documentacion`, `backend`, `frontend`, ...) y se une a `main` con un Pull Request.

## Cómo ejecutarlo

### Opción A: con Docker (recomendada)

Requisitos: Docker Desktop encendido. No hace falta instalar Node ni MySQL.

```bash
docker compose up -d --build
```

Se crean tres contenedores que se comunican por **nombre**, no por IP ni `localhost`:

| Contenedor | Qué es | Acceso desde el equipo |
| --- | --- | --- |
| `biblioteca_frontend` | nginx: sirve la página y reenvía `/api/` a `backend:3000` | <http://localhost:8080> (abierto a la red) |
| `biblioteca_backend` | API Node.js + Express; se conecta a la base como `db:3306` | `http://localhost:3001/api/libros` (solo este equipo) |
| `biblioteca_db` | MySQL 8; carga `database/biblioteca.sql` la primera vez | `127.0.0.1:3307` (solo este equipo, para MySQL Workbench) |

- **Abrir la aplicación:** <http://localhost:8080>. La tabla se actualiza sola cada 2 segundos: si otra persona registra, edita o elimina un libro, se ve sin recargar la página.
- **Desde otro equipo de la misma red:** `http://IP_DEL_EQUIPO:8080` (ver la IP con `ipconfig`; en Windows hay que permitir el puerto 8080 en el firewall). Solo se ve el frontend: el backend y la base no son accesibles desde la red.
- **MySQL Workbench:** host `127.0.0.1`, puerto `3307`, usuario `root`, contraseña `biblioteca123` (se cambia con la variable `DB_PASSWORD`).
- **Apagar:** `docker compose down`. Para borrar también los datos: `docker compose down -v`.

### Opción B: sin Docker

1. **Base de datos.** Abrir MySQL Workbench (o la consola de MySQL) y ejecutar `database/biblioteca.sql`.
2. **Configurar el backend.**
   ```bash
   cd backend
   npm install
   ```
   Copiar `.env.example` como `.env` y poner la contraseña de MySQL en `DB_PASSWORD`.
3. **Iniciar la API.**
   ```bash
   npm start
   ```
   Debe aparecer: `API Biblioteca escuchando en http://localhost:3000`.
4. **Abrir la página.** Entrar a <http://localhost:3000> (la API también sirve el frontend).
   También funciona con Live Server en VS Code abriendo `frontend/index.html`.

## Endpoints

Base: `http://localhost:3001/api/libros` con Docker (o `http://localhost:3000/api/libros` con `npm start`). También se llega por el frontend: `http://localhost:8080/api/libros`.

| Método | Ruta | Descripción | Códigos |
| --- | --- | --- | --- |
| GET | `/api/libros` | Lista todos los libros | 200 |
| GET | `/api/libros/:id` | Consulta un libro | 200, 400, 404 |
| POST | `/api/libros` | Registra un libro | 201, 400, 409 |
| PUT | `/api/libros/:id` | Actualiza un libro | 200, 400, 404, 409 |
| DELETE | `/api/libros/:id` | Elimina un libro | 200, 400, 404 |

Ejemplo de cuerpo para POST y PUT:

```json
{
  "titulo": "El túnel",
  "autor": "Ernesto Sabato",
  "isbn": "9789500720380",
  "genero": "Novela",
  "anio_publicacion": 1948,
  "stock": 4
}
```

Formato de respuesta:

```json
{ "ok": true, "mensaje": "Libro registrado correctamente", "data": { "id": 11, "...": "..." } }
{ "ok": false, "mensaje": "Datos inválidos", "errores": [ { "campo": "stock", "mensaje": "El stock debe estar entre 1 y 10000" } ] }
```

## Validaciones (frontend y backend)

En el formulario, los campos año, stock e ISBN solo dejan escribir dígitos (el ISBN admite también guiones y X).

| Campo | Regla |
| --- | --- |
| titulo | Obligatorio, 2 a 150 caracteres |
| autor | Obligatorio, 3 a 100 caracteres, solo letras, espacios, puntos y guiones |
| isbn | Obligatorio, 10 o 13 dígitos (se aceptan guiones), único |
| genero | Obligatorio, uno de: Novela, Cuento, Poesía, Ensayo, Ciencia, Tecnología, Historia, Biografía, Infantil, Otro |
| anio_publicacion | Obligatorio, entero entre 1450 y el año actual |
| stock | Obligatorio, entero entre 1 y 10000 al registrar (al editar se permite 0, libro agotado) |

## Pruebas con Postman

1. En Postman: **Import** → seleccionar `postman/API_Biblioteca.postman_collection.json`.
2. Con el sistema encendido, clic derecho en la colección → **Run collection** → **Run**.
   La variable `baseUrl` de la colección es `http://localhost:3001/api` (Docker). Si se ejecuta sin Docker con `npm start`, cambiarla a `http://localhost:3000/api`.
3. Son 17 peticiones (5 correctas y 12 de error), cada una con pruebas automáticas del código de estado y de la respuesta.

> Ejecutar la colección en orden: la prueba 2 guarda el id del libro creado y las pruebas 3, 4, 5 y 16 lo usan.
