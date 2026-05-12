require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const petRoutes = require('./routes/petRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mascotas_virtuales';

app.use(express.json());
app.use('/pets', petRoutes);
app.use(express.static(path.join(__dirname, 'public')));

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor en http://localhost:${PORT}`);
      console.log(`MongoDB: ${MONGODB_URI}`);
    });
  })
  .catch((err) => {
    console.error('Error al conectar MongoDB:', err.message);
    process.exit(1);
  });
