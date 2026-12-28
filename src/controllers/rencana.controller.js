const RencanaService = require('../services/rencana.service');

exports.getMany = async (req, res, next) => {
  try {
    const data = await RencanaService.getAll(req.query, req.user.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await RencanaService.create(req.user.id, req.body);
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await RencanaService.update(req.params.id, req.user.id, req.body);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const result = await RencanaService.delete(req.params.id, req.user.id);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
};
