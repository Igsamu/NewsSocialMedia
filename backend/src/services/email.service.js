const Resend = require("resend").Resend;
const jwt = require("jsonwebtoken");

console.log("LOG: Inicializando servicio de email...");
console.log("API Key configurada:", !!process.env.RESEND_API_KEY);
console.log("Email FROM:", process.env.EMAIL_FROM);

const resend = new Resend(process.env.RESEND_API_KEY);
const JWT_SECRET = process.env.JWT_SECRET || "clave_por_defecto";

async function enviarCodigoVerificacion(correo) {
  console.log(">>> [EMAIL SERVICE] Iniciando proceso para:", correo);
  
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY no está configurada en las variables de entorno");
  }
  
  const codigo = Math.floor(100000 + Math.random() * 900000).toString();
  const tokenTemporal = jwt.sign({ correo, codigo }, JWT_SECRET, { expiresIn: "1h" });
  const emailFrom = process.env.EMAIL_FROM || 'onboarding@resend.dev';

  try {
    console.log(">>> [EMAIL SERVICE] Enviando desde:", emailFrom);
    console.log(">>> [EMAIL SERVICE] Enviando a:", correo);
    console.log(">>> [EMAIL SERVICE] Código:", codigo);
    
    const result = await resend.emails.send({
      from: emailFrom,
      to: correo,
      subject: "Tu código de verificación",
      html: `<p>Tu código de verificación es: <strong>${codigo}</strong></p><p>Este código expira en 1 hora.</p>`
    });
    
    console.log(">>> [EMAIL SERVICE] Respuesta completa de Resend:", JSON.stringify(result, null, 2));
    
    // Manejar tanto formato de error como de éxito
    if (result.error) {
      console.error(">>> [EMAIL SERVICE] Error en resultado:", result.error);
      throw new Error(result.error.message || "Error al enviar email");
    }
    
    // Resend retorna { id: "..." } en caso de éxito
    if (!result.id) {
      console.error(">>> [EMAIL SERVICE] Sin ID en respuesta. Respuesta completa:", result);
      throw new Error("No se recibió confirmación de envío de Resend. Verifica la API Key y el dominio de email.");
    }
    
    console.log(">>> [EMAIL SERVICE] ✓ Email enviado exitosamente. ID:", result.id);
    return tokenTemporal;
  } catch (error) {
    console.error(">>> [EMAIL SERVICE] Error crítico:", error.message || error);
    console.error(">>> [EMAIL SERVICE] Stack:", error.stack);
    throw error;
  }
}

module.exports = { enviarCodigoVerificacion };