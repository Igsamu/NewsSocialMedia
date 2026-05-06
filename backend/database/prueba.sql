-- --------------------------------------------------
-- Insertar RSS de prueba
-- --------------------------------------------------
INSERT INTO rss (id, medio, url) VALUES
(1, 'El País', 'https://www.elpais.com/rss/elpais/portada.xml'),
(2, 'El Mundo', 'https://e00-elmundo.uecdn.es/rss/portada.xml'),
(3, 'elDiario.es', 'https://www.eldiario.es/rss/'),
(5, 'The Local Spain', 'https://feeds.thelocal.com/rss/es');

-- --------------------------------------------------
-- Insertar usuario de prueba
-- --------------------------------------------------
INSERT INTO usuarios (nombre, nick, password, correo, fecha_nacimiento)
VALUES ('Usuario Prueba', 'userTest', '1234test', 'correo@prueba.com', '2000-05-10');

-- --------------------------------------------------
-- Obtener id del usuario recién creado (asumimos que es 1)
-- --------------------------------------------------
-- Vincular RSS seleccionadas (1, 3 y 5)
INSERT INTO usuario_rss (usuario_id, rss_id) VALUES
(1, 1),
(1, 3),
(1, 5);