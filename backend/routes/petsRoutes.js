const express = require('express');
const router = express.Router();
const { cadastrarPet, listarPets } = require('../controllers/petsController');

router.post('/', cadastrarPet);
router.get('/', listarPets);

module.exports = router;