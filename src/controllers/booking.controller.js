const BookingService = require('../services/booking.service');

exports.getMany = async (req, res, next) => {
  try {
    const data = await BookingService.getAll(req.query, req.user);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const data = await BookingService.getById(req.params.id, req.user);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await BookingService.create(req.user.id, req.body);
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await BookingService.updateByTourist(req.params.id, req.user.id, req.body);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const data = await BookingService.updateStatusByPartner(
      req.params.id,
      req.user.id,
      req.body.status
    );
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const result = await BookingService.deleteByTourist(req.params.id, req.user.id);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
};
