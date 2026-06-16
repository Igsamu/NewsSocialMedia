const { Resend } = require("resend");
const jwt = require("jsonwebtoken");

const resend = new Resend(process.env.RESEND_API_KEY);
const JWT_SECRET = process.env.JWT_SECRET || "clave_por_defecto";

async function enviarCodigoVerificacion(correo) {
  const codigo = Math.floor(100000 + Math.random() * 900000).toString();

  const tokenTemporal = jwt.sign({ correo, codigo }, JWT_SECRET, {
    expiresIn: "1h",
  });
  console.log("Token generado, llamando a Resend...");
  try {
    const result = await resend.emails.send({
      from: "<onboarding@resend.dev>",
      to: correo,
      subject: "Tu código de verificación de cuenta",
      html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2>¡Ya casi estás listo!</h2>
        <p>Introduce el siguiente código en la pantalla de registro para verificar tu cuenta. Este código expirará en 1 hora.</p>
        <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; border-radius: 4px; margin: 20px 0;">
          ${codigo}
        </div>
        <p>Si no has intentado registrarte en nuestra plataforma, puedes ignorar este correo de forma segura.</p>
      </div>
    `,
    });
    console.log("ÉXITO: Resend aceptó el envío. ID:", result.id);
    return tokenTemporal;
  } catch (error) {
    console.error("ERROR CRÍTICO EN RESEND:", error);
    throw error; // Esto debería reflejarse en los logs de Render
  }

  return tokenTemporal;
}

module.exports = { enviarCodigoVerificacion };
