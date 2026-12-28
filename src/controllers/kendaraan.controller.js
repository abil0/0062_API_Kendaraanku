const KendaraanService = require('../services/kendaraan.service');

exports.getMany = async (req, res, next) => {
  try {
    const data = await KendaraanService.getAll(req.query, req.user);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const data = await KendaraanService.getById(req.params.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await KendaraanService.create(req.user.id, req.body);
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await KendaraanService.update(req.params.id, req.user.id, req.body);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const result = await KendaraanService.delete(req.params.id, req.user.id);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
};
