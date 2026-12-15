const express = require('express');
const cors = require('cors');
require('dotenv').config();
const usuariosRoutes = require('./routes/usuariosRoutes');
const petsRoutes = require('./routes/petsRoutes');
const passeiosRoutes = require('./routes/passeiosRoutes');

const db = require('./database/database');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        mensagem: 'Bem-vindo à API do BIDU!',
        status: 'Servidor funcionando!'
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'online',
        banco: db.open ? 'conectado' : 'desconectado'
    });
});

const PORT = process.env.PORT || 3000;

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/pets', petsRoutes);
app.use('/api/passeios', passeiosRoutes);

app.listen(PORT, () => {
    console.log(`Servidor BIDU rodando na porta ${PORT}`);
});