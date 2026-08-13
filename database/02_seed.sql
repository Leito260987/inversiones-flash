-- =====================================================================
-- Sistema Integrado de Gestion Documentaria - INVERSIONES FLASH
-- Script 02: Datos semilla (catalogos + datos de prueba)
-- Ejecutar DESPUES de 01_schema.sql
-- =====================================================================

USE inversiones_flash;

-- Las inserciones de este script no provienen de una sesion de usuario:
-- se atribuyen al administrador una vez creado (ver SET al final del bloque).
SET @usuario_actual = NULL;

-- ---------------------------------------------------------------------
-- ROLES (RF8)
-- ---------------------------------------------------------------------
INSERT INTO rol (id_rol, nombre_rol, descripcion) VALUES
(1,'ADMINISTRADOR','Gestiona usuarios, roles y consulta la bitacora de auditoria'),
(2,'ANALISTA','Registra clientes, garantias y genera contratos de prestamo'),
(3,'CAJERO','Registra pagos de cuotas y consulta cronogramas');

-- ---------------------------------------------------------------------
-- SEDES
-- ---------------------------------------------------------------------
INSERT INTO sede (id_sede, nombre_sede, direccion, telefono, estado) VALUES
(1,'Sede Central','Av. Abancay 455, Cercado de Lima','014567890','ACTIVA'),
(2,'Sede Norte','Av. Tupac Amaru 1250, Comas','014567891','ACTIVA'),
(3,'Sede Sur','Av. Pachacutec 890, Villa El Salvador','014567892','ACTIVA');

-- ---------------------------------------------------------------------
-- USUARIOS (RF8 / RNF8)
-- Contrasenas hasheadas con BCrypt (coste 10). Credenciales de prueba:
--   admin     / Admin$2026
--   analista1 / Analista$2026     analista2 / Analista$2026
--   cajero1   / Cajero$2026       cajero2   / Cajero$2026
-- CAMBIAR TODAS LAS CONTRASENAS ANTES DE UN DESPLIEGUE REAL.
-- ---------------------------------------------------------------------
INSERT INTO usuario (id_usuario, usuario, password_hash, nombre_completo, id_rol, id_sede, estado) VALUES
(1,'admin',    '$2b$10$wb3MTrdoKpxJDdjGaptUIeC.x7MPIVVfCFnKAVS2K3Warpj0bEuwi','Carmen Rojas Delgado',   1,1,'ACTIVO'),
(2,'analista1','$2b$10$qV3sHCTlc3lmPaJGeBZHzu1mj9UKtLj9b5DD4QKl2Bz3VkPpbw6L6','Luis Paredes Quispe',    2,1,'ACTIVO'),
(3,'analista2','$2b$10$aI28SkmpAT4zmQeTGGQ5oejnAlBHeYd4o.qhMiSmuHXnitRQK4BTW','Ana Torres Mendoza',     2,2,'ACTIVO'),
(4,'cajero1',  '$2b$10$js4Sy/bUQemKOgYlLjUhYuvXGH00uRt8lfC2dDQ1TX3XHOqmuhkiG','Jorge Ramirez Salas',    3,1,'ACTIVO'),
(5,'cajero2',  '$2b$10$metY/pJeogHSqoXvmBalx.HZlXunGoOKbhfHfWZ2rv/YBYyh1a19O','Rosa Chavez Huaman',     3,3,'ACTIVO');

-- A partir de aqui las operaciones se auditan como ejecutadas por el administrador.
SET @usuario_actual = 1;

-- ---------------------------------------------------------------------
-- CLIENTES (RF1)
-- ---------------------------------------------------------------------
INSERT INTO cliente (id_cliente, dni, nombres, apellidos, telefono, email, direccion, estado) VALUES
(1,'44125896','Maria Elena','Vasquez Prado','987654321','mvasquez@correo.com','Jr. Puno 320, Lima','ACTIVO'),
(2,'40782315','Pedro Antonio','Silva Cordova','912345678','psilva@correo.com','Av. Brasil 1420, Brena','ACTIVO'),
(3,'72519034','Lucia Fernanda','Ramos Aguilar','956781234','lramos@correo.com','Calle Los Pinos 55, Comas','ACTIVO'),
(4,'09456127','Jose Manuel','Huaman Ccahuana','943210987','jhuaman@correo.com','Av. El Sol 210, VES','ACTIVO'),
(5,'46803571','Carla Patricia','Nunez Zapata','921456783','cnunez@correo.com','Jr. Ancash 780, Lima','ACTIVO'),
(6,'71264859','Miguel Angel','Flores Ttito','934567812','mflores@correo.com','Av. Universitaria 3300, SMP','ACTIVO'),
(7,'43097612','Sandra Milagros','Ochoa Reyes','918273645',NULL,'Calle Union 145, Comas','INACTIVO');

-- ---------------------------------------------------------------------
-- GARANTIAS (RF2)
-- ---------------------------------------------------------------------
INSERT INTO garantia (id_garantia, id_cliente, tipo, descripcion, valor, estado) VALUES
(1,1,'JOYA','Cadena de oro 18k, 25 gramos, con dije',              2400.00,'VINCULADA'),
(2,2,'ARTEFACTO','Laptop Lenovo IdeaPad 15, Core i5, 16GB RAM',     4200.00,'VINCULADA'),
(3,3,'JOYA','Par de aretes de oro 18k con circonias',               1300.00,'VINCULADA'),
(4,4,'VEHICULO','Motocicleta Honda CB125, placa M3K-215, ano 2021',  7500.00,'DEVUELTA'),
(5,5,'ARTEFACTO','Televisor LG OLED 55 pulgadas',                    3400.00,'REMATADA'),
(6,6,'JOYA','Anillo de oro 21k con rubi',                            1800.00,'CUSTODIA'),
(7,1,'ARTEFACTO','Consola PlayStation 5 con dos mandos',             2100.00,'CUSTODIA');

-- ---------------------------------------------------------------------
-- CONTRATOS (RF3) - tasa = Tasa Efectiva Mensual en porcentaje
-- ---------------------------------------------------------------------
INSERT INTO contrato (id_contrato, numero_contrato, id_cliente, id_garantia, id_sede, id_usuario, monto, tasa, plazo_meses, fecha_emision, estado) VALUES
(1,'CT-2026-000001',1,1,1,2,1500.00,5.00, 6,'2026-02-10','VIGENTE'),
(2,'CT-2026-000002',2,2,1,2,3000.00,4.50,12,'2026-03-05','VIGENTE'),
(3,'CT-2026-000003',3,3,2,3, 800.00,6.00, 3,'2026-06-20','VIGENTE'),
(4,'CT-2026-000004',4,4,2,3,5000.00,4.00,12,'2025-08-15','CANCELADO'),
(5,'CT-2026-000005',5,5,3,2,2200.00,5.50, 6,'2026-01-20','INSOLUTO');

-- ---------------------------------------------------------------------
-- CRONOGRAMA DE PAGOS (RF4) - sistema frances de amortizacion
-- Generado con la misma formula que AmortizacionCalculator.java
-- ---------------------------------------------------------------------
INSERT INTO cronograma_pago (id_contrato,num_cuota,fecha_venc,monto_cuota,amortizacion,interes,saldo_capital,saldo_pendiente,estado) VALUES
(1,1,'2026-03-10',295.53,220.53,75.00,1279.47,0.00,'PAGADA'),
(1,2,'2026-04-10',295.53,231.56,63.97,1047.91,0.00,'PAGADA'),
(1,3,'2026-05-10',295.53,243.13,52.40,804.78,0.00,'PAGADA'),
(1,4,'2026-06-10',295.53,255.29,40.24,549.49,295.53,'VENCIDA'),
(1,5,'2026-07-10',295.53,268.06,27.47,281.43,295.53,'VENCIDA'),
(1,6,'2026-08-10',295.50,281.43,14.07,0.00,295.50,'PENDIENTE'),
(2,1,'2026-04-05',329.00,194.00,135.00,2806.00,0.00,'PAGADA'),
(2,2,'2026-05-05',329.00,202.73,126.27,2603.27,0.00,'PAGADA'),
(2,3,'2026-06-05',329.00,211.85,117.15,2391.42,0.00,'PAGADA'),
(2,4,'2026-07-05',329.00,221.39,107.61,2170.03,0.00,'PAGADA'),
(2,5,'2026-08-05',329.00,231.35,97.65,1938.68,329.00,'VENCIDA'),
(2,6,'2026-09-05',329.00,241.76,87.24,1696.92,329.00,'PENDIENTE'),
(2,7,'2026-10-05',329.00,252.64,76.36,1444.28,329.00,'PENDIENTE'),
(2,8,'2026-11-05',329.00,264.01,64.99,1180.27,329.00,'PENDIENTE'),
(2,9,'2026-12-05',329.00,275.89,53.11,904.38,329.00,'PENDIENTE'),
(2,10,'2027-01-05',329.00,288.30,40.70,616.08,329.00,'PENDIENTE'),
(2,11,'2027-02-05',329.00,301.28,27.72,314.80,329.00,'PENDIENTE'),
(2,12,'2027-03-05',328.97,314.80,14.17,0.00,328.97,'PENDIENTE'),
(3,1,'2026-07-20',299.29,251.29,48.00,548.71,0.00,'PAGADA'),
(3,2,'2026-08-20',299.29,266.37,32.92,282.34,299.29,'PENDIENTE'),
(3,3,'2026-09-20',299.28,282.34,16.94,0.00,299.28,'PENDIENTE'),
(4,1,'2025-09-15',532.76,332.76,200.00,4667.24,0.00,'PAGADA'),
(4,2,'2025-10-15',532.76,346.07,186.69,4321.17,0.00,'PAGADA'),
(4,3,'2025-11-15',532.76,359.91,172.85,3961.26,0.00,'PAGADA'),
(4,4,'2025-12-15',532.76,374.31,158.45,3586.95,0.00,'PAGADA'),
(4,5,'2026-01-15',532.76,389.28,143.48,3197.67,0.00,'PAGADA'),
(4,6,'2026-02-15',532.76,404.85,127.91,2792.82,0.00,'PAGADA'),
(4,7,'2026-03-15',532.76,421.05,111.71,2371.77,0.00,'PAGADA'),
(4,8,'2026-04-15',532.76,437.89,94.87,1933.88,0.00,'PAGADA'),
(4,9,'2026-05-15',532.76,455.40,77.36,1478.48,0.00,'PAGADA'),
(4,10,'2026-06-15',532.76,473.62,59.14,1004.86,0.00,'PAGADA'),
(4,11,'2026-07-15',532.76,492.57,40.19,512.29,0.00,'PAGADA'),
(4,12,'2026-08-15',532.78,512.29,20.49,0.00,0.00,'PAGADA'),
(5,1,'2026-02-20',440.39,319.39,121.00,1880.61,0.00,'PAGADA'),
(5,2,'2026-03-20',440.39,336.96,103.43,1543.65,440.39,'VENCIDA'),
(5,3,'2026-04-20',440.39,355.49,84.90,1188.16,440.39,'VENCIDA'),
(5,4,'2026-05-20',440.39,375.04,65.35,813.12,440.39,'VENCIDA'),
(5,5,'2026-06-20',440.39,395.67,44.72,417.45,440.39,'VENCIDA'),
(5,6,'2026-07-20',440.41,417.45,22.96,0.00,440.41,'VENCIDA');

INSERT INTO pago (numero_recibo,id_cuota,id_usuario,monto_pagado,mora_aplicada,dias_atraso,fecha_pago) VALUES
('RC-2026-000001',1,4,295.53,0.00,0,'2026-03-10 10:16:00'),
('RC-2026-000002',2,4,295.53,0.00,0,'2026-04-10 10:17:00'),
('RC-2026-000003',3,4,295.53,0.00,0,'2026-05-10 10:18:00'),
('RC-2026-000004',7,4,329.00,0.00,0,'2026-04-05 10:16:00'),
('RC-2026-000005',8,4,329.00,0.00,0,'2026-05-05 10:17:00'),
('RC-2026-000006',9,4,329.00,0.00,0,'2026-06-05 10:18:00'),
('RC-2026-000007',10,4,329.00,0.00,0,'2026-07-05 10:19:00'),
('RC-2026-000008',19,5,299.29,0.00,0,'2026-07-20 10:16:00'),
('RC-2026-000009',22,5,532.76,0.00,0,'2025-09-15 10:16:00'),
('RC-2026-000010',23,5,532.76,0.00,0,'2025-10-15 10:17:00'),
('RC-2026-000011',24,5,532.76,0.00,0,'2025-11-15 10:18:00'),
('RC-2026-000012',25,5,532.76,0.00,0,'2025-12-15 10:19:00'),
('RC-2026-000013',26,5,532.76,0.00,0,'2026-01-15 10:20:00'),
('RC-2026-000014',27,5,532.76,0.00,0,'2026-02-15 10:21:00'),
('RC-2026-000015',28,5,532.76,0.00,0,'2026-03-15 10:22:00'),
('RC-2026-000016',29,5,532.76,0.00,0,'2026-04-15 10:23:00'),
('RC-2026-000017',30,5,532.76,0.00,0,'2026-05-15 10:24:00'),
('RC-2026-000018',31,5,532.76,0.00,0,'2026-06-15 10:25:00'),
('RC-2026-000019',32,5,532.76,0.00,0,'2026-07-15 10:26:00'),
('RC-2026-000020',33,5,532.78,0.00,0,'2026-08-15 10:27:00'),
('RC-2026-000021',34,4,440.39,0.00,0,'2026-02-20 10:16:00');

-- ---------------------------------------------------------------------
-- Verificacion rapida
-- ---------------------------------------------------------------------
SELECT 'clientes' AS tabla, COUNT(*) AS filas FROM cliente
UNION ALL SELECT 'garantias',  COUNT(*) FROM garantia
UNION ALL SELECT 'contratos',  COUNT(*) FROM contrato
UNION ALL SELECT 'cuotas',     COUNT(*) FROM cronograma_pago
UNION ALL SELECT 'pagos',      COUNT(*) FROM pago
UNION ALL SELECT 'auditoria',  COUNT(*) FROM auditoria;
