const jwt = require('jsonwebtoken');
const config = require('../config');
const { sequelize } = require('../db');

const TokenService = {
  generateAccessToken(payload) {
    return jwt.sign(payload, config.jwt.accessSecret, { expiresIn: config.jwt.accessTtl });
  },
  generateRefreshToken(payload) {
    return jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshTtl });
  },
  verifyAccessToken(token) {
    return jwt.verify(token, config.jwt.accessSecret);
  },
  verifyRefreshToken(token) {
    return jwt.verify(token, config.jwt.refreshSecret);
  }
};

module.exports = TokenService;
