const express = require('express');
const router = express.Router();
const autenticar = require('../middlewares/autenticar');
router.use(autenticar);

const {
    solicitarPasseio,
    listarPasseios,
    buscarPasseio,
    editarPasseio,
    apagarPasseio,
    aceitarPasseio,
    concluirPasseio
} = require('../controllers/passeiosController');

router.post('/', solicitarPasseio);
router.get('/', listarPasseios);
router.get('/:id', buscarPasseio);
router.put('/:id', editarPasseio);
router.delete('/:id', apagarPasseio);
router.put('/:id/aceitar', aceitarPasseio);
router.put('/:id/concluir', concluirPasseio);

module.exports = router;