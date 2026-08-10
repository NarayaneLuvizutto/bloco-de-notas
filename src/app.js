const express = require('express');
const authRoutes = require('./routes/auth-routes');
const notaRoutes = require('./routes/nota-routes');
const usuarioRoutes = require('./routes/usuario-routes');
const { errorHandler, notFoundHandler } = require('./middlewares/error-handler');

const app = express();

app.use(express.json());
app.use(express.static('public'));
app.use('/usuarios', usuarioRoutes);
app.use('/auth', authRoutes);
app.use('/notas', notaRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
