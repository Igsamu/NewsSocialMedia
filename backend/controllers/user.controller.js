const pool = require("../src/config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { enviarCodigoVerificacion, enviarEmailRecuperacion } = require("../src/services/email.service");

const JWT_SECRET = process.env.JWT_SECRET || "clave_por_defecto";

module.exports = {
  updateUser: async (req, res) => {
    const { id, nombre, nick, correo, password, fecha_nacimiento } = req.body;
    if (!id)
      return res.status(400).json({ error: "El id de usuario es requerido" });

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
      const tokenTemporal = await enviarCodigoVerificacion(correo);

      return res.json({
        tokenTemporal: tokenTemporal,
        datosPendientes: {
          nombre: nombre || "",
          nick: nick || null,
          password: password || "",
          correo: correo || "",
          fechaNacimiento: fechaNacimiento || "",
        },
      });
    } catch (err) {
      console.error("Error en register:", err);
      return res.status(500).json({
        error: "Error interno en el registro.",
        detalles: err.message || err,
      });
    }
  },

  verifyCode: async (req, res) => {
    const { codigoIntroducido, tokenTemporal, datosUsuario } = req.body;

    if (!codigoIntroducido || !tokenTemporal || !datosUsuario) {
      return res.status(400).json({ error: "Faltan parámetros requeridos" });
    }

    try {
      const decodificado = jwt.verify(tokenTemporal, JWT_SECRET);

      if (decodificado.codigo !== codigoIntroducido.trim()) {
        return res
          .status(400)
          .json({ error: "El código introducido es incorrecto" });
      }

      const { nombre, nick, password, correo, fechaNacimiento } = datosUsuario;
      const hashedPassword = await bcrypt.hash(password, 10);
      const nickNormalizado = nick?.trim() || null;

      const [result] = await pool.execute(
        "INSERT INTO usuarios (nombre, nick, password, correo, fecha_nacimiento) VALUES (?, ?, ?, ?, ?)",
        [nombre, nickNormalizado, hashedPassword, correo, fechaNacimiento],
      );

      res.json({
        success: true,
        userId: result.insertId,
        message: "Usuario verificado y registrado exitosamente",
      });
    } catch (err) {
      console.error(err);
      if (err.name === "TokenExpiredError") {
        return res
          .status(400)
          .json({ error: "El código de verificación ha expirado" });
      }
      res.status(500).json({ error: "Error interno al verificar el código" });
    }
  },

  getUser: async (req, res) => {
    const { userId } = req.query;
    try {
      if (!userId)
        return res.status(400).json({ error: "Falta el parámetro userId" });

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
      res
        .status(500)
        .json({ error: "Error al recuperar los datos del usuario" });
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
        return res
          .status(400)
          .json({ error: "Correo o contraseña incorrectos" });
      }
      const user = rows[0];
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res
          .status(400)
          .json({ error: "Correo o contraseña incorrectos" });
      }

      res.json({
        message: "Login exitoso",
        userId: user.id,
        rol: user.rol,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error interno en login" });
    }
  },

  getUsers: async (req, res) => {
    try {
      const [rows] = await pool.execute(
        "SELECT id, nombre, nick, correo, fecha_nacimiento, rol FROM usuarios",
      );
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
  },

  forgotPassword: async (req, res) => {
    const { correo } = req.body;
    try {
      const [rows] = await pool.execute("SELECT id FROM usuarios WHERE correo = ?", [correo]);
      
      if (rows.length > 0) {
        const resetToken = jwt.sign({ userId: rows[0].id }, process.env.JWT_SECRET, { expiresIn: '15m' });
        await enviarEmailRecuperacion(correo, resetToken);
      }
      
      res.json({ message: "Si existe, el correo ha sido enviado" });
    } catch (err) {
      res.json({ message: "Si existe, el correo ha sido enviado" });
    }
  },

  resetPassword: async (req, res) => {
    const { token, password } = req.body;
    try {
      const decodificado = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decodificado.userId;

      const hashedPassword = await bcrypt.hash(password, 10);

      await pool.execute("UPDATE usuarios SET password = ? WHERE id = ?", [hashedPassword, userId]);

      res.json({ message: "Contraseña actualizada correctamente" });
    } catch (err) {
      console.error("Error en resetPassword:", err);
      res.status(400).json({ error: "El enlace es inválido o ha expirado" });
    }
  }
};
