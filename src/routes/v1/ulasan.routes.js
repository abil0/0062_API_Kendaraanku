const express = require('express');
const router = express.Router();
const ulasanController = require('../../controllers/ulasan.controller');
const ulasanVal = require('../../validations/ulasan.validation');
const validate = require('../../middlewares/validate.middleware');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');

router.use(authMiddleware);

router.get('/', ulasanController.getMany);
router.post('/', roleMiddleware('wisatawan'), ulasanVal.createUlasan, validate, ulasanController.create);
router.put('/:id', roleMiddleware('wisatawan'), ulasanVal.updateUlasan, validate, ulasanController.update);
router.delete('/:id', roleMiddleware('wisatawan'), ulasanController.remove);

module.exports = router;
