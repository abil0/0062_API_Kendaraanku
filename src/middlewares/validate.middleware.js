const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const arrayErrors = result.array();
    const fieldErrors = {};
    for (const err of arrayErrors) {
      if (err.path && !fieldErrors[err.path]) {
        fieldErrors[err.path] = err.msg;
      }
    }
    return res.status(400).json({
      success: false,
      message: arrayErrors[0]?.msg || 'Validasi gagal.',
      errors: fieldErrors
    });
  }
  return next();
};

module.exports = validate;
