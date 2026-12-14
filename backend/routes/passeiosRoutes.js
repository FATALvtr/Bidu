const express = require('express');
const router = express.Router();
const { solicitarPasseio, listarPasseios, avancarPasseio } = require('../controllers/passeiosController');

router.post('/', solicitarPasseio);
router.get('/', listarPasseios);
router.patch('/:id/avancar', avancarPasseio);

module.exports = router;