const express = require('express');
const router = express.Router();
const {
    criarAvaliacao,
    listarAvaliacoes,
    obterRanking
} = require('../controllers/avaliacaoController');

router.post('/', criarAvaliacao);
router.get('/', listarAvaliacoes);
router.get('/ranking', obterRanking);

module.exports = router;