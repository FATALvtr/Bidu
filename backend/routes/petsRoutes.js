
const express = require('express');

const router = express.Router();

const autenticar = require('../middlewares/autenticar');

router.use(autenticar);

const {
    cadastrarPet,
    listarPets
} = require('../controllers/petsController');

// Cadastrar pet
router.post('/', cadastrarPet);

// Listar pets de um tutor
router.get('/tutor/:usuario_id', listarPets);


module.exports = router;
