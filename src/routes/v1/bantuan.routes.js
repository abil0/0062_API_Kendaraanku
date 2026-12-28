const express = require('express');
const router = express.Router();
const bantuanController = require('../../controllers/bantuan.controller');
const bantuanVal = require('../../validations/bantuan.validation');
const validate = require('../../middlewares/validate.middleware');
const authMiddleware = require('../../middlewares/auth.middleware');

router.use(authMiddleware);

router.get('/', bantuanController.getMany);
router.post('/', bantuanVal.upsertBantuan, validate, bantuanController.create);
router.put('/:id', bantuanVal.upsertBantuan, validate, bantuanController.update);
router.delete('/:id', bantuanController.remove);

module.exports = router;
