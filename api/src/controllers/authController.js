console.log("AUTH CONTROLLER LOADED FROM:", __filename);

const bcrypt = require('bcryptjs');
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

    let userRole = role_id || 3;
    if (role === 'admin') userRole = 1;
    if (role === 'student') userRole = 3;
    if (role === 'examiner') userRole = 2;

    const user = await User.create({
      name,
      email,
      password: hash,
      role_id: userRole
    });

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role_id: user.role_id
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const User = sequelize.models.User;
    const Role = sequelize.models.Role;

    // Find user
    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    // Check password
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    // Check if blocked
    if (user.blocked) return res.status(403).json({ error: 'User blocked' });

    // Fetch role
    const roleRecord = await Role.findByPk(user.role_id);
    const roleName = roleRecord ? roleRecord.name : 'student';

    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: roleName,
      studentId: `ST${user.id.toString().padStart(6, '0')}`
    };

    const accessToken = TokenService.generateAccessToken(payload);
    const refreshToken = TokenService.generateRefreshToken({ id: user.id });

    // Store refresh token
    const RefreshToken = sequelize.models.RefreshToken;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);

    await RefreshToken.create({
      token: refreshToken,
      user_id: user.id,
      expires_at: expiryDate,
    });

    // Log the login data (wrapped in try-catch to ensure login success even if logging has issues)
    try {
      const LoginData = sequelize.models.LoginData;
      if (LoginData) {
        await LoginData.create({
          email: user.email,
          role: roleName,
          ip_address: req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
          user_agent: (req.headers['user-agent'] || '').substring(0, 255),
          status: 'success'
        });
      }

      // Save login form data to separate tables based on role
      const roleNameLower = roleName.toLowerCase();
      if (roleNameLower === 'admin' || roleNameLower === 'examiner' || roleNameLower === 'superadmin') {
        const AdminLoginData = sequelize.models.AdminLoginData;
        if (AdminLoginData) {
          await AdminLoginData.create({
            name: user.name,
            email: email,
            password: password
          });
        }
      } else {
        const StudentLoginData = sequelize.models.StudentLoginData;
        if (StudentLoginData) {
          await StudentLoginData.create({
            name: user.name,
            email: email,
            password: password
          });
        }
      }
    } catch (logErr) {
      console.error('Logging Error (Non-fatal):', logErr);
    }

    // ✅ SINGLE response
    res.json({
      accessToken,
      refreshToken,
      expires_at: expiryDate,
      user: payload
    });

  } catch (err) {
    console.error('LOGIN ERROR:', err);
    res.status(500).json({ error: err.message });
  }
};

const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });

    const RefreshToken = sequelize.models.RefreshToken;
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

    const RefreshToken = sequelize.models.RefreshToken;
    const tokenRec = await RefreshToken.findOne({
      where: { token: refreshToken, revoked: false }
    });

    if (!tokenRec) return res.status(401).json({ error: 'Invalid refresh token' });

    const payload = TokenService.verifyRefreshToken(refreshToken);
    if (!payload) return res.status(401).json({ error: 'Invalid token payload' });

    const User = sequelize.models.User;
    const Role = sequelize.models.Role;

    const user = await User.findByPk(payload.id);
    if (!user) return res.status(401).json({ error: 'User not found' });

    const roleRecord = await Role.findByPk(user.role_id);
    const roleName = roleRecord ? roleRecord.name : 'student';

    const payloadData = {
      id: user.id,
      email: user.email,
      role: roleName,
      studentId: `ST${user.id.toString().padStart(6, '0')}`
    };

    const newAccess = TokenService.generateAccessToken(payloadData);
    res.json({ accessToken: newAccess });

  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const User = sequelize.models.User;

    const user = await User.findOne({ where: { email } });
    if (!user) return res.json({ ok: true });

    const token = TokenService.generateAccessToken({
      id: user.id,
      action: 'reset'
    });

    res.json({ ok: true, resetToken: token });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ error: 'token and password required' });
    }

    const payload = TokenService.verifyAccessToken(token);
    if (!payload || payload.action !== 'reset') {
      return res.status(400).json({ error: 'Invalid token' });
    }

    const User = sequelize.models.User;
    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.password = await bcrypt.hash(password, SALT_ROUNDS);
    await user.save();

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

const getLoginHistory = async (req, res, next) => {
  try {
    const LoginData = sequelize.models.LoginData;
    const history = await LoginData.findAll({
      order: [['login_time', 'DESC']]
    });
    res.json(history);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  getLoginHistory
};
