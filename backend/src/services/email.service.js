const Resend = require("resend").Resend;
const jwt = require("jsonwebtoken");
const resend = new Resend(process.env.RESEND_API_KEY);
const JWT_SECRET = process.env.JWT_SECRET || "clave_por_defecto";

const logoHtml = `
<table cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto;">
  <tr>
    <td style="width:60px; height:60px; position:relative; background:#12141D;">
      <table cellpadding="0" cellspacing="0" border="0" width="60" height="60">
        <tr>
          <td style="padding:0; vertical-align:middle; text-align:center;">
            <div style="width:60px; height:60px; position:relative; overflow:hidden;">
              <!-- Trapecio -->
              <div style="position:absolute; top:19px; left:12px; width:36px; height:6px; background:#F8F9FA; clip-path:polygon(0% 0%, 100% 0%, 90% 100%, 10% 100%);"></div>
              <!-- Barra vertical naranja -->
              <div style="position:absolute; top:28px; left:26px; width:8px; height:16px; background:#FF5A00;"></div>
              <!-- Cuadrado naranja arriba -->
              <div style="position:absolute; top:14px; left:29px; width:3px; height:3px; background:#FF5A00;"></div>
            </div>
          </td>
        </tr>
      </table>
    </td>
    <td style="padding-left:12px; vertical-align:middle;">
      <span style="font-family: system-ui, -apple-system, sans-serif; font-size:28px; font-weight:900; color:#FF5A00; letter-spacing:-1px; text-transform:uppercase;">TRENX</span>
    </td>
  </tr>
</table>
`;

const estiloBase = `
  body { margin:0; padding:0; background-color:#0D0F18; }
  .wrapper { background-color:#0D0F18; padding:40px 20px; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  .card { background-color:#12141D; border:1px solid #FF5A00; max-width:480px; margin:0 auto; padding:40px; }
  .titulo { font-size:22px; font-weight:800; color:#F8F9FA; margin:0 0 8px 0; letter-spacing:-0.5px; }
  .subtitulo { font-size:14px; color:#8B95A1; margin:0 0 32px 0; }
  .divider { height:1px; background-color:#1E2130; margin:0 0 32px 0; }
  .codigo-box { background-color:#0D0F18; border:1px solid #1E2130; padding:24px; text-align:center; margin:0 0 32px 0; }
  .codigo { font-size:36px; font-weight:900; color:#FF5A00; letter-spacing:8px; font-family:monospace; }
  .codigo-label { font-size:12px; color:#8B95A1; margin:8px 0 0 0; text-transform:uppercase; letter-spacing:1px; }
  .btn { display:inline-block; background-color:#FF5A00; color:#ffffff; text-decoration:none; padding:14px 32px; font-weight:700; font-size:14px; text-transform:uppercase; letter-spacing:0.5px; }
  .aviso { font-size:12px; color:#8B95A1; margin:24px 0 0 0; line-height:1.6; }
  .footer { text-align:center; margin-top:24px; font-size:11px; color:#4A5568; }
`;

function plantillaBase(contenido) {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>${estiloBase}</style>
    </head>
    <body>
      <div class="wrapper">
        <div class="card">
          <div style="text-align:center; margin-bottom:32px;">
            ${logoHtml}
          </div>
          <div class="divider"></div>
          ${contenido}
        </div>
        <div class="footer">
          © ${new Date().getFullYear()} Trenx · La red de curación de información en tiempo real
        </div>
      </div>
    </body>
    </html>
  `;
}

async function enviarCodigoVerificacion(correo) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY no está configurada en las variables de entorno");
  }

  const codigo = Math.floor(100000 + Math.random() * 900000).toString();
  const tokenTemporal = jwt.sign({ correo, codigo }, JWT_SECRET, { expiresIn: "1h" });
  const emailFrom = process.env.EMAIL_FROM || 'admin@trenx.es';

  const contenido = `
    <p class="titulo">Verifica tu cuenta</p>
    <p class="subtitulo">Introduce el siguiente código para completar tu registro.</p>
    <div class="codigo-box">
      <div class="codigo">${codigo}</div>
      <p class="codigo-label">Código de verificación</p>
    </div>
    <p class="aviso">Este código expira en <strong style="color:#F8F9FA;">1 hora</strong>. Si no has solicitado este código, ignora este mensaje.</p>
  `;

  try {
    const { data, error } = await resend.emails.send({
      from: emailFrom,
      to: correo,
      subject: "Tu código de verificación · Trenx",
      html: plantillaBase(contenido)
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

  const contenido = `
    <p class="titulo">Recupera tu contraseña</p>
    <p class="subtitulo">Has solicitado restablecer tu contraseña. Haz clic en el botón para continuar.</p>
    <div style="text-align:center; margin:0 0 32px 0;">
      <a href="${resetLink}" class="btn">Restablecer contraseña</a>
    </div>
    <p class="aviso">Este enlace caduca en <strong style="color:#F8F9FA;">15 minutos</strong>. Si no has solicitado este cambio, ignora este mensaje y tu contraseña seguirá siendo la misma.</p>
  `;

  await resend.emails.send({
    from: 'admin@trenx.es',
    to: correo,
    subject: "Recupera tu contraseña · Trenx",
    html: plantillaBase(contenido)
  });
}

module.exports = { enviarCodigoVerificacion, enviarEmailRecuperacion };