const express = require('express');
const cors = require('cors');
const Parser = require('rss-parser'); // Importación arriba

const userRoutes = require('./routes/user.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de Parser fuera de la ruta para no recrearlo siempre
const parser = new Parser({
  headers: { 
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/rss+xml, application/xml, text/xml, */*',
    'Accept-Language': 'es-ES,es;q=0.9',
  },
  timeout: 10000,
});

app.use(cors());
app.use(express.json());

const axios = require('axios');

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
      maxRedirects: 5 // Para evitar el 404 si la URL se mueve
    });
    
    res.set('Content-Type', 'text/xml');
    res.send(response.data);
  } catch (error) {
    console.error(`Error en ${url}:`, error.message);
    res.send('<?xml version="1.0" encoding="UTF-8"?><rss><channel></channel></rss>');
  }
});

app.use('/api', userRoutes);

app.use(cors({
  origin: 'https://news-social-media-c2jn.vercel.app/'
}));

app.listen(PORT, '0.0.0.0/0', () => {
  console.log(`Servidor escuchando en ${PORT}`);
});