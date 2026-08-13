-- =====================================================================
-- Sistema Integrado de Gestion Documentaria - INVERSIONES FLASH
-- Script 01: Esquema fisico (DDL)
-- Motor      : MySQL 8.0.13+ / InnoDB
-- Charset    : utf8mb4 (RNF4 - soporte de tildes y caracteres especiales)
-- Cobertura  : RF1-RF10, RNF3, RNF4, RNF8
-- =====================================================================

DROP DATABASE IF EXISTS inversiones_flash;
CREATE DATABASE inversiones_flash
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;
USE inversiones_flash;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- 1. TABLAS MAESTRAS
-- =====================================================================

-- RF8 - Catalogo de roles del sistema
CREATE TABLE rol (
  id_rol      INT AUTO_INCREMENT PRIMARY KEY,
  nombre_rol  VARCHAR(30) NOT NULL,
  descripcion VARCHAR(150),
  CONSTRAINT uq_rol_nombre UNIQUE (nombre_rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- RF9 - Sedes: permiten filtrar consultas y reportes por sucursal
CREATE TABLE sede (
  id_sede     INT AUTO_INCREMENT PRIMARY KEY,
  nombre_sede VARCHAR(50) NOT NULL,
  direccion   VARCHAR(150),
  telefono    VARCHAR(20),
  estado      ENUM('ACTIVA','INACTIVA') NOT NULL DEFAULT 'ACTIVA',
  CONSTRAINT uq_sede_nombre UNIQUE (nombre_sede)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- RF8 / RNF1 / RNF8 - Usuarios con password BCrypt (nunca en texto plano)
CREATE TABLE usuario (
  id_usuario     INT AUTO_INCREMENT PRIMARY KEY,
  usuario        VARCHAR(50)  NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,          -- BCrypt: $2a$/$2b$ + 60 caracteres
  nombre_completo VARCHAR(150) NOT NULL,
  id_rol         INT NOT NULL,
  id_sede        INT NOT NULL,
  estado         ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_usuario_login UNIQUE (usuario),
  CONSTRAINT fk_usuario_rol  FOREIGN KEY (id_rol)  REFERENCES rol(id_rol)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_usuario_sede FOREIGN KEY (id_sede) REFERENCES sede(id_sede)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 2. TABLAS OPERATIVAS
-- =====================================================================

-- RF1 - Registro de clientes. El estado INACTIVO implementa la "baja logica":
--       nunca se borra un cliente que ya tiene contratos (trazabilidad).
CREATE TABLE cliente (
  id_cliente     INT AUTO_INCREMENT PRIMARY KEY,
  dni            VARCHAR(8)   NOT NULL,
  nombres        VARCHAR(100) NOT NULL,
  apellidos      VARCHAR(100) NOT NULL,
  telefono       VARCHAR(20),
  email          VARCHAR(100),
  direccion      VARCHAR(150),
  estado         ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO',
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cliente_dni UNIQUE (dni),
  CONSTRAINT chk_cliente_dni CHECK (dni REGEXP '^[0-9]{8}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- RF2 - Garantias en custodia. El estado modela el ciclo de vida del bien.
CREATE TABLE garantia (
  id_garantia     INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente      INT NOT NULL,
  tipo            VARCHAR(50)   NOT NULL,        -- JOYA, ARTEFACTO, VEHICULO, OTRO
  descripcion     VARCHAR(255),
  valor           DECIMAL(12,2) NOT NULL,
  estado          ENUM('CUSTODIA','VINCULADA','DEVUELTA','REMATADA')
                    NOT NULL DEFAULT 'CUSTODIA',
  fecha_ingreso   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_garantia_cliente FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_garantia_valor CHECK (valor > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- RF3 - Contrato de prestamo. tasa = Tasa Efectiva Mensual expresada en % (ej. 5.00).
CREATE TABLE contrato (
  id_contrato    INT AUTO_INCREMENT PRIMARY KEY,
  numero_contrato VARCHAR(20) NOT NULL,          -- formato CT-YYYY-000001
  id_cliente     INT NOT NULL,
  id_garantia    INT NOT NULL,
  id_sede        INT NOT NULL,
  id_usuario     INT NOT NULL,                   -- analista que emitio el contrato
  monto          DECIMAL(12,2) NOT NULL,
  tasa           DECIMAL(5,2)  NOT NULL,
  plazo_meses    INT NOT NULL,
  fecha_emision  DATE NOT NULL DEFAULT (CURRENT_DATE),
  estado         ENUM('VIGENTE','CANCELADO','INSOLUTO') NOT NULL DEFAULT 'VIGENTE',
  CONSTRAINT uq_contrato_numero UNIQUE (numero_contrato),
  CONSTRAINT uq_contrato_garantia UNIQUE (id_garantia),   -- una garantia = un contrato vigente
  CONSTRAINT fk_contrato_cliente  FOREIGN KEY (id_cliente)  REFERENCES cliente(id_cliente)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_contrato_garantia FOREIGN KEY (id_garantia) REFERENCES garantia(id_garantia)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_contrato_sede     FOREIGN KEY (id_sede)     REFERENCES sede(id_sede)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_contrato_usuario  FOREIGN KEY (id_usuario)  REFERENCES usuario(id_usuario)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_contrato_monto CHECK (monto > 0),
  CONSTRAINT chk_contrato_tasa  CHECK (tasa >= 0 AND tasa <= 100),
  CONSTRAINT chk_contrato_plazo CHECK (plazo_meses > 0 AND plazo_meses <= 60)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- RF4 / RF6 - Cronograma de cuotas generado por el sistema frances de amortizacion.
--             saldo_pendiente permite el control de pagos parciales en tiempo real (RF5).
CREATE TABLE cronograma_pago (
  id_cuota        INT AUTO_INCREMENT PRIMARY KEY,
  id_contrato     INT NOT NULL,
  num_cuota       INT NOT NULL,
  fecha_venc      DATE NOT NULL,
  monto_cuota     DECIMAL(12,2) NOT NULL,
  amortizacion    DECIMAL(12,2) NOT NULL,
  interes         DECIMAL(12,2) NOT NULL,
  saldo_capital   DECIMAL(12,2) NOT NULL,
  saldo_pendiente DECIMAL(12,2) NOT NULL,
  estado          ENUM('PENDIENTE','PAGADA','VENCIDA') NOT NULL DEFAULT 'PENDIENTE',
  CONSTRAINT uq_cuota_contrato_num UNIQUE (id_contrato, num_cuota),
  CONSTRAINT fk_cronograma_contrato FOREIGN KEY (id_contrato) REFERENCES contrato(id_contrato)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_cuota_num   CHECK (num_cuota > 0),
  CONSTRAINT chk_cuota_monto CHECK (monto_cuota > 0),
  CONSTRAINT chk_cuota_saldo CHECK (saldo_pendiente >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- RF5 / RF6 - Pagos registrados por el cajero, con la mora calculada al momento.
CREATE TABLE pago (
  id_pago       INT AUTO_INCREMENT PRIMARY KEY,
  numero_recibo VARCHAR(20) NOT NULL,            -- formato RC-YYYY-000001
  id_cuota      INT NOT NULL,
  id_usuario    INT NOT NULL,                    -- cajero que registro el pago
  monto_pagado  DECIMAL(12,2) NOT NULL,
  mora_aplicada DECIMAL(12,2) NOT NULL DEFAULT 0,
  dias_atraso   INT NOT NULL DEFAULT 0,
  fecha_pago    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_pago_recibo UNIQUE (numero_recibo),
  CONSTRAINT fk_pago_cuota   FOREIGN KEY (id_cuota)   REFERENCES cronograma_pago(id_cuota)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_pago_usuario FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_pago_monto CHECK (monto_pagado > 0),
  CONSTRAINT chk_pago_mora  CHECK (mora_aplicada >= 0),
  CONSTRAINT chk_pago_dias  CHECK (dias_atraso >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- RF10 - Bitacora inmutable. El backend la expone SOLO en modo lectura (GET).
-- id_usuario admite NULL: si una operacion se ejecuta fuera de una sesion de
-- aplicacion (script de mantenimiento, carga masiva), el trigger igual debe
-- poder registrar el evento en lugar de abortar la transaccion.
CREATE TABLE auditoria (
  id_auditoria   INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario     INT NULL,
  accion         ENUM('INSERT','UPDATE','DELETE','LOGIN','LOGOUT') NOT NULL,
  tabla_afectada VARCHAR(50) NOT NULL,
  id_registro    INT NULL,                       -- PK del registro afectado
  detalle        VARCHAR(255),
  fecha_hora     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_auditoria_usuario FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 3. INDICES DE DESEMPENO (RNF3 - respuesta <= 3 s; RF9 - busqueda global)
-- =====================================================================

CREATE INDEX idx_cliente_dni       ON cliente(dni);
CREATE INDEX idx_cliente_apellidos ON cliente(apellidos, nombres);
CREATE INDEX idx_cliente_estado    ON cliente(estado);

CREATE INDEX idx_garantia_cliente  ON garantia(id_cliente, estado);

CREATE INDEX idx_contrato_cliente  ON contrato(id_cliente);
CREATE INDEX idx_contrato_sede     ON contrato(id_sede, estado);
CREATE INDEX idx_contrato_numero   ON contrato(numero_contrato);
CREATE INDEX idx_contrato_emision  ON contrato(fecha_emision);

CREATE INDEX idx_cronograma_venc     ON cronograma_pago(fecha_venc, estado);
CREATE INDEX idx_cronograma_contrato ON cronograma_pago(id_contrato, num_cuota);

CREATE INDEX idx_pago_fecha   ON pago(fecha_pago);
CREATE INDEX idx_pago_usuario ON pago(id_usuario, fecha_pago);

CREATE INDEX idx_auditoria_usuario ON auditoria(id_usuario, fecha_hora);
CREATE INDEX idx_auditoria_tabla   ON auditoria(tabla_afectada, fecha_hora);

-- =====================================================================
-- 4. TRIGGERS DE AUDITORIA AUTOMATICA (RF10 / CU009)
-- ---------------------------------------------------------------------
-- El backend ejecuta  SET @usuario_actual = :idUsuario  al abrir cada
-- transaccion de escritura (ver AuditoriaContextAspect en el backend).
-- Si la variable no esta seteada, el trigger registra NULL en id_usuario.
-- =====================================================================

DELIMITER $$

-- ---------- CLIENTE (RF1) ----------
CREATE TRIGGER trg_cliente_ai AFTER INSERT ON cliente FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'INSERT', 'cliente', NEW.id_cliente,
          CONCAT('DNI ', NEW.dni, ' - ', NEW.apellidos, ', ', NEW.nombres));
END$$

CREATE TRIGGER trg_cliente_au AFTER UPDATE ON cliente FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'UPDATE', 'cliente', NEW.id_cliente,
          CONCAT('DNI ', NEW.dni, ' | estado ', OLD.estado, ' -> ', NEW.estado));
END$$

CREATE TRIGGER trg_cliente_ad AFTER DELETE ON cliente FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'DELETE', 'cliente', OLD.id_cliente, CONCAT('DNI ', OLD.dni));
END$$

-- ---------- GARANTIA (RF2) ----------
CREATE TRIGGER trg_garantia_ai AFTER INSERT ON garantia FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'INSERT', 'garantia', NEW.id_garantia,
          CONCAT(NEW.tipo, ' - valor ', NEW.valor));
END$$

CREATE TRIGGER trg_garantia_au AFTER UPDATE ON garantia FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'UPDATE', 'garantia', NEW.id_garantia,
          CONCAT('estado ', OLD.estado, ' -> ', NEW.estado));
END$$

CREATE TRIGGER trg_garantia_ad AFTER DELETE ON garantia FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'DELETE', 'garantia', OLD.id_garantia, OLD.tipo);
END$$

-- ---------- CONTRATO (RF3) ----------
-- El contrato guarda su propio id_usuario emisor: se usa como respaldo
-- cuando la variable de sesion no esta disponible.
CREATE TRIGGER trg_contrato_ai AFTER INSERT ON contrato FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (IFNULL(@usuario_actual, NEW.id_usuario), 'INSERT', 'contrato', NEW.id_contrato,
          CONCAT(NEW.numero_contrato, ' - monto ', NEW.monto, ' - plazo ', NEW.plazo_meses, 'm'));
END$$

CREATE TRIGGER trg_contrato_au AFTER UPDATE ON contrato FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (IFNULL(@usuario_actual, NEW.id_usuario), 'UPDATE', 'contrato', NEW.id_contrato,
          CONCAT(NEW.numero_contrato, ' | estado ', OLD.estado, ' -> ', NEW.estado));
END$$

CREATE TRIGGER trg_contrato_ad AFTER DELETE ON contrato FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'DELETE', 'contrato', OLD.id_contrato, OLD.numero_contrato);
END$$

-- ---------- PAGO (RF5) ----------
CREATE TRIGGER trg_pago_ai AFTER INSERT ON pago FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (NEW.id_usuario, 'INSERT', 'pago', NEW.id_pago,
          CONCAT(NEW.numero_recibo, ' - pagado ', NEW.monto_pagado, ' - mora ', NEW.mora_aplicada));
END$$

CREATE TRIGGER trg_pago_ad AFTER DELETE ON pago FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (OLD.id_usuario, 'DELETE', 'pago', OLD.id_pago, OLD.numero_recibo);
END$$

-- ---------- USUARIO (RF8) ----------
CREATE TRIGGER trg_usuario_ai AFTER INSERT ON usuario FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'INSERT', 'usuario', NEW.id_usuario, NEW.usuario);
END$$

CREATE TRIGGER trg_usuario_au AFTER UPDATE ON usuario FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'UPDATE', 'usuario', NEW.id_usuario,
          CONCAT(NEW.usuario, ' | estado ', OLD.estado, ' -> ', NEW.estado));
END$$

CREATE TRIGGER trg_usuario_ad AFTER DELETE ON usuario FOR EACH ROW
BEGIN
  INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, detalle)
  VALUES (@usuario_actual, 'DELETE', 'usuario', OLD.id_usuario, OLD.usuario);
END$$

DELIMITER ;

-- =====================================================================
-- 5. VISTAS PARA REPORTES (RF7 / CU007)
-- =====================================================================

-- Recaudacion por sede y mes
CREATE OR REPLACE VIEW v_recaudacion_sede AS
SELECT s.id_sede,
       s.nombre_sede,
       DATE_FORMAT(p.fecha_pago, '%Y-%m')      AS periodo,
       COUNT(p.id_pago)                        AS total_pagos,
       SUM(p.monto_pagado)                     AS total_recaudado,
       SUM(p.mora_aplicada)                    AS total_mora
FROM pago p
JOIN cronograma_pago cp ON cp.id_cuota   = p.id_cuota
JOIN contrato c         ON c.id_contrato = cp.id_contrato
JOIN sede s             ON s.id_sede     = c.id_sede
GROUP BY s.id_sede, s.nombre_sede, periodo;

-- Clientes en mora: cuotas vencidas y no pagadas
CREATE OR REPLACE VIEW v_clientes_mora AS
SELECT cl.id_cliente,
       cl.dni,
       CONCAT(cl.apellidos, ', ', cl.nombres)     AS cliente,
       cl.telefono,
       s.nombre_sede,
       c.numero_contrato,
       cp.num_cuota,
       cp.fecha_venc,
       cp.saldo_pendiente,
       DATEDIFF(CURDATE(), cp.fecha_venc)         AS dias_atraso
FROM cronograma_pago cp
JOIN contrato c  ON c.id_contrato = cp.id_contrato
JOIN cliente  cl ON cl.id_cliente = c.id_cliente
JOIN sede     s  ON s.id_sede     = c.id_sede
WHERE cp.estado <> 'PAGADA'
  AND cp.fecha_venc < CURDATE();

-- Estado consolidado de cada contrato
CREATE OR REPLACE VIEW v_estado_contrato AS
SELECT c.id_contrato,
       c.numero_contrato,
       cl.dni,
       CONCAT(cl.apellidos, ', ', cl.nombres) AS cliente,
       s.nombre_sede,
       c.monto,
       c.tasa,
       c.plazo_meses,
       c.fecha_emision,
       c.estado,
       COUNT(cp.id_cuota)                                              AS cuotas_totales,
       SUM(cp.estado = 'PAGADA')                                       AS cuotas_pagadas,
       COALESCE(SUM(cp.saldo_pendiente), 0)                            AS saldo_total
FROM contrato c
JOIN cliente cl        ON cl.id_cliente  = c.id_cliente
JOIN sede s            ON s.id_sede      = c.id_sede
LEFT JOIN cronograma_pago cp ON cp.id_contrato = c.id_contrato
GROUP BY c.id_contrato, c.numero_contrato, cl.dni, cliente, s.nombre_sede,
         c.monto, c.tasa, c.plazo_meses, c.fecha_emision, c.estado;

-- =====================================================================
-- 6. EVENTO PROGRAMADO: marcar cuotas vencidas (RF6)
-- Requiere event_scheduler = ON en my.cnf
-- =====================================================================

SET GLOBAL event_scheduler = ON;

DELIMITER $$
CREATE EVENT IF NOT EXISTS ev_marcar_cuotas_vencidas
ON SCHEDULE EVERY 1 DAY
STARTS (TIMESTAMP(CURRENT_DATE) + INTERVAL 1 DAY)
DO
BEGIN
  UPDATE cronograma_pago
     SET estado = 'VENCIDA'
   WHERE estado = 'PENDIENTE'
     AND fecha_venc < CURDATE();
END$$
DELIMITER ;

-- =====================================================================
-- 7. USUARIO DE APLICACION (RNF8 - minimo privilegio)
-- Ajustar la contrasena antes de desplegar en produccion.
-- =====================================================================

CREATE USER IF NOT EXISTS 'flash_app'@'%' IDENTIFIED BY 'CambiarEnProduccion#2026';
GRANT SELECT, INSERT, UPDATE, DELETE ON inversiones_flash.* TO 'flash_app'@'%';
FLUSH PRIVILEGES;
