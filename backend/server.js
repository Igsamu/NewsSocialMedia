require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const cors = require('cors');
const axios = require('axios');
const userRoutes = require('./routes/user.routes');
const dbPool = require('./src/config/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.set('trust proxy', 1);

// 1. Capa de seguridad base para cabeceras HTTP
app.use(helmet());

// 2. CONFIGURACIÓN DE CORS (Debe ejecutarse antes que cualquier respuesta del Limiter)
const rawCors = process.env.CORS_ORIGIN || '';
const allowedOrigins = rawCors.split(',').map(s => s.trim()).filter(Boolean);

const corsOptions = {
  origin: function(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.length === 0) {
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin) || allowedOrigins.includes(new URL(origin).hostname)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Authorization','Content-Type'],
  credentials: Boolean(allowedOrigins.length)
};

app.use((req, res, next) => {
  cors(corsOptions)(req, res, (err) => {
    if (err) {
      console.warn('CORS check failed:', err.message);
      return res.status(403).json({ error: 'CORS not allowed' });
    }
    next();
  });
});

// 3. LIMITADOR DE PETICIONES (Ajustado para demandas concurrentes altas de RSS)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Ventana de 15 minutos
  max: Number(process.env.RATE_MAX) || (process.env.NODE_ENV === 'production' ? 1500 : 5000), 
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiadas solicitudes desde esta IP, por favor intente más tarde." }
});
app.use(limiter);

// 4. Middlewares de lectura de datos y Logs
app.use(express.json());
if (process.env.NODE_ENV === 'production') app.use(morgan('combined')); else app.use(morgan('dev'));

// 5. PROXY DE RSS OPTIMIZADO (Abierto para cualquier medio dinámico de la base de datos)
app.get('/api/proxy-rss', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'Falta parametro url' });

  let parsed;
  try {
    parsed = new URL(url);
  } catch (err) {
    return res.status(400).json({ error: 'URL inválida' });
  }

  try {
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/rss+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      maxRedirects: 5,
      timeout: Number(process.env.PROXY_TIMEOUT_MS) || 10000
    });

    const contentType = response.headers['content-type'] || 'application/octet-stream';
    res.set('Content-Type', contentType);
    return res.status(response.status).send(Buffer.from(response.data));
  } catch (error) {
    console.error('Proxy error for %s: %s', url, error?.message || error);
    const status = error.response?.status || 502;
    const message = error.response?.statusText || (error.code ? error.code : 'Bad Gateway');
    return res.status(status).json({ error: 'Error proxying url', detail: message });
  }
});

// 6. Enrutador secundario de usuarios y contenidos
app.use('/api', userRoutes);

// Manejador para rutas globales no encontradas
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// Manejador centralizado de errores del servidor
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({ error: 'Internal Server Error' });
});

// Cierre limpio de procesos (Graceful shutdown)
const shutdown = async () => {
  console.log('Shutting down server...');
  try {
    await dbPool.end();
    console.log('DB pool closed.');
  } catch (e) {
    console.error('Error closing DB pool', e);
  }
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Inicialización de la pasarela y conexiones
const start = async () => {
  try {
    await dbPool.testConnection();
    console.log('DB conectado correctamente');
  } catch (e) {
    console.error('Fallo al conectar a la base de datos:', e && e.message ? e.message : e);
    process.exit(1);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor escuchando en ${PORT}`);
  });
};

start();