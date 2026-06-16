const pool = require('../src/config/db');
const bcrypt = require('bcrypt');

module.exports = {
  updateUser: async (req, res) => {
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
  },

  register: async (req, res) => {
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
      res.status(502).json({ error: "Error al registrar el usuario", detalle: err.message });
    }
  },

  verifyCode: async (req, res) => {
    return res.status(400).json({ error: "Método deshabilitado" });
  },

  getUser: async (req, res) => {
    const { userId } = req.query;
    try {
      if (!userId) return res.status(400).json({ error: 'Falta userId' });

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
      res.status(502).json({ error: "Error al recuperar los datos del usuario", detalle: err.message });
    }
  },

  checkNick: async (req, res) => {
    const { nick } = req.query;
    try {
      const [rows] = await pool.execute(
        "SELECT nick FROM usuarios WHERE nick = ?",
        [nick],
      );
      res.json({ exists: rows.length > 0 });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error al verificar el nick" });
    }
  },

  checkEmail: async (req, res) => {
    const { correo } = req.query;
    try {
      const [rows] = await pool.execute(
        "SELECT correo FROM usuarios WHERE correo = ?",
        [correo],
      );
      res.json({ exists: rows.length > 0 });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error al verificar el correo" });
    }
  },

  login: async (req, res) => {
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
      console.error('--- ERROR CRÍTICO EN LOGIN ---');
      console.error('Mensaje:', err.message);
      console.error('Stack:', err.stack);
      res.status(502).json({ error: "Error interno en login", detalle: err.message });
    }
  },

  getUsers: async (req, res) => {
    try {
      const [rows] = await pool.execute("SELECT id, nombre, nick, correo, fecha_nacimiento, rol FROM usuarios");
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error al recuperar los usuarios" });
    }
  },

  deleteUser: async (req, res) => {
    const { userId } = req.params;
    try {
      await pool.execute("DELETE FROM usuarios WHERE id = ?", [userId]);
      res.json({ message: "Usuario eliminado correctamente" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error al eliminar el usuario" });
    }
  }
};
