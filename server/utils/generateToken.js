const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'queueless_super_secret_jwt_key_2026_spec', {
    expiresIn: '30d',
  });
};

module.exports = generateToken;
