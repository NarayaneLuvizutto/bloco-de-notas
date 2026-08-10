const express = require('express');
const controller = require('../controllers/nota-controller');
const authenticate = require('../middlewares/auth-middleware');

const router = express.Router();
router.use(authenticate);

router.route('/').get(controller.listar).post(controller.criar).delete(controller.excluirEmMassa);
router.route('/:notaId').get(controller.obter).put(controller.atualizar).delete(controller.excluir);

module.exports = router;
