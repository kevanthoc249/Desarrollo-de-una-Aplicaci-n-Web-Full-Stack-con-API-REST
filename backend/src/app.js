// Configuración de la aplicación Express
const path = require('path');
const express = require('express');
const cors = require('cors');
const librosRoutes = require('./routes/libros.routes');
const { rutaNoEncontrada, manejadorErrores } = require('./middlewares/errores');

const app = express();

app.use(cors());            // permite peticiones desde el frontend (Live Server u otro puerto)
app.use(express.json());    // interpreta el body en formato JSON

// Frontend estático: abrir http://localhost:3000
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

// API REST
app.use('/api/libros', librosRoutes);

// Errores
app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
