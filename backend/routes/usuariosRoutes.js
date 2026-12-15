const express = require('express');
const router = express.Router();

const autenticar = require('../middlewares/autenticar');

const {
    cadastrarUsuario,
    listarUsuarios,
    loginUsuario,
    logoutUsuario,
    buscarUsuario,
    editarUsuario,
    apagarUsuario
} = require('../controllers/usuariosController');

// Rotas públicas
router.post('/', cadastrarUsuario);
router.post('/login', loginUsuario);
router.post('/logout', logoutUsuario);

// A partir daqui, exige token
router.use(autenticar);

router.get('/', listarUsuarios);
router.get('/:id', buscarUsuario);
router.put('/:id', editarUsuario);
router.delete('/:id', apagarUsuario);

module.exports = router;