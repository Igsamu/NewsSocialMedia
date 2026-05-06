-- --------------------------------------------------
-- Crear tabla usuarios
-- --------------------------------------------------
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    nick VARCHAR(50) UNIQUE NULL,
    password VARCHAR(255) NOT NULL,
    correo VARCHAR(255) UNIQUE NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------
-- Crear tabla rss
-- --------------------------------------------------
CREATE TABLE rss (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medio VARCHAR(150) NOT NULL,
    url VARCHAR(255) NOT NULL,
);

-- --------------------------------------------------
-- Crear tabla intermedia usuario_rss
-- --------------------------------------------------
CREATE TABLE usuario_rss (
    usuario_id INT NOT NULL,
    rss_id INT NOT NULL,
    PRIMARY KEY (usuario_id, rss_id),
    FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,
    FOREIGN KEY (rss_id)
        REFERENCES rss(id)
        ON DELETE CASCADE
);