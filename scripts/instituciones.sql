-- Infancias: 8 hospitales con dirección validada por las APIs municipales.
-- Todos los domicilios de la lista fueron validados.
-- Ejecutar manualmente sobre la base de Infancias; no fue ejecutado durante la generación.
-- Requiere los catálogos existentes Hospital Municipal y Rosario/Santa Fe.
-- Los catálogos territoriales usan los IDs oficiales, igual que crear_domicilio_validado.
-- No modifica instituciones existentes. Omite coincidencias exactas por nombre, tipo y domicilio.
-- Los IDs y nombres territoriales ya existentes se conservan, igual que get_or_create del sistema.
-- Los teléfonos quedan en los archivos TXT/JSON porque no tienen columna en institucion.
SET NAMES utf8mb4;
START TRANSACTION;
SET @tipo_centro = (SELECT id FROM tipo_institucion WHERE nombre = 'Hospital Municipal');
SET @departamento_rosario = (SELECT d.id FROM departamento d JOIN provincia p ON p.id = d.id_provincia WHERE UPPER(TRIM(d.nombre)) = 'ROSARIO' AND UPPER(TRIM(p.nombre)) = 'SANTA FE');

INSERT INTO `barrio` (`id`, `nombre`) SELECT 3, 'ALBERDI' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 3);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 15, 'CENTRO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 15);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 16, 'CINCO ESQUINAS' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 16);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 29, 'ECHESORTU' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 29);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 30, 'ESPAÑA Y HOSPITALES' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 30);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 39, 'ROQUE SAENZ PEÑA' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 39);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 43, 'DEL ABASTO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 43);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 1, 'NORTE' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 1);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 3, 'CENTRO' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 3);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 4, 'SUR' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 4);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 6, 'OESTE' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 6);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 2, 'Centro' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 2);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 5, 'Abasto' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 5);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 6, 'Echesortu' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 6);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 13, 'Alberdi' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 13);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 19, 'Roque Saenz Peña' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 19);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 40, 'España y Hospitales' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 40);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 41, 'Cinco Esquinas' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 41);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 2, 'Comisaría 2' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 2);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 5, 'Comisaría 5' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 5);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 6, 'Comisaría 6' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 6);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 10, 'Comisaría 10' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 10);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 11, 'Comisaría 11' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 11);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 13, 'Comisaría 13' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 13);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 9, 'Alberdi' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 9);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 32, 'La República' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 32);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 51, 'Pellegrini' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 51);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 53, 'Solidaridad Social' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 53);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 54, 'Acera' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 54);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 77, 'Saladillo Sud' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 77);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 102, 'Dr. Ernesto Sábato' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 102);

-- 01. Centro De Especialidades Médicas Ambulatorias Rosario (CEMAR) — SAN LUIS 2020
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Centro De Especialidades Médicas Ambulatorias Rosario (CEMAR)' AND i.id_tipo = @tipo_centro AND d.nombre = 'SAN LUIS 2020' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 85750, 2020, 0, '', NULL, NULL, 5439081.847419366, 6354948.336701104, 3, 102, 15, 2, 25, 2709, NULL, 2, 'Rosario', 5439081.847419365, 6354948.3367011035, -32.94662945514726, -60.65145949746138 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'SAN LUIS 2020', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Centro De Especialidades Médicas Ambulatorias Rosario (CEMAR)', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 02. De Emergencias Clemente Álvarez — PELLEGRINI CARLOS 3205
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'De Emergencias Clemente Álvarez' AND i.id_tipo = @tipo_centro AND d.nombre = 'PELLEGRINI CARLOS 3205' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 76650, 3205, 0, '', NULL, NULL, 5437370.868869522, 6354305.987419612, 6, 51, 16, 13, 32, 3426, NULL, 41, 'Rosario', 5437370.868869522, 6354305.987419611, -32.95232428329784, -60.66979933217788 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'PELLEGRINI CARLOS 3205', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'De Emergencias Clemente Álvarez', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 03. De Niños Víctor J. Vilela — VIRASORO GRAL. BENJAMIN 1855
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'De Niños Víctor J. Vilela' AND i.id_tipo = @tipo_centro AND d.nombre = 'VIRASORO GRAL. BENJAMIN 1855' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 95600, 1855, 0, '', NULL, NULL, 5438806.27829667, 6352559.2599691, 3, 54, 30, 5, 36, 3824, NULL, 40, 'Rosario', 5438806.278296669, 6352559.259969099, -32.96815454855235, -60.65456505491756 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'VIRASORO GRAL. BENJAMIN 1855', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'De Niños Víctor J. Vilela', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 04. Dr. Juan Bautista Alberdi — PUCCIO JOSE N 575
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Dr. Juan Bautista Alberdi' AND i.id_tipo = @tipo_centro AND d.nombre = 'PUCCIO JOSE N 575' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 80050, 575, 0, '', NULL, NULL, 5435384.948614178, 6360694.005886088, 1, 9, 3, 10, 3, 510, NULL, 13, 'Rosario', 5435384.948614177, 6360694.005886088, -32.894612815078204, -60.69058927567302 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'PUCCIO JOSE N 575', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Dr. Juan Bautista Alberdi', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 05. Dr. Roque Sáenz Peña — LAPRIDA FRANCISCO NARCISO 5381
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Dr. Roque Sáenz Peña' AND i.id_tipo = @tipo_centro AND d.nombre = 'LAPRIDA FRANCISCO NARCISO 5381' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 61150, 5381, 0, '', NULL, NULL, 5439539.87940466, 6349076.33008973, 4, 77, 39, 11, 52, 5413, NULL, 19, 'Rosario', 5439539.87940466, 6349076.33008973, -32.999598275212705, -60.64694745859312 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'LAPRIDA FRANCISCO NARCISO 5381', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Dr. Roque Sáenz Peña', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 06. Intendente Gabriel Carrasco — AVELLANEDA NICOLAS 1402
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Intendente Gabriel Carrasco' AND i.id_tipo = @tipo_centro AND d.nombre = 'AVELLANEDA NICOLAS 1402' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 27300, 1402, 0, '', NULL, NULL, 5436293.597202092, 6354938.720256824, 3, 32, 29, 6, 56, 8115, NULL, 6, 'Rosario', 5436293.597202091, 6354938.720256824, -32.94655713886208, -60.681275960082154 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'AVELLANEDA NICOLAS 1402', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Intendente Gabriel Carrasco', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 07. ILAR — OCAMPO 1498
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'ILAR' AND i.id_tipo = @tipo_centro AND d.nombre = 'OCAMPO 1498' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 72400, 1498, 0, '', NULL, NULL, 5439361.914897732, 6352874.308771808, 3, 53, 43, 5, 36, 3805, NULL, 5, 'Rosario', 5439361.9148977315, 6352874.308771808, -32.9653449979792, -60.64860120282086 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'OCAMPO 1498', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'ILAR', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 08. Maternidad Martin — SAN LUIS 2020
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Maternidad Martin' AND i.id_tipo = @tipo_centro AND d.nombre = 'SAN LUIS 2020' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 85750, 2020, 0, '', NULL, NULL, 5439081.847419366, 6354948.336701104, 3, 102, 15, 2, 25, 2709, NULL, 2, 'Rosario', 5439081.847419365, 6354948.3367011035, -32.94662945514726, -60.65145949746138 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'SAN LUIS 2020', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Maternidad Martin', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

COMMIT;
SELECT @tipo_centro AS tipo_institucion_utilizado, @departamento_rosario AS departamento_utilizado;
-- Si alguno de los IDs anteriores es NULL, no se insertó ninguna institución: revisar los catálogos.








-- Infancias: 44 centros con dirección validada por las APIs municipales.
-- No incluye los 6 casos pendientes del archivo de texto.
-- Ejecutar manualmente sobre la base de Infancias; no fue ejecutado durante la generación.
-- Requiere los catálogos existentes CENTRO DE SALUD MUNICIPAL y Rosario/Santa Fe.
-- Los catálogos territoriales usan los IDs oficiales, igual que crear_domicilio_validado.
-- No modifica instituciones existentes. Omite coincidencias exactas por nombre, tipo y domicilio.
-- Los IDs y nombres territoriales ya existentes se conservan, igual que get_or_create del sistema.
SET NAMES utf8mb4;
START TRANSACTION;
SET @tipo_centro = (SELECT id FROM tipo_institucion WHERE nombre = 'CENTRO DE SALUD MUNICIPAL');
SET @departamento_rosario = (SELECT d.id FROM departamento d JOIN provincia p ON p.id = d.id_provincia WHERE UPPER(TRIM(d.nombre)) = 'ROSARIO' AND UPPER(TRIM(p.nombre)) = 'SANTA FE');

INSERT INTO `barrio` (`id`, `nombre`) SELECT 1, 'LA CERAMICA Y CUYO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 1);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 4, 'LARREA Y EMPALME GRANEROS' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 4);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 5, 'FISHERTON' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 5);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 6, 'SARMIENTO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 6);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 7, 'LISANDRO DE LA TORRE' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 7);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 8, 'LAS MALVINAS' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 8);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 10, 'LUDUEÑA SUR Y NORTE' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 10);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 11, 'ANTARTIDA ARGENTINA' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 11);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 13, 'BELGRANO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 13);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 14, 'AZCUENAGA' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 14);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 15, 'CENTRO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 15);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 16, 'CINCO ESQUINAS' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 16);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 18, 'URQUIZA' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 18);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 19, 'GODOY' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 19);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 20, 'ALVEAR' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 20);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 23, 'GENERAL JOSE DE SAN MARTIN' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 23);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 25, 'TIRO SUIZO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 25);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 26, 'MATHEU' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 26);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 27, 'MERCEDES DE SAN MARTIN' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 27);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 32, 'REPUBLICA DEL SALADILLO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 32);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 35, 'LAS FLORES' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 35);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 36, '17 DE AGOSTO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 36);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 37, 'TRIANGULO Y MODERNO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 37);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 41, 'JOSE IGNACIO RUCCI' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 41);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 53, 'OLIMPICO' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 53);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 54, 'LA FLORIDA' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 54);
INSERT INTO `barrio` (`id`, `nombre`) SELECT 55, 'GENERAL LAS HERAS' WHERE NOT EXISTS (SELECT 1 FROM `barrio` WHERE `id` = 55);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 1, 'NORTE' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 1);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 2, 'NOROESTE' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 2);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 3, 'CENTRO' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 3);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 4, 'SUR' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 4);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 5, 'SUDOESTE' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 5);
INSERT INTO `distrito` (`id`, `nombre`) SELECT 6, 'OESTE' WHERE NOT EXISTS (SELECT 1 FROM `distrito` WHERE `id` = 6);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 2, 'Centro' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 2);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 10, 'Industrial' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 10);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 23, 'Belgrano' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 23);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 24, 'Azcuénaga' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 24);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 25, 'Domingo Matheu' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 25);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 27, 'Tiro Suizo' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 27);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 28, 'Fisherton' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 28);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 36, 'Rucci' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 36);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 37, 'Grandoli y Gutiérrez' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 37);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 42, 'Bella Vista' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 42);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 44, 'Tablada / Gral. San Martí­n' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 44);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 45, 'Alvear' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 45);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 47, 'Acindar' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 47);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 49, 'Villa Urquiza' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 49);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 50, 'Triángulo y Moderno' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 50);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 53, 'Azcuénaga Sur' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 53);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 54, 'Juan Pablo II' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 54);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 55, 'Las Delicias' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 55);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 57, 'San Francisco Solano' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 57);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 58, 'Barrio Olímpico' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 58);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 61, 'San Martín A' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 61);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 64, 'Nuevo Alberdi' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 64);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 72, 'Parque Casas' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 72);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 75, 'Los Unidos' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 75);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 79, 'Empalme Graneros' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 79);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 82, 'Fisherton Industrial' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 82);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 89, 'Ludueña' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 89);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 96, 'Toba' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 96);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 97, 'Roca' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 97);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 98, '23 de Febrero' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 98);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 102, 'Godoy' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 102);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 107, 'Itatí' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 107);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 108, 'Tío Rolo' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 108);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 109, 'Hume' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 109);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 111, 'Plata' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 111);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 112, 'La Florida' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 112);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 113, 'Las Flores' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 113);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 119, 'La Paloma' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 119);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 127, '17 de Agosto' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 127);
INSERT INTO `identidad_barrial` (`id`, `nombre`) SELECT 136, 'Emaús' WHERE NOT EXISTS (SELECT 1 FROM `identidad_barrial` WHERE `id` = 136);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 2, 'Comisaría 2' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 2);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 8, 'Comisaría 8' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 8);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 10, 'Comisaría 10' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 10);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 11, 'Comisaría 11' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 11);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 12, 'Comisar¡a 12' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 12);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 13, 'Comisaría 13' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 13);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 14, 'Comisaría 14' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 14);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 15, 'Comisaría 15' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 15);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 16, 'Comisaría 16' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 16);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 17, 'Comisaría 17' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 17);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 18, 'Comisaría 18' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 18);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 19, 'Comisaría 19' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 19);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 20, 'Comisaría 20' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 20);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 21, 'Comisaría 21' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 21);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 22, 'Sub-comisaría 22' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 22);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 24, 'Sub-comisaría 2' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 24);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 26, 'Sub-comisaría 23' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 26);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 27, 'Sub-comisaría 19' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 27);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 28, 'Sub-comisaría 20' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 28);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 29, 'Comisaría 32' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 29);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 30, 'Sub-comisaría  24' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 30);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 31, 'Comisaría 33' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 31);
INSERT INTO `seccional_policial` (`id`, `nombre`) SELECT 32, 'Sub-comisaría 27' WHERE NOT EXISTS (SELECT 1 FROM `seccional_policial` WHERE `id` = 32);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT -1, 'Sin Vecinal' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = -1);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 1, 'Nuevo Alberdi Oeste' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 1);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 3, 'La Florida' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 3);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 6, 'Barrio Rucci' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 6);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 13, 'Barrio Parque Casas' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 13);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 19, 'Vecinal Amiga' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 19);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 20, '20 de Junio' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 20);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 21, 'Empalme Graneros' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 21);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 22, 'Ludueña Norte y Moreno' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 22);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 28, 'Barrio Industrial' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 28);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 33, 'Azcuénaga' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 33);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 34, 'Barrio Belgrano' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 34);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 37, 'Azcuénaga Sur' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 37);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 39, 'Fisherton Norte' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 39);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 42, 'Fisherton Sur' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 42);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 44, 'Juan Pablo II' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 44);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 45, 'Villa Urquiza Oeste' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 45);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 46, 'Rodolfo Rivarola' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 46);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 48, 'Unión y Progreso' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 48);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 50, 'Bella Vista Oeste' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 50);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 60, 'Julio A. Roca' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 60);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 61, 'Cacique Pedro Martínez' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 61);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 62, '23 de Febrero' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 62);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 64, 'Villa 57 y 58' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 64);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 65, 'Domingo Matheu' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 65);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 69, 'Avrose' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 69);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 74, 'Las Heras' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 74);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 76, 'Tiro Suizo' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 76);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 78, 'Parque Regional Sur' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 78);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 83, 'Barrio Plata' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 83);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 85, 'Parque Sur' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 85);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 87, 'Barrio Hume' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 87);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 89, 'San Francisco Solano' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 89);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 90, 'Tío Rolo' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 90);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 92, 'San Martin A' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 92);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 93, '17 de Agosto' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 93);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 98, 'Ntra. Señora de Itatí' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 98);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 102, 'Dr. Ernesto Sábato' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 102);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 104, '17 de Noviembre' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 104);
INSERT INTO `vecinal` (`id`, `nombre`) SELECT 105, 'Arroyito Oeste' WHERE NOT EXISTS (SELECT 1 FROM `vecinal` WHERE `id` = 105);

-- 01. Martin — MORENO MARIANO 950
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Martin' AND i.id_tipo = @tipo_centro AND d.nombre = 'MORENO MARIANO 950' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 69400, 950, 0, '', NULL, NULL, 5439104.609517612, 6355013.187124436, 3, 102, 15, 2, 25, 2709, NULL, 2, 'Rosario', 5439104.609517612, 6355013.187124435, -32.94604601554595, -60.65121180614979 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'MORENO MARIANO 950', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Martin', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 02. Dr. Roque Coulin — HUMBERTO PRIMERO 2033
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Dr. Roque Coulin' AND i.id_tipo = @tipo_centro AND d.nombre = 'HUMBERTO PRIMERO 2033' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 57750, 2033, 0, '', NULL, NULL, 5435296.576513122, 6356761.969584652, 2, 22, 10, 12, 10, 1217, NULL, 89, 'Rosario', 5435296.576513121, 6356761.969584652, -32.93005976936233, -60.691809420100874 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'HUMBERTO PRIMERO 2033', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Dr. Roque Coulin', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 03. Emaús — URDINARRAIN 7900
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Emaús' AND i.id_tipo = @tipo_centro AND d.nombre = 'URDINARRAIN 7900' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 92850, 7900, 0, '', NULL, NULL, 5431434.648693884, 6358197.631847924, 2, 19, 5, 17, 9, 8212, NULL, 136, 'Rosario', 5431434.648693883, 6358197.631847923, -32.91688025474342, -60.732991601475064 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'URDINARRAIN 7900', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Emaús', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 04. Jean Henry Dunant — AGNETA TTE. ALFREDO 1439
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Jean Henry Dunant' AND i.id_tipo = @tipo_centro AND d.nombre = 'AGNETA TTE. ALFREDO 1439' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 21100, 1439, 0, '', NULL, NULL, 5434587.781119116, 6355140.737219792, 2, 33, 14, 14, 28, 8305, NULL, 24, 'Rosario', 5434587.781119116, 6355140.737219792, -32.94463492429631, -60.69950244315065 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'AGNETA TTE. ALFREDO 1439', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Jean Henry Dunant', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 05. Juana Azurduy — FRAGA CNEL. ROSENDO MARIA 1093 Bis
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Juana Azurduy' AND i.id_tipo = @tipo_centro AND d.nombre = 'FRAGA CNEL. ROSENDO MARIA 1093 Bis' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 51500, 1093, 1, '', NULL, NULL, 5433420.892068608, 6358306.69340829, 2, 21, 4, 20, 8, 1025, NULL, 79, 'Rosario', 5433420.892068608, 6358306.69340829, -32.91601963791066, -60.71175141798503 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'FRAGA CNEL. ROSENDO MARIA 1093 Bis', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Juana Azurduy', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 06. Lic. José Raúl Ugarte — SUINDA 980
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Lic. José Raúl Ugarte' AND i.id_tipo = @tipo_centro AND d.nombre = 'SUINDA 980' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 13550, 980, 0, '', NULL, NULL, 5428918.487414262, 6355547.655970662, 2, 42, 11, 22, 30, 8401, NULL, 75, 'Rosario', 5428918.487414261, 6355547.655970662, -32.94061202544125, -60.76009267081808 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'SUINDA 980', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Lic. José Raúl Ugarte', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 07. Angel Invaldi — ECUADOR 645 Bis
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Angel Invaldi' AND i.id_tipo = @tipo_centro AND d.nombre = 'ECUADOR 645 Bis' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 47650, 645, 1, '', NULL, NULL, 5433030.261874804, 6357728.671582778, 2, 20, 4, 20, 9, 1105, NULL, 82, 'Rosario', 5433030.261874804, 6357728.671582777, -32.92120734158686, -60.71596905716325 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'ECUADOR 645 Bis', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Angel Invaldi', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 09. Dra. Débora Ferrandini — PROVINCIAS UNIDAS 150 Bis
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Dra. Débora Ferrandini' AND i.id_tipo = @tipo_centro AND d.nombre = 'PROVINCIAS UNIDAS 150 Bis' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 79900, 150, 1, '', NULL, NULL, 5433320.158413664, 6356946.530327072, 2, 22, 4, 12, 10, 1210, NULL, 89, 'Rosario', 5433320.158413664, 6356946.5303270705, -32.92827698048522, -60.712926552242834 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'PROVINCIAS UNIDAS 150 Bis', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Dra. Débora Ferrandini', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 10. Ceferino Namuncurá — INGENIEROS JOSE 8590
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Ceferino Namuncurá' AND i.id_tipo = @tipo_centro AND d.nombre = 'INGENIEROS JOSE 8590' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 58450, 8590, 0, '', NULL, NULL, 5429949.645962692, 6358074.317947906, 2, 39, 5, 17, 9, 8229, NULL, 28, 'Rosario', 5429949.645962692, 6358074.3179479055, -32.91789797319643, -60.74887508876257 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'INGENIEROS JOSE 8590', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Ceferino Namuncurá', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 11. Policlínico San Martín — CHUBUT 7145
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Policlínico San Martín' AND i.id_tipo = @tipo_centro AND d.nombre = 'CHUBUT 7145' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 40450, 7145, 0, '', NULL, NULL, 5432903.57431873, 6354985.719344444, 2, 34, 13, 14, 30, 3205, NULL, 23, 'Rosario', 5432903.57431873, 6354985.719344443, -32.945930464488875, -60.717523025283406 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'CHUBUT 7145', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Policlínico San Martín', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 12. 1° de Mayo — MENA JUAN DE DIOS 2200
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = '1° de Mayo' AND i.id_tipo = @tipo_centro AND d.nombre = 'MENA JUAN DE DIOS 2200' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 67300, 2200, 0, '', NULL, NULL, 5433384.503594498, 6361437.26126222, 1, 6, 41, 26, 4, 602, NULL, 36, 'Rosario', 5433384.503594498, 6361437.26126222, -32.88779155474209, -60.71191451813325 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'MENA JUAN DE DIOS 2200', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT '1° de Mayo', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 13. Alicia Moreau de Justo — CANDIA DOMINGO 3040
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Alicia Moreau de Justo' AND i.id_tipo = @tipo_centro AND d.nombre = 'CANDIA DOMINGO 3040' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 5200, 3040, 0, '', NULL, NULL, 5432003.114553048, 6361745.114058092, 1, 1, 1, 24, 1, 316, NULL, 64, 'Rosario', 5432003.114553047, 6361745.114058091, -32.88493098316695, -60.72665364049494 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'CANDIA DOMINGO 3040', 'Nombre anterior: calle 1333.', @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Alicia Moreau de Justo', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 14. Casiano Casas — CASAS CASIANO 970
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Casiano Casas' AND i.id_tipo = @tipo_centro AND d.nombre = 'CASAS CASIANO 970' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 37200, 970, 0, '', NULL, NULL, 5434885.266758, 6359343.93953746, 1, 13, 6, 10, 5, 729, NULL, 72, 'Rosario', 5434885.266758, 6359343.939537459, -32.90675573904526, -60.69602461923197 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'CASAS CASIANO 970', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Casiano Casas', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 16. Juan B. Justo — JUSTO JUAN B 2083
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Juan B. Justo' AND i.id_tipo = @tipo_centro AND d.nombre = 'JUSTO JUAN B 2083' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 60000, 2083, 0, '', NULL, NULL, 5435125.946833984, 6358490.47174003, 1, 105, 7, 30, 6, 807, NULL, 10, 'Rosario', 5435125.946833984, 6358490.47174003, -32.91446510238439, -60.693512100295735 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'JUSTO JUAN B 2083', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Juan B. Justo', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 17. Vecinal Amor al Estudio — JUNIN 1684
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Vecinal Amor al Estudio' AND i.id_tipo = @tipo_centro AND d.nombre = 'JUNIN 1684' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 59850, 1684, 0, '', NULL, NULL, 5435710.788525754, 6357134.817841316, 1, 28, 8, 8, 12, 1406, NULL, 10, 'Rosario', 5435710.788525754, 6357134.817841315, -32.926722522532486, -60.68735494290555 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'JUNIN 1684', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Vecinal Amor al Estudio', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 18. Vecinal La Florida — BRAILLE LUIS 1205
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Vecinal La Florida' AND i.id_tipo = @tipo_centro AND d.nombre = 'BRAILLE LUIS 1205' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 31700, 1205, 0, '', NULL, NULL, 5434439.89262797, 6361959.681066714, 1, 3, 54, 32, 2, 411, NULL, 112, 'Rosario', 5434439.89262797, 6361959.681066714, -32.88314497782142, -60.7005993284681 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'BRAILLE LUIS 1205', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Vecinal La Florida', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 19. Dra. Ena Richiger — SALVAT 2421
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Dra. Ena Richiger' AND i.id_tipo = @tipo_centro AND d.nombre = 'SALVAT 2421' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 85200, 2421, 0, '', NULL, NULL, 5433005.628572282, 6361930.518179336, 1, -1, 53, 26, 2, 429, NULL, 58, 'Rosario', 5433005.628572281, 6361930.518179335, -32.883321123120425, -60.71592748945792 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'SALVAT 2421', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Dra. Ena Richiger', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 20. Bº Toba — TAREGUEC 4320
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Bº Toba' AND i.id_tipo = @tipo_centro AND d.nombre = 'TAREGUEC 4320' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 90380, 4320, 0, '', NULL, NULL, 5434432.619900852, 6351216.49352729, 6, 61, 37, 19, 47, 4912, NULL, 96, 'Rosario', 5434432.619900852, 6351216.4935272895, -32.98000718244436, -60.701441114958364 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'TAREGUEC 4320', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Bº Toba', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 21. Dr. David Staffieri — PERON PTE. JUAN DOMINGO 4540
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Dr. David Staffieri' AND i.id_tipo = @tipo_centro AND d.nombre = 'PERON PTE. JUAN DOMINGO 4540' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 53950, 4540, 0, '', NULL, NULL, 5435463.183824578, 6353646.38514773, 6, 50, 16, 13, 33, 3502, NULL, 42, 'Rosario', 5435463.183824577, 6353646.38514773, -32.95816033290274, -60.69024640349033 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'PERON PTE. JUAN DOMINGO 4540', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Dr. David Staffieri', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 22. Dr. Esteban Maradona — COCHABAMBA 5103
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Dr. Esteban Maradona' AND i.id_tipo = @tipo_centro AND d.nombre = 'COCHABAMBA 5103' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 41000, 5103, 0, '', NULL, NULL, 5435153.707995838, 6354614.890411678, 6, 37, 18, 14, 28, 3003, NULL, 53, 'Rosario', 5435153.707995837, 6354614.890411678, -32.9494097885895, -60.69348795964665 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'COCHABAMBA 5103', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Dr. Esteban Maradona', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 23. Eva Duarte — ROUILLON ALFREDO 2095
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Eva Duarte' AND i.id_tipo = @tipo_centro AND d.nombre = 'ROUILLON ALFREDO 2095' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 84250, 2095, 0, '', NULL, NULL, 5434406.768603498, 6354220.457606838, 6, 37, 18, 14, 28, 3010, NULL, 53, 'Rosario', 5434406.768603498, 6354220.457606838, -32.952921466959104, -60.70150355493244 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'ROUILLON ALFREDO 2095', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Eva Duarte', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 24. Julio A. Roca — DELIOT V 5323
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Julio A. Roca' AND i.id_tipo = @tipo_centro AND d.nombre = 'DELIOT V 5323' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 45900, 5323, 0, '', NULL, NULL, 5435039.307323186, 6351761.69970598, 6, 60, 37, 19, 47, 4906, NULL, 97, 'Rosario', 5435039.307323185, 6351761.69970598, -32.975127814593414, -60.69491267200814 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'DELIOT V 5323', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Julio A. Roca', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 25. Luchemos por la vida — SEGUI JUAN FRANCISCO 6550
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Luchemos por la vida' AND i.id_tipo = @tipo_centro AND d.nombre = 'SEGUI JUAN FRANCISCO 6550' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 87850, 6550, 0, '', NULL, NULL, 5433633.82480754, 6352239.386433526, 6, 48, 37, 19, 47, 8620, NULL, 50, 'Rosario', 5433633.82480754, 6352239.386433525, -32.970736376069155, -60.70991227998319 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'SEGUI JUAN FRANCISCO 6550', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Luchemos por la vida', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 26. Mauricio Casal — SEGUI JUAN FRANCISCO 5305
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Mauricio Casal' AND i.id_tipo = @tipo_centro AND d.nombre = 'SEGUI JUAN FRANCISCO 5305' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 87850, 5305, 0, '', NULL, NULL, 5435042.295778424, 6352241.627364214, 6, 60, 37, 19, 47, 4904, NULL, 97, 'Rosario', 5435042.295778424, 6352241.627364213, -32.970800895605464, -60.694846820151525 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'SEGUI JUAN FRANCISCO 5305', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Mauricio Casal', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 28. Sta. María Josefa Rossello — RIVAROLA DR. RODOLFO 7501
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Sta. María Josefa Rossello' AND i.id_tipo = @tipo_centro AND d.nombre = 'RIVAROLA DR. RODOLFO 7501' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 82900, 7501, 0, '', NULL, NULL, 5432542.761376798, 6352733.169783238, 6, 46, 19, 29, 31, 3316, NULL, 102, 'Rosario', 5432542.761376798, 6352733.169783237, -32.96621749690593, -60.721546283354925 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'RIVAROLA DR. RODOLFO 7501', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Sta. María Josefa Rossello', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 29. Vecinal Juan Pablo II — FRAGA CNEL. ROSENDO MARIA 2308
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Vecinal Juan Pablo II' AND i.id_tipo = @tipo_centro AND d.nombre = 'FRAGA CNEL. ROSENDO MARIA 2308' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 51500, 2308, 0, '', NULL, NULL, 5433635.745958276, 6353899.173668034, 6, 44, 18, 14, 28, 3009, NULL, 54, 'Rosario', 5433635.745958276, 6353899.173668034, -32.95577163700179, -60.70977206252799 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'FRAGA CNEL. ROSENDO MARIA 2308', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Vecinal Juan Pablo II', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 30. Vecinal Villa Urquiza — OCAMPO 5779
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Vecinal Villa Urquiza' AND i.id_tipo = @tipo_centro AND d.nombre = 'OCAMPO 5779' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 72400, 5779, 0, '', NULL, NULL, 5434431.905284976, 6353671.604665834, 6, 45, 18, 19, 31, 3306, NULL, 49, 'Rosario', 5434431.905284976, 6353671.6046658335, -32.957871520436655, -60.70127382340566 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'OCAMPO 5779', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Vecinal Villa Urquiza', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 31. Dr. Hermes Binner — CISNERO MARIO ANTONIO 5185
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Dr. Hermes Binner' AND i.id_tipo = @tipo_centro AND d.nombre = 'CISNERO MARIO ANTONIO 5185' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 16800, 5185, 0, '', NULL, NULL, 5435214.570613548, 6351379.505545452, 6, 62, 37, 19, 47, 4925, NULL, 98, 'Rosario', 5435214.570613548, 6351379.505545452, -32.97858414906459, -60.693064841936376 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'CISNERO MARIO ANTONIO 5185', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Dr. Hermes Binner', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 32. El Gaucho — AVELLANEDA NICOLAS 5625
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'El Gaucho' AND i.id_tipo = @tipo_centro AND d.nombre = 'AVELLANEDA NICOLAS 5625' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 27300, 5625, 0, '', NULL, NULL, 5435643.278089898, 6348622.179160394, 5, 87, 27, 31, 46, 4831, NULL, 109, 'Rosario', 5435643.278089897, 6348622.179160394, -33.003469928979555, -60.68867193255338 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'AVELLANEDA NICOLAS 5625', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'El Gaucho', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 33. Elena Bazet — CABRINI MADRE 2717 Letra A
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Elena Bazet' AND i.id_tipo = @tipo_centro AND d.nombre = 'CABRINI MADRE 2717 Letra A' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 33200, 2717, 0, 'A', NULL, NULL, 5437259.748986502, 6348373.106248294, 5, 89, 27, 21, 48, 5012, NULL, 57, 'Rosario', 5437259.748986501, 6348373.106248293, -33.0058098294079, -60.67139236683085 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'CABRINI MADRE 2717 Letra A', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Elena Bazet', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 34. Enfermero Ariel E. Morandi Bº Plata — LAMADRID GREGORIO ARAOZ D 3307
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Enfermero Ariel E. Morandi Bº Plata' AND i.id_tipo = @tipo_centro AND d.nombre = 'LAMADRID GREGORIO ARAOZ D 3307' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 60800, 3307, 0, '', NULL, NULL, 5436366.111908426, 6349216.300773694, 5, 83, 27, 18, 46, 4808, NULL, 111, 'Rosario', 5436366.111908426, 6349216.300773693, -32.99815568117474, -60.680896319434325 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'LAMADRID GREGORIO ARAOZ D 3307', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Enfermero Ariel E. Morandi Bº Plata', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 35. Itatí — GARIBALDI JOSE 2502
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Itatí' AND i.id_tipo = @tipo_centro AND d.nombre = 'GARIBALDI JOSE 2502' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 53200, 2502, 0, '', NULL, NULL, 5437617.351266506, 6350975.44262581, 5, 64, 26, 15, 44, 4611, NULL, 107, 'Rosario', 5437617.351266505, 6350975.442625809, -32.982367258321524, -60.6673892015116 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'GARIBALDI JOSE 2502', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Itatí', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 36. Las Flores — FLOR DE NACAR 6983
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Las Flores' AND i.id_tipo = @tipo_centro AND d.nombre = 'FLOR DE NACAR 6983' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 50750, 6983, 0, '', NULL, NULL, 5438299.422365828, 6346973.404446662, 5, 98, 35, 27, 50, 5205, NULL, 113, 'Rosario', 5438299.422365828, 6346973.4044466615, -33.01848909435045, -60.660361372023765 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'FLOR DE NACAR 6983', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Las Flores', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 37. Pocho Lepratti — MELIAN JOSE 6386 Letra A
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Pocho Lepratti' AND i.id_tipo = @tipo_centro AND d.nombre = 'MELIAN JOSE 6386 Letra A' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 67200, 6386, 0, 'A', NULL, NULL, 5438384.34737113, 6347682.078312992, 5, 93, 36, 27, 50, 5202, NULL, 127, 'Rosario', 5438384.34737113, 6347682.078312992, -33.01210439101699, -60.65940493840824 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'MELIAN JOSE 6386 Letra A', 'Esquina Khantuta (referencia aportada; no verificada como intersección por la API).', @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Pocho Lepratti', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 38. San Marcelino Champagnat — CASTELLANOS AARON 3935
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'San Marcelino Champagnat' AND i.id_tipo = @tipo_centro AND d.nombre = 'CASTELLANOS AARON 3935' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 37650, 3935, 0, '', NULL, NULL, 5436051.83527585, 6351635.231946682, 5, 104, 20, 18, 45, 4706, NULL, 45, 'Rosario', 5436051.83527585, 6351635.231946682, -32.97632786500098, -60.68409068766088 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'CASTELLANOS AARON 3935', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'San Marcelino Champagnat', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 40. Santa Teresita — FRANCIA 4435
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Santa Teresita' AND i.id_tipo = @tipo_centro AND d.nombre = 'FRANCIA 4435' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 51650, 4435, 0, '', NULL, NULL, 5436787.51446609, 6350857.117480862, 5, -1, 20, 18, 46, 4802, NULL, 47, 'Rosario', 5436787.51446609, 6350857.117480862, -32.983386336366785, -60.6762746581993 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'FRANCIA 4435', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Santa Teresita', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 41. Tío Rolo — AVELLANEDA NICOLAS 6935
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Tío Rolo' AND i.id_tipo = @tipo_centro AND d.nombre = 'AVELLANEDA NICOLAS 6935' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 27300, 6935, 0, '', NULL, NULL, 5435617.747880278, 6346895.114303138, 5, 90, 27, 31, 46, 4829, NULL, 108, 'Rosario', 5435617.747880277, 6346895.114303137, -33.019039810657624, -60.68906619803932 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'AVELLANEDA NICOLAS 6935', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Tío Rolo', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 42. Vecinal Parque Sur — BOLONIA 5350
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Vecinal Parque Sur' AND i.id_tipo = @tipo_centro AND d.nombre = 'BOLONIA 5350' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 31200, 5350, 0, '', NULL, NULL, 5437510.104769904, 6349008.199183374, 5, 85, 27, 21, 48, 8715, NULL, 55, 'Rosario', 5437510.104769903, 6349008.199183373, -33.00009811648174, -60.66867023131176 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'BOLONIA 5350', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Vecinal Parque Sur', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 43. Vecinal San Martín A — PIEDRAS 1469
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Vecinal San Martín A' AND i.id_tipo = @tipo_centro AND d.nombre = 'PIEDRAS 1469' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 77950, 1469, 0, '', NULL, NULL, 5438878.391689356, 6348226.46335587, 5, 92, 27, 28, 48, 5006, NULL, 61, 'Rosario', 5438878.3916893555, 6348226.46335587, -33.00722394377687, -60.65408179021593 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'PIEDRAS 1469', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Vecinal San Martín A', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 44. 20 de Junio — MARGIS JOSE 5115
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = '20 de Junio' AND i.id_tipo = @tipo_centro AND d.nombre = 'MARGIS JOSE 5115' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 65730, 5115, 0, '', NULL, NULL, 5438535.021397356, 6349312.682483642, 4, 76, 25, 15, 49, 5117, NULL, 27, 'Rosario', 5438535.021397356, 6349312.682483641, -32.997411099217494, -60.65768342176273 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'MARGIS JOSE 5115', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT '20 de Junio', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 47. Luis Pasteur — AYOLAS JUAN DE 270
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Luis Pasteur' AND i.id_tipo = @tipo_centro AND d.nombre = 'AYOLAS JUAN DE 270' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 27500, 270, 0, '', NULL, NULL, 5440720.59420291, 6351399.535167606, 4, 69, 23, 16, 39, 4106, NULL, 44, 'Rosario', 5440720.594202909, 6351399.535167605, -32.97871655043929, -60.63416420466496 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'AYOLAS JUAN DE 270', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Luis Pasteur', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 48. Rubén Naranjo — SANCHEZ DE THOMPSON MARIQUITA 9 Bis
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Rubén Naranjo' AND i.id_tipo = @tipo_centro AND d.nombre = 'SANCHEZ DE THOMPSON MARIQUITA 9 Bis' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 86050, 9, 1, '', NULL, NULL, 5441158.163518718, 6349851.915022432, 4, 74, 55, 11, 51, 5317, NULL, 37, 'Rosario', 5441158.163518717, 6349851.915022432, -32.99269395476726, -60.62958242884931 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'SANCHEZ DE THOMPSON MARIQUITA 9 Bis', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Rubén Naranjo', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 49. Sur — AYACUCHO BATALLA DE 6300
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Sur' AND i.id_tipo = @tipo_centro AND d.nombre = 'AYACUCHO BATALLA DE 6300' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 27350, 6300, 0, '', NULL, NULL, 5440614.523672626, 6347979.256004316, 4, 78, 32, 11, 53, 5515, NULL, 119, 'Rosario', 5440614.523672626, 6347979.256004315, -33.00954878061479, -60.635519878936385 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'AYACUCHO BATALLA DE 6300', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Sur', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

-- 50. Vecinal Domingo Matheu — CORRIENTES 3880
SET @institucion_existente = (SELECT MIN(i.id) FROM institucion i JOIN domicilio d ON d.id = i.id_domicilio WHERE i.nombre = 'Vecinal Domingo Matheu' AND i.id_tipo = @tipo_centro AND d.nombre = 'CORRIENTES 3880' AND d.id_departamento = @departamento_rosario);
INSERT INTO domicilio_validado (`codigo_calle`, `altura`, `bis`, `letra`, `nombreInterseccion`, `codigoInterseccion`, `coordenada_x`, `coordenada_y`, `id_distrito`, `id_vecinal`, `id_barrio`, `id_seccional_policial`, `fraccion_censal`, `radio_censal`, `zona_notificacion`, `id_identidad_barrial`, `localidad`, `puntoX`, `puntoY`, `latitud`, `longitud`)
SELECT 43250, 3880, 0, '', NULL, NULL, 5439098.105657906, 6351078.885023272, 4, 65, 26, 15, 43, 4502, NULL, 25, 'Rosario', 5439098.105657906, 6351078.885023271, -32.98151825652391, -60.65154167289753 WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio_validado = LAST_INSERT_ID();
INSERT INTO domicilio (nombre, observaciones, id_domicilio_validado, id_departamento)
SELECT 'CORRIENTES 3880', NULL, @nuevo_domicilio_validado, @departamento_rosario WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;
SET @nuevo_domicilio = LAST_INSERT_ID();
INSERT INTO institucion (nombre, id_domicilio, id_tipo)
SELECT 'Vecinal Domingo Matheu', @nuevo_domicilio, @tipo_centro WHERE @institucion_existente IS NULL AND @tipo_centro IS NOT NULL AND @departamento_rosario IS NOT NULL;

COMMIT;
SELECT @tipo_centro AS tipo_institucion_utilizado, @departamento_rosario AS departamento_utilizado;
-- Si alguno de los IDs anteriores es NULL, no se insertó ninguna institución: revisar los catálogos.
