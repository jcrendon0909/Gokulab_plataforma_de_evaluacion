const express = require('express');
const router = express.Router();
const { solicitarSeguimiento, listarSolicitudes, actualizarEstado } = require('../controllers/restartLeadsController');

router.post('/request', solicitarSeguimiento);
router.get('/', listarSolicitudes);
router.patch('/:id/status', actualizarEstado);

module.exports = router;