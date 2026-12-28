const express = require('express');
const router = express.Router();
const kendaraanController = require('../../controllers/kendaraan.controller');
const kendaraanVal = require('../../validations/kendaraan.validation');
const validate = require('../../middlewares/validate.middleware');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');

router.use(authMiddleware);

router.get('/', kendaraanController.getMany);
router.get('/:id', kendaraanController.getOne);
router.post('/', roleMiddleware('mitra'), kendaraanVal.upsertKendaraan, validate, kendaraanController.create);
router.put('/:id', roleMiddleware('mitra'), kendaraanVal.upsertKendaraan, validate, kendaraanController.update);
router.delete('/:id', roleMiddleware('mitra'), kendaraanController.remove);

module.exports = router;
