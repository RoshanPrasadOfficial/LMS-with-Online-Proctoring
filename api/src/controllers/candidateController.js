const { sequelize } = require('../db');

const faceEnroll = async (req, res, next) => {
  try {
    // Expect image file in multipart/form-data
    // For now save metadata in user.meta.face_enrolled = true
    const User = require('../models/user')(sequelize);
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.meta = Object.assign({}, user.meta, { face_enrolled: true });
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

const faceVerify = async (req, res, next) => {
  try {
    // Placeholder: call AI face verification and return confidence
    res.json({ ok: true, confidence: 0.98 });
  } catch (err) {
    next(err);
  }
};

const block = async (req, res, next) => {
  try {
    const User = require('../models/user')(sequelize);
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.blocked = true;
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

const unblock = async (req, res, next) => {
  try {
    const User = require('../models/user')(sequelize);
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.blocked = false;
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

module.exports = { faceEnroll, faceVerify, block, unblock };
