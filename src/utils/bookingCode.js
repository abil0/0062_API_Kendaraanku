const crypto = require('crypto');

function generateBookingCode() {
  const num = crypto.randomInt(1000, 9999);
  return `KND-${num}`;
}

module.exports = { generateBookingCode };
