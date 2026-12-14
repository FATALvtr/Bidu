const usuariosRoutes = require('./routes/usuariosRoutes');
const petsRoutes = require('./routes/petsRoutes');
const passeiosRoutes = require('./routes/passeiosRoutes');
const avaliacaoRoutes = require('./routes/avaliacaoRoutes');


const express = require('express');
const cors = require('cors');

const app = express();

// Configurações
app.use(cors());
app.use(express.json());
app.use('/api/pets', petsRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/passeios', passeiosRoutes);
app.use('/api/avaliacao', avaliacaoRoutes);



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
