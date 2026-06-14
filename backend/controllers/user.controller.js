const pool = require('../src/config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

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
      res.status(500).json({ error: "Error al registrar el usuario" });
    }
  },

  getUser: async (req, res) => {
    // Allow fetching current user when authenticated without providing userId
    let { userId } = req.query;
    try {
      if (!userId && req.user) userId = req.user.id;
      if (!userId) return res.status(400).json({ error: 'Falta userId o no estás autenticado' });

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
  },

  me: async (req, res) => {
    // New endpoint: returns the authenticated user's data based on token
    try {
      if (!req.user) return res.status(401).json({ error: 'No token provided' });
      const [rows] = await pool.execute(
        "SELECT id, nombre, nick, correo, fecha_nacimiento, rol FROM usuarios WHERE id = ?",
        [req.user.id]
      );
      if (!rows || rows.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
      res.json({ user: rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al recuperar el usuario autenticado' });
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
      const token = jwt.sign({ id: user.id, rol: user.rol }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
      // Set token as secure HttpOnly cookie for browsers
      res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7*24*60*60*1000 });
      // Also set a non-HttpOnly token cookie as a fallback so frontends that cannot use credentials can read it (less secure)
      res.cookie('token_public', token, { httpOnly: false, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7*24*60*60*1000 });
      res.set('Access-Control-Expose-Headers', 'Authorization');

      res.json({
        message: "Login exitoso",
        userId: user.id,
        rol: user.rol,
        token
      });
    } catch (err) {
      console.error('--- ERROR CRÍTICO EN LOGIN ---');
      console.error('Mensaje:', err.message);
      console.error('Stack:', err.stack);
      res.status(500).json({ error: "Error interno", detalle: err.message });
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
