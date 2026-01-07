const { sequelize } = require('../db');

const listUsers = async (req, res, next) => {
  try {
    const User = require('../models/user')(sequelize);
    const users = await User.findAll({ attributes: ['id', 'name', 'email', 'role_id', 'is_verified', 'blocked'] });
    res.json(users);
  } catch (err) {
    next(err);
  }
};

const getUser = async (req, res, next) => {
  try {
    const User = require('../models/user')(sequelize);
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const bcrypt = require('bcrypt');
    const SALT_ROUNDS = 12;
    const User = require('../models/user')(sequelize);
    const { name, email, password, role_id } = req.body;
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const u = await User.create({ name, email, password: hash, role_id: role_id || 3 });
    res.status(201).json({ id: u.id, email: u.email });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const User = require('../models/user')(sequelize);
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const allowed = ['name', 'email', 'is_verified', 'blocked'];
    allowed.forEach((k) => { if (req.body[k] !== undefined) user[k] = req.body[k]; });
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const User = require('../models/user')(sequelize);
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.destroy();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

const bulkUpload = async (req, res, next) => {
  try {
    // Expect CSV file under multipart/form-data 'file'
    // Placeholder: parse CSV and create users
    res.json({ ok: true, message: 'Bulk upload endpoint - implement CSV parsing' });
  } catch (err) {
    next(err);
  }
};

module.exports = { listUsers, getUser, createUser, updateUser, deleteUser, bulkUpload };
