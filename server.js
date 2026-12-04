require('dotenv').config();
const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

let cachedClient = null;

async function getDatabase() {
  if (!MONGODB_URI) {
    throw new Error('La variable de entorno MONGODB_URI no está definida.');
  }
  if (!cachedClient) {
    cachedClient = new MongoClient(MONGODB_URI);
    await cachedClient.connect();
  }
  return cachedClient.db('comercial_db');
}

// Servir archivos estáticos desde /public
app.use(express.static(path.join(__dirname, 'public')));

// Ruta principal para servir el HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Ruta GET de solo lectura hacia comercial_db -> productos
app.get('/api/productos', async (req, res) => {
  try {
    const db = await getDatabase();
    const productos = await db
      .collection('productos')
      .find({})
      .sort({ _id: 1 })
      .toArray();

    res.status(200).json(productos);
  } catch (error) {
    console.error('Error al consultar MongoDB:', error);
    res.status(500).json({
      error: 'No se pudieron obtener los productos de la base de datos.',
      detalle: error.message
    });
  }
});

// Solo escucha en puerto cuando corre local o en Codespaces
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor activo en http://localhost:${PORT}`);
  });
}

// Exportación requerida por Vercel
module.exports = app;