const express = require('express');
const router = express.Router();
const { solicitarSeguimiento, listarSolicitudes } = require('../controllers/restartLeadsController');

router.post('/request', solicitarSeguimiento);
router.get('/', listarSolicitudes);

module.exports = router;