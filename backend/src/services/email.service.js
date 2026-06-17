const Resend = require("resend").Resend;
const jwt = require("jsonwebtoken");

console.log("LOG: Inicializando servicio de email...");
console.log("API Key configurada:", !!process.env.RESEND_API_KEY);
console.log("Email FROM:", process.env.EMAIL_FROM);

const resend = new Resend(process.env.RESEND_API_KEY);
const JWT_SECRET = process.env.JWT_SECRET || "clave_por_defecto";

async function enviarCodigoVerificacion(correo) {
  
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY no está configurada en las variables de entorno");
  }
  
  const codigo = Math.floor(100000 + Math.random() * 900000).toString();
  const tokenTemporal = jwt.sign({ correo, codigo }, JWT_SECRET, { expiresIn: "1h" });
  const emailFrom = process.env.EMAIL_FROM || 'admin@trenx.es';

  try {    
    const { data, error } = await resend.emails.send({
      from: emailFrom,
      to: correo,
      subject: "Tu código de verificación",
      html: `<p>Tu código de verificación es: <strong>${codigo}</strong></p><p>Este código expira en 1 hora.</p>`
    });
    
    if (error) {
      console.error("Error Resend:", error);
      throw new Error(error.message || "Error al enviar email");
    }
    
    if (!data || !data.id) {
      throw new Error("No se recibió confirmación de envío de Resend.");
    }
    
    return tokenTemporal;

  } catch (error) {
    console.error("Error crítico:", error.message || error);
    throw error;
  }
}

async function enviarEmailRecuperacion(correo, token) {
  const resetLink = `https://news-social-media-c2jn.vercel.app/reset-password?token=${token}`;
  
  await resend.emails.send({
    from: 'admin@trenx.es',
    to: correo,
    subject: "Restablecer tu contraseña",
    html: `
      <h2>Recuperación de contraseña</h2>
      <p>Has solicitado cambiar tu contraseña. Haz clic en el enlace de abajo:</p>
      <a href="${resetLink}" style="padding: 10px; background: #FF5A00; color: white;">Restablecer contraseña</a>
      <p>Este enlace caducará en 15 minutos.</p>
    `
  });
}

module.exports = { enviarCodigoVerificacion, enviarEmailRecuperacion };