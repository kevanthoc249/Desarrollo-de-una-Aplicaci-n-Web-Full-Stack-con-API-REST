-- =====================================================================
-- Proyecto: Aplicación Web Full Stack con API REST - Biblioteca
-- Asignatura: Programación Web (NRC 36875) - ESPE
-- Motor: MySQL 8.x
-- Descripción: crea la base de datos, la tabla "libros" y datos de prueba
-- =====================================================================

SET NAMES utf8mb4;

DROP DATABASE IF EXISTS biblioteca_db;
CREATE DATABASE biblioteca_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE biblioteca_db;

-- ---------------------------------------------------------------------
-- Tabla: libros (8 campos, PK autoincremental)
-- ---------------------------------------------------------------------
CREATE TABLE libros (
  id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  titulo           VARCHAR(150)  NOT NULL,
  autor            VARCHAR(100)  NOT NULL,
  isbn             VARCHAR(13)   NOT NULL,
  genero           VARCHAR(30)   NOT NULL,
  anio_publicacion SMALLINT      NOT NULL,
  stock            INT UNSIGNED  NOT NULL DEFAULT 0,
  fecha_registro   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_libros PRIMARY KEY (id),
  CONSTRAINT uq_libros_isbn UNIQUE (isbn),
  CONSTRAINT ck_libros_isbn   CHECK (CHAR_LENGTH(isbn) IN (10, 13)),
  CONSTRAINT ck_libros_anio   CHECK (anio_publicacion BETWEEN 1450 AND 2100),
  CONSTRAINT ck_libros_stock  CHECK (stock <= 10000),
  CONSTRAINT ck_libros_genero CHECK (genero IN (
    'Novela', 'Cuento', 'Poesía', 'Ensayo', 'Ciencia', 'Tecnología',
    'Historia', 'Biografía', 'Infantil', 'Otro'
  ))
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- Datos de prueba
-- ---------------------------------------------------------------------
INSERT INTO libros (titulo, autor, isbn, genero, anio_publicacion, stock) VALUES
('Cien años de soledad',            'Gabriel García Márquez', '9780307474728', 'Novela',     1967, 5),
('Huasipungo',                      'Jorge Icaza',            '9788437613581', 'Novela',     1934, 3),
('La ciudad y los perros',          'Mario Vargas Llosa',     '9788420412146', 'Novela',     1963, 4),
('Ficciones',                       'Jorge Luis Borges',      '9788420633114', 'Cuento',     1944, 2),
('Veinte poemas de amor',           'Pablo Neruda',           '9788437604572', 'Poesía',     1924, 6),
('Breve historia del tiempo',       'Stephen Hawking',        '9788498921922', 'Ciencia',    1988, 3),
('Clean Code',                      'Robert C. Martin',       '9780132350884', 'Tecnología', 2008, 7),
('JavaScript: The Good Parts',      'Douglas Crockford',      '9780596517748', 'Tecnología', 2008, 4),
('El principito',                   'Antoine de Saint-Exupéry','9788478887194','Infantil',   1943, 8),
('Las venas abiertas de América Latina', 'Eduardo Galeano',   '9788432311451', 'Historia',   1971, 2);

-- Verificación
SELECT * FROM libros;
