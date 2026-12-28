const express = require('express');
const router = express.Router();
const rencanaController = require('../../controllers/rencana.controller');
const rencanaVal = require('../../validations/rencana.validation');
const validate = require('../../middlewares/validate.middleware');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');

router.use(authMiddleware);
router.use(roleMiddleware('wisatawan'));

router.get('/', rencanaController.getMany);
router.post('/', rencanaVal.upsertRencana, validate, rencanaController.create);
router.put('/:id', rencanaVal.upsertRencana, validate, rencanaController.update);
router.delete('/:id', rencanaController.remove);

module.exports = router;
