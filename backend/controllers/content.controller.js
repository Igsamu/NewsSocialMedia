const pool = require("../src/config/db");

module.exports = {
  addRss: async (req, res) => {
    const { userId, rssIds } = req.body;
    if (!userId)
      return res.status(400).json({ error: "El userId es obligatorio" });

    try {
      await pool.execute("DELETE FROM usuario_rss WHERE usuario_id = ?", [
        userId,
      ]);

      if (rssIds && rssIds.length > 0) {
        for (const rssId of rssIds) {
          await pool.execute(
            "INSERT INTO usuario_rss (usuario_id, rss_id) VALUES (?, ?)",
            [userId, rssId],
          );
        }
      }

      res.json({ message: "Fuentes actualizadas con éxito" });
    } catch (err) {
      console.error("Error en addRss:", err);
      res
        .status(500)
        .json({ error: "Error en el servidor al actualizar fuentes" });
    }
  },

  getRss: async (req, res) => {
    try {
      const [rows] = await pool.execute(
        "SELECT id, medio, link, imagen, categorias FROM rss",
      );
      res.json({ rss: rows || [] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error en el servidor" });
    }
  },

  getUserRss: async (req, res) => {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: "Falta el parámetro userId" });
    }

    try {
      const [rows] = await pool.execute(
        "SELECT r.id, r.medio, r.link, r.imagen, r.categorias FROM rss r JOIN usuario_rss ur ON r.id = ur.rss_id WHERE ur.usuario_id = ?",
        [userId],
      );
      res.json({ rss: rows || [] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error en el servidor" });
    }
  },

  statsUsers: async (req, res) => {
    try {
      const [rows] = await pool.execute(
        "SELECT COUNT(*) as total FROM usuarios",
      );
      res.json({ total: rows[0]?.total || 0 });
    } catch (err) {
      console.error("--- ERROR EN CONTEO DE USUARIOS ---", err.message);
      res.status(500).json({ error: "Error al contar los usuarios" });
    }
  },

  statsRss: async (req, res) => {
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

          if (!response.ok) return { ...rss, active: false };

          const text = await response.text();
          const tieneContenido =
            text.includes('<item') ||
            text.includes('<entry') ||
            text.includes('<rss') ||
            text.includes('<channel');
          return { ...rss, active: tieneContenido };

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
      console.error('--- ERROR EN STATS RSS ---', error.message);
      res.status(500).json({ error: "Error al verificar el estado de los RSS" });
    }
  },

  createRss: async (req, res) => {
    const { medio, link, imagen, categorias } = req.body;

    if (
      !medio?.trim() ||
      !link?.trim() ||
      !imagen?.trim() ||
      !categorias?.trim()
    ) {
      return res
        .status(400)
        .json({
          error: "Todos los campos son obligatorios y no pueden estar vacíos",
        });
    }

    try {
      const [result] = await pool.execute(
        "INSERT INTO rss (medio, link, imagen, categorias) VALUES (?, ?, ?, ?)",
        [medio.trim(), link.trim(), imagen.trim(), categorias.trim()],
      );

      res.json({
        message: "Fuente RSS añadida correctamente",
        rssId: result.insertId,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error al añadir la fuente RSS" });
    }
  },

  deleteRss: async (req, res) => {
    const { id } = req.params;
    try {
      await pool.execute("DELETE FROM rss WHERE id = ?", [id]);
      res.json({ message: "Fuente RSS eliminada correctamente" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error al eliminar la fuente RSS" });
    }
  },

  resetDb: async (req, res) => {
    try {
      await pool.execute("DELETE FROM usuarios WHERE rol != 'admin'");
      res.json({ message: "Base de datos restablecida de forma segura" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error al restablecer la base de datos" });
    }
  },
};
