const express = require("express");
const cors = require("cors");
const router = express.Router();
const pool = require("../db");
const bcrypt = require("bcrypt");

// Actualizar datos del usuario
router.put("/update-user", async (req, res) => {
  const { id, nombre, nick, correo, password, fecha_nacimiento } = req.body;
  try {
    let query =
      "UPDATE usuarios SET nombre = ?, nick = ?, correo = ?, fecha_nacimiento = ?";
    let params = [nombre, nick, correo, fecha_nacimiento];

    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, 10);
      query += ", password = ?";
      params.push(hashedPassword);
    }

    query += " WHERE id = ?";
    params.push(id);

    await pool.execute(query, params);
    res.json({ message: "Perfil actualizado correctamente" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar el perfil" });
  }
});

//Registro de usuario
router.post("/register", async (req, res) => {
  const { nombre, nick, password, correo, fechaNacimiento } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const nickNormalizado = nick?.trim() || null;

    const [result] = await pool.execute(
      "INSERT INTO usuarios (nombre, nick, password, correo, fecha_nacimiento) VALUES (?, ?, ?, ?, ?)",
      [nombre, nickNormalizado, hashedPassword, correo, fechaNacimiento],
    );

    res.json({
      message: "Usuario registrado exitosamente",
      userId: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al registrar el usuario" });
  }
});

//Recuperar todos los datos de un usuario
router.get("/user", async (req, res) => {
  const { userId } = req.query;
  try {
    const [rows] = await pool.execute(
      "SELECT id, nombre, nick, correo, fecha_nacimiento, rol FROM usuarios WHERE id = ?",
      [userId],
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json({ user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al recuperar los datos del usuario" });
  }
});

router.get("/nicks", async (req, res) => {
  const { nick } = req.query;
  try {
    const [rows] = await pool.execute(
      "SELECT nick FROM usuarios WHERE nick = ?",
      [nick],
    );
    if (rows.length > 0) {
      return res.json({ exists: true });
    }
    res.json({ exists: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al verificar el nick" });
  }
});

//Ruta para comprobar si el correo existe
router.get("/check-email", async (req, res) => {
  const { correo } = req.query;
  try {
    const [rows] = await pool.execute(
      "SELECT correo FROM usuarios WHERE correo = ?",
      [correo],
    );
    if (rows.length > 0) {
      return res.json({ exists: true });
    }
    res.json({ exists: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al verificar el correo" });
  }
});

//Login de usuario
router.post("/login", async (req, res) => {
  const { correo, password } = req.body;
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM usuarios WHERE correo = ?",
      [correo],
    );
    if (rows.length === 0) {
      return res.status(400).json({ error: "Correo no registrado" });
    }
    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: "Contraseña incorrecta" });
    }
    res.json({
      message: "Login exitoso",
      userId: user.id,
      rol: user.rol
    });
  } catch (err) {
  console.error("--- ERROR CRÍTICO EN LOGIN ---");
  console.error("Mensaje:", err.message);
  console.error("Stack:", err.stack);
  res.status(500).json({ error: "Error interno", detalle: err.message });
}
});

//Añadir o actualizar RSS al usuario
router.post("/add-rss", async (req, res) => {
  const { userId, rssIds } = req.body;
  try {
    await pool.execute("DELETE FROM usuario_rss WHERE usuario_id = ?", [
      userId,
    ]);

    if (rssIds && rssIds.length > 0) {
      const queries = rssIds.map((rssId) =>
        pool.execute(
          "INSERT INTO usuario_rss (usuario_id, rss_id) VALUES (?, ?)",
          [userId, rssId],
        ),
      );
      await Promise.all(queries);
    }

    res.json({ message: "Fuentes actualizadas" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

//Obtener RSS
router.get("/rss", async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, medio, link, imagen, categorias FROM rss",
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "No hay fuentes" });
    }
    res.json({ rss: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

//Obtener RSS del usuario
router.get("/user-rss", async (req, res) => {
  const { userId } = req.query;
  try {
    const [rows] = await pool.execute(
      "SELECT r.id, r.medio, r.link, r.imagen, r.categorias FROM rss r JOIN usuario_rss ur ON r.id = ur.rss_id WHERE ur.usuario_id = ?",
      [userId],
    );
    res.json({ rss: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// Contar usuarios
router.get("/stats/users", async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT COUNT(*) as total FROM usuarios");
    
    // rows[0] contiene el primer resultado, que es un objeto { total: X }
    res.json({ total: rows[0].total });

  } catch (err) {
    console.error("--- ERROR EN CONTEO DE USUARIOS ---", err.message);
    res.status(500).json({ error: "Error al contar los usuarios" });
  }
});

// Verificar RSS
router.get("/stats/rss", async (req, res) => {
  try {
    const [allRss] = await pool.execute("SELECT id, medio, link FROM rss");
    
    const results = await Promise.all(allRss.map(async (rss) => {
      try {
        const response = await fetch(rss.link, { 
          method: 'GET',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/rss+xml, application/xml, text/xml, */*'
          },
          signal: AbortSignal.timeout(5000) 
        });
        
        return { ...rss, active: response.ok };
      } catch (error) {
        return { ...rss, active: false };
      }
    }));

    res.json({
      total: results.length,
      activeCount: results.filter(r => r.active).length,
      inactive: results.filter(r => !r.active)
    });

  } catch (error) {
    console.error("--- ERROR EN STATS RSS ---", error.message);
    res.status(500).json({ error: "Error al verificar el estado de los RSS" });
  }
});

router.get("/users", async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT id, nombre, nick, correo, fecha_nacimiento, rol FROM usuarios");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al recuperar los usuarios" });
  }
});

router.delete("/user/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    await pool.execute("DELETE FROM usuarios WHERE id = ?", [userId]);
    res.json({ message: "Usuario eliminado correctamente" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al eliminar el usuario" });
  }
});

router.post("/reset-db", async (req, res) => {
  try {
    await pool.execute("DELETE FROM usuarios WHERE rol != 'admin'");
    res.json({ message: "Base de datos restablecida de forma segura" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al restablecer la base de datos" });
  }
});

// Añadir una nueva fuente RSS
router.post("/rss", async (req, res) => {
  const { medio, link, imagen, categorias } = req.body;

  if (!medio?.trim() || !link?.trim() || !imagen?.trim() || !categorias?.trim()) {
    return res.status(400).json({ error: "Todos los campos son obligatorios y no pueden estar vacíos" });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO rss (medio, link, imagen, categorias) VALUES (?, ?, ?, ?)",
      [medio.trim(), link.trim(), imagen.trim(), categorias.trim()]
    );

    res.json({
      message: "Fuente RSS añadida correctamente",
      rssId: result.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al añadir la fuente RSS" });
  }
});

// Eliminar una fuente RSS
router.delete("/rss/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.execute("DELETE FROM rss WHERE id = ?", [id]);
    res.json({ message: "Fuente RSS eliminada correctamente" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al eliminar la fuente RSS" });
  }
});


module.exports = router;
