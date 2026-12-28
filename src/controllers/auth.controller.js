const AuthService = require('../services/auth.service');

exports.register = async (req, res, next) => {
  try {
    const result = await AuthService.register(req.body);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const result = await AuthService.refresh(req.body.refresh_token);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const result = await AuthService.logout(req.user.id, req.body.refresh_token);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const data = await AuthService.getMe(req.user.id);
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
};

exports.updateMe = async (req, res, next) => {
  try {
    const data = await AuthService.updateMe(req.user.id, req.body);
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
};
