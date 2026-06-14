require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const userRoutes = require('./routes/user.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS configurado desde .env o por defecto abierto (ajustar en producción)
const corsOptions = { origin: process.env.CORS_ORIGIN || '*' };
app.use(cors(corsOptions));
app.use(express.json());

// Proxy sencillo para RSS (valida query param url)
app.get('/api/proxy-rss', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).send('Falta URL');

  try {
    const response = await axios.get(url, {
      responseType: 'text',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:124.0) Gecko/20100101 Firefox/124.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'es-ES,es;q=0.8,en-US;q=0.5,en;q=0.3',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      maxRedirects: 5,
      timeout: 10000
    });

    res.set('Content-Type', 'text/xml');
    res.send(response.data);
  } catch (error) {
    console.error(`Error proxying ${url}:`, error?.message || error);
    res.set('Content-Type', 'application/xml');
    res.status(502).send('<?xml version="1.0" encoding="UTF-8"?><rss><channel></channel></rss>');
  }
});

// Rutas de la API
app.use('/api', userRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor escuchando en ${PORT}`);
});