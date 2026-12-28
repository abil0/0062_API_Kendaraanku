const BantuanService = require('../services/bantuan.service');

exports.getMany = async (req, res, next) => {
  try {
    const data = await BantuanService.getAll(req.query, req.user.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await BantuanService.create(req.user.id, req.body);
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await BantuanService.update(req.params.id, req.user.id, req.body);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const result = await BantuanService.delete(req.params.id, req.user.id);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
};
