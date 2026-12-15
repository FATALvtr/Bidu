const express = require('express');
const router = express.Router();
const { solicitarPasseio, listarPasseios, avancarPasseio, avaliarPasseio } = require('../controllers/passeiosController');

router.post('/', solicitarPasseio);
router.get('/', listarPasseios);
router.patch('/:id/avancar', avancarPasseio);
router.post('/:id/avaliar', avaliarPasseio);

module.exports = router;