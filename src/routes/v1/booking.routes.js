const express = require('express');
const router = express.Router();
const bookingController = require('../../controllers/booking.controller');
const bookingVal = require('../../validations/booking.validation');
const validate = require('../../middlewares/validate.middleware');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');

router.use(authMiddleware);

router.get('/', bookingController.getMany);
router.get('/:id', bookingController.getOne);
router.post('/', roleMiddleware('wisatawan'), bookingVal.createBooking, validate, bookingController.create);
router.put('/:id', roleMiddleware('wisatawan'), bookingController.update);
router.delete('/:id', roleMiddleware('wisatawan'), bookingController.remove);
router.patch('/:id/status', roleMiddleware('mitra'), bookingVal.updateStatus, validate, bookingController.updateStatus);

module.exports = router;
