
const express = require('express');

const router = express.Router();

const {
    cadastrarUsuario,
    listarUsuarios
} = require('../controllers/usuariosController');

// Cadastrar usuário
router.post('/', cadastrarUsuario);

// Listar usuários
router.get('/', listarUsuarios);

module.exports = router;
