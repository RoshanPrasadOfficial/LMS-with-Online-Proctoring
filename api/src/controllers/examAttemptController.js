const { sequelize } = require('../db');
const { Op } = require('sequelize');

const startExam = async (req, res, next) => {
  try {
    const ExamAttempt = require('../models/examAttempt')(sequelize);
    const Exam = require('../models/exam')(sequelize);
    const existing = await ExamAttempt.findOne({ where: { exam_id: req.body.exam_id, user_id: req.user.id } });
    if (existing) return res.json({ attempt_id: existing.id, status: existing.status });
    const exam = await Exam.findByPk(req.body.exam_id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    const attempt = await ExamAttempt.create({ exam_id: exam.id, user_id: req.user.id, started_at: new Date(), status: 'in_progress' });
    res.json({ attempt_id: attempt.id });
  } catch (err) { next(err); }
};

const saveAnswer = async (req, res, next) => {
  try {
    const { attempt_id, question_id, answer } = req.body;
    const Answer = require('../models/answer')(sequelize);
    const attempt = await require('../models/examAttempt')(sequelize).findByPk(attempt_id);
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    // upsert answer
    let a = await Answer.findOne({ where: { exam_attempt_id: attempt_id, question_id } });
    if (!a) a = await Answer.create({ exam_attempt_id: attempt_id, question_id, answer, encrypted: false });
    else { a.answer = answer; await a.save(); }
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const submitExam = async (req, res, next) => {
  try {
    const attempt = await require('../models/examAttempt')(sequelize).findByPk(req.body.attempt_id);
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    attempt.ended_at = new Date();
    attempt.status = 'submitted';
    await attempt.save();
    // trigger evaluation worker (sync here: evaluate MCQs)
    const evaluate = require('../controllers/resultController').evaluateExamAttempt;
    await evaluate(attempt.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const status = async (req, res, next) => {
  try {
    const attempt = await require('../models/examAttempt')(sequelize).findOne({ where: { exam_id: req.query.exam_id, user_id: req.user.id } });
    if (!attempt) return res.json({ status: 'not_started' });
    res.json({ attempt_id: attempt.id, status: attempt.status, started_at: attempt.started_at, ended_at: attempt.ended_at });
  } catch (err) { next(err); }
};

module.exports = { startExam, saveAnswer, submitExam, status };
