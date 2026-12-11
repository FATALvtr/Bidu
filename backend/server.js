const usuariosRoutes = require('./routes/usuariosRoutes');

const express = require('express');
const cors = require('cors');

const app = express();

// Configurações
app.use(cors());
app.use(express.json());

// Rota inicial da API
app.get('/', (req, res) => {
    res.json({
        mensagem: 'Bem-vindo à API do BIDU!',
        status: 'Servidor funcionando!'
    });
});

// Inicialização do servidor
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor BIDU rodando na porta ${PORT}`);
});

app.use('/api/usuarios', usuariosRoutes);