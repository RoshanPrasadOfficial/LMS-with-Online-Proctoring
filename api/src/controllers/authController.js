const bcrypt = require('bcrypt');
const { sequelize } = require('../db/index');
const TokenService = require('../services/tokenService');
const { Op } = require('sequelize');
const config = require('../config');
const db = require('../db');
const SALT_ROUNDS = 12;

const register = async (req, res, next) => {
  try {
    const { name, email, password, role, role_id } = req.body;
    const User = sequelize.models.User;

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already in use' });

    const hash = await bcrypt.hash(password, SALT_ROUNDS);

    // Map string roles to your DB IDs
    // Assuming 1 = Admin, 3 = Student based on your code
    let roleId = 1;
    if (role === 'admin') roleId = 1;
    if (role === 'student') roleId = 3;

    const user = await User.create({
      name,
      email,
      password: hash,
      role_id: roleId
    });

    res.status(201).json({ id: user.id, email: user.email });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const User = sequelize.models.User;
    const Role = sequelize.models.Role;
    const LoginDetails = sequelize.models.LoginDetails;

    // 1. Find user (No 'include' here to avoid the Alias error)
    const user = await User.findOne({
      where: { email },
      include: [{ model: Role, as: 'role' }]
    });

    // Check if user exists BEFORE doing anything else
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    // 2. Fetch role name using the role_id column
    const roleRecord = await Role.findByPk(user.role_id);
    const roleName = roleRecord ? roleRecord.name : 'student';



    const accessToken = TokenService.generateAccessToken({ id: user.id, role: roleName });
    const refreshToken = TokenService.generateRefreshToken({ id: user.id });

    // 2. LOG THE LOGIN to the single table
    await LoginDetails.create({
      user_id: user.id,
      username: user.email,
      password: user.password, // Store hash, or omit if just logging session
      role: roleName,
      accessToken: accessToken,
      status: '1', // Active
      login_time: new Date()
    });


    const RefreshToken = sequelize.models.RefreshToken;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);

    await RefreshToken.create({
      token: refreshToken,
      user_id: user.id,
      expires_at: expiryDate
    });

    // 3. FINAL RESPONSE (Fixed casing and dynamic role)
    return res.status(200).json({
      success: true,
      accessToken: accessToken, // Fixed: uppercase 'T'
      refreshToken: refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: roleName      // Fixed: uses actual role from DB (admin or student)
      }
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};

const getLoginHistory = async (req, res, next) => {
  try {
    const LoginDetails = sequelize.models.LoginDetails;
    const history = await LoginDetails.findAll({
      order: [['login_time', 'DESC']],
      limit: 100
    });

    // Map to match frontend expectations
    const mappedHistory = history.map(h => ({
      id: h.id,
      email: h.username,
      role: h.role || 'Student',
      login_time: h.login_time,
      status: h.status === '1' ? 'Success' : 'Failed',
      ip_address: '127.0.0.1',
      user_agent: 'Browser'
    }));

    res.json(mappedHistory);
  } catch (err) {
    console.error("LOGIN HISTORY ERROR:", err);
    res.status(500).json({ error: err.message });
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

module.exports = { register, login, logout, refreshToken, forgotPassword, resetPassword, getLoginHistory };
