const bcrypt = require('bcrypt');
const { sequelize } = require('../db');
const TokenService = require('../services/tokenService');
const { Op } = require('sequelize');
const config = require('../config');

const SALT_ROUNDS = 12;

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const User = require('../models/user')(sequelize);
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already in use' });
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ name, email, password: hash, role_id: role || 3 });
    res.status(201).json({ id: user.id, email: user.email });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const User = require('../models/user')(sequelize);
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    if (user.blocked) return res.status(403).json({ error: 'User blocked' });

    const payload = { id: user.id, email: user.email, role: (await user.getRole()).name };
    const accessToken = TokenService.generateAccessToken(payload);
    const refreshToken = TokenService.generateRefreshToken({ id: user.id });

    // store refresh token in DB
    const RefreshToken = require('../models/refreshToken')(sequelize);
    await RefreshToken.create({ token: refreshToken, user_id: user.id });

    res.json({ accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });
    const RefreshToken = require('../models/refreshToken')(sequelize);
    const token = await RefreshToken.findOne({ where: { token: refreshToken } });
    if (token) {
      token.revoked = true;
      await token.save();
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });
    const RefreshToken = require('../models/refreshToken')(sequelize);
    const tokenRec = await RefreshToken.findOne({ where: { token: refreshToken, revoked: false } });
    if (!tokenRec) return res.status(401).json({ error: 'Invalid refresh token' });
    const payload = TokenService.verifyRefreshToken(refreshToken);
    const User = require('../models/user')(sequelize);
    const user = await User.findByPk(payload.id);
    if (!user) return res.status(401).json({ error: 'User not found' });
    const userRole = (await user.getRole()).name;
    const newAccess = TokenService.generateAccessToken({ id: user.id, email: user.email, role: userRole });
    res.json({ accessToken: newAccess });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const User = require('../models/user')(sequelize);
    const user = await User.findOne({ where: { email } });
    if (!user) return res.json({ ok: true });
    // generate a short-lived reset token
    const token = TokenService.generateAccessToken({ id: user.id, action: 'reset' });
    // TODO: send email with token via email service
    res.json({ ok: true, resetToken: token });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: 'token and password required' });
    const payload = TokenService.verifyAccessToken(token);
    if (!payload || payload.action !== 'reset') return res.status(400).json({ error: 'Invalid token' });
    const User = require('../models/user')(sequelize);
    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.password = await bcrypt.hash(password, SALT_ROUNDS);
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, refreshToken, forgotPassword, resetPassword };
