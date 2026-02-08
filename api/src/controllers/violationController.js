const { sequelize } = require('../db');

const addViolation = async (req, res, next) => {
  try {
    const ViolationLog = require('../models/violationLog')(sequelize);
    const ExamAttempt = require('../models/examAttempt')(sequelize);
    const { exam_id, user_id, type, severity, details } = req.body;
    const rec = await ViolationLog.create({ exam_id, user_id, type, severity, details });

    // Check for violations that trigger a hidden flag
    const reason = details?.reason || type || "";
    // Check for "Multiple Faces" or "Multiple Voices"
    if (reason.match(/Multiple Faces/i) || reason.match(/Multiple Voices/i) || reason.match(/Audio Violation/i)) {
      // Find the latest attempt and flag it
      const attempt = await ExamAttempt.findOne({
        where: { exam_id, user_id },
        order: [['created_at', 'DESC']]
      });
      if (attempt) {
        attempt.is_flagged = true;
        await attempt.save();
      }
    }

    res.json({ ok: true, id: rec.id });
  } catch (err) { next(err); }
};

const getByExam = async (req, res, next) => {
  try {
    const ViolationLog = require('../models/violationLog')(sequelize);
    const recs = await ViolationLog.findAll({ where: { exam_id: req.params.exam_id } });
    res.json(recs);
  } catch (err) { next(err); }
};

const warning = async (req, res, next) => {
  try {
    const ViolationLog = require('../models/violationLog')(sequelize);
    const rec = await ViolationLog.create({ exam_id: req.body.exam_id, user_id: req.body.user_id, type: 'warning', severity: 1, warned: true });
    // Check count of warnings
    const count = await ViolationLog.count({ where: { exam_id: req.body.exam_id, user_id: req.body.user_id, type: 'warning' } });
    if (count >= 3) {
      // Terminate attempt
      const ExamAttempt = require('../models/examAttempt')(sequelize);
      const attempt = await ExamAttempt.findOne({ where: { exam_id: req.body.exam_id, user_id: req.body.user_id } });
      if (attempt) {
        attempt.status = 'terminated';
        await attempt.save();
      }
    }
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const terminate = async (req, res, next) => {
  try {
    const ExamAttempt = require('../models/examAttempt')(sequelize);
    const attempt = await ExamAttempt.findByPk(req.body.attempt_id);
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    attempt.status = 'terminated';
    await attempt.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
};

module.exports = { addViolation, getByExam, warning, terminate };
