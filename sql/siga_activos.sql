CREATE DATABASE IF NOT EXISTS siga_db;
USE siga_db;

CREATE TABLE IF NOT EXISTS usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  rol        ENUM('tecnico', 'admin', 'usuario') NOT NULL DEFAULT 'tecnico',
  creado_en  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS activos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  codigo        VARCHAR(30) NOT NULL UNIQUE,
  nombre        VARCHAR(120) NOT NULL,
  tipo          VARCHAR(60) NOT NULL,
  estado        ENUM('operativo', 'mantenimiento', 'fuera_servicio') NOT NULL DEFAULT 'operativo',
  registrado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS reportes_dano (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  activo_id   INT NOT NULL,
  tecnico_id  INT NULL,
  severidad   ENUM('critico', 'moderado', 'leve') NOT NULL,
  estado      ENUM('pendiente', 'en_proceso', 'resuelto') NOT NULL DEFAULT 'pendiente',
  descripcion TEXT,
  creado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (activo_id) REFERENCES activos(id) ON DELETE CASCADE,
  FOREIGN KEY (tecnico_id) REFERENCES usuarios(id) ON DELETE SET NULL
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS escaneos_qr (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  activo_id    INT NOT NULL,
  tecnico_id   INT NULL,
  duracion_seg DECIMAL(4, 2) NOT NULL DEFAULT 1.20,
  escaneado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (activo_id) REFERENCES activos(id) ON DELETE CASCADE,
  FOREIGN KEY (tecnico_id) REFERENCES usuarios(id) ON DELETE SET NULL
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS mantenimientos (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  activo_id        INT NOT NULL,
  tipo             ENUM('preventivo', 'correctivo') NOT NULL,
  fecha_programada DATE NOT NULL,
  FOREIGN KEY (activo_id) REFERENCES activos(id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;